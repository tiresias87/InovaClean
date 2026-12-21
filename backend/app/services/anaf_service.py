"""Interogare sincronă a registrului public ANAF, versiunea V9.

Documentație: https://static.anaf.ro/static/10/Anaf/Informatii_R/Servicii_web/doc_WS_V9.txt
Verificată la 21.12.2026. ANAF permite maximum o interogare pe secundă per client.
"""
from datetime import datetime, timedelta, timezone
import re
from zoneinfo import ZoneInfo

import httpx
from fastapi import HTTPException
from pydantic import ValidationError
from sqlalchemy import func, text
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.dialects.sqlite import insert as sqlite_insert
from sqlalchemy.orm import Session

from app.models.client import AnafLookupRate
from app.schemas.anaf import AnafCompanyData

ANAF_URL = "https://webservicesp.anaf.ro/api/PlatitorTvaRest/v9/tva"


def normalize_cui(value: str | None) -> str | None:
    if not value:
        return None
    digits = re.sub(r"\s+", "", value).upper().removeprefix("RO")
    if not re.fullmatch(r"[0-9]{1,10}", digits) or int(digits) == 0:
        return None
    return str(int(digits))


def reserve_lookup(db: Session) -> None:
    """Rezervă atomic o secundă între apelurile către ANAF, inclusiv între instanțe Vercel."""
    table = AnafLookupRate.__table__
    if db.get_bind().dialect.name == "postgresql":
        now = func.clock_timestamp()
        cutoff = now - text("interval '1 second'")
        insert = pg_insert(table)
    else:
        now = datetime.now(timezone.utc)
        cutoff = now - timedelta(seconds=1)
        insert = sqlite_insert(table)
    statement = insert.values(id=1, last_requested_at=now).on_conflict_do_update(
        index_elements=[table.c.id],
        set_={"last_requested_at": now},
        where=table.c.last_requested_at <= cutoff,
    ).returning(table.c.id)
    reserved = db.execute(statement).scalar_one_or_none()
    db.commit()
    if reserved is None:
        raise HTTPException(status_code=429, detail="Așteaptă o secundă înainte de o nouă căutare în ANAF.")


def as_text(value) -> str | None:
    if isinstance(value, bool) or not isinstance(value, (str, int)):
        return None
    return str(value).strip() or None


def as_bool(value) -> bool | None:
    if isinstance(value, bool):
        return value
    if str(value).lower() in ("true", "1"):
        return True
    if str(value).lower() in ("false", "0"):
        return False
    return None


def section(record: dict, key: str) -> dict:
    value = record.get(key)
    return value if isinstance(value, dict) else {}


def format_address(address: dict, prefix: str) -> str | None:
    street = " ".join(filter(None, [as_text(address.get(f"{prefix}denumire_Strada")), as_text(address.get(f"{prefix}numar_Strada"))]))
    return ", ".join(filter(None, [
        street, as_text(address.get(f"{prefix}detalii_Adresa")),
        as_text(address.get(f"{prefix}denumire_Localitate")), as_text(address.get(f"{prefix}denumire_Judet")),
        as_text(address.get(f"{prefix}cod_Postal")), as_text(address.get(f"{prefix}tara")),
    ])) or None


def parse_company(payload: object, cui: str, verified_on: str) -> AnafCompanyData:
    if not isinstance(payload, dict) or not isinstance(payload.get("found"), list):
        raise HTTPException(status_code=502, detail="ANAF a trimis un răspuns nevalid. Încearcă din nou mai târziu.")
    record = next((item for item in payload["found"] if isinstance(item, dict)
                   and normalize_cui(as_text(section(item, "date_generale").get("cui"))) == cui), None)
    if record is None:
        not_found = payload.get("notFound")
        if isinstance(not_found, list) and any(normalize_cui(as_text(item)) == cui for item in not_found):
            raise HTTPException(status_code=404, detail="Nu am găsit o firmă cu acest CUI în registrul ANAF.")
        raise HTTPException(status_code=502, detail="ANAF nu a returnat date pentru CUI-ul solicitat. Încearcă din nou.")
    general = section(record, "date_generale")
    fiscal = section(record, "adresa_domiciliu_fiscal")
    registered = section(record, "adresa_sediu_social")
    inactivity = section(record, "stare_inactiv")
    try:
        return AnafCompanyData(
            cui=cui,
            company_name=as_text(general.get("denumire")) or "",
            verified_on=verified_on,
            billing_address=as_text(general.get("adresa")) or format_address(fiscal, "d"),
            city=as_text(fiscal.get("ddenumire_Localitate")), county=as_text(fiscal.get("ddenumire_Judet")),
            postal_code=as_text(fiscal.get("dcod_Postal")) or as_text(general.get("codPostal")),
            country=as_text(fiscal.get("dtara")),
            registered_address=format_address(registered, "s"),
            registered_city=as_text(registered.get("sdenumire_Localitate")),
            registered_county=as_text(registered.get("sdenumire_Judet")),
            registered_postal_code=as_text(registered.get("scod_Postal")),
            registered_country=as_text(registered.get("stara")),
            phone=as_text(general.get("telefon")), fax=as_text(general.get("fax")),
            registration_number=as_text(general.get("nrRegCom")), caen_code=as_text(general.get("cod_CAEN")),
            registration_status=as_text(general.get("stare_inregistrare")), registration_date=as_text(general.get("data_inregistrare")),
            authorization_act=as_text(general.get("act")), legal_form=as_text(general.get("forma_juridica")),
            ownership_form=as_text(general.get("forma_de_proprietate")), organisation_form=as_text(general.get("forma_organizare")),
            fiscal_authority=as_text(general.get("organFiscalCompetent")), iban=as_text(general.get("iban")),
            vat_registered=as_bool(section(record, "inregistrare_scop_Tva").get("scpTVA")),
            vat_on_collection=as_bool(section(record, "inregistrare_RTVAI").get("statusTvaIncasare")),
            inactive=as_bool(inactivity.get("statusInactivi")), inactive_since=as_text(inactivity.get("dataInactivare")),
            reactivated_on=as_text(inactivity.get("dataReactivare")), deregistered_on=as_text(inactivity.get("dataRadiere")),
            split_vat=as_bool(section(record, "inregistrare_SplitTVA").get("statusSplitTVA")),
            e_invoice=as_bool(general.get("statusRO_e_Factura")), e_invoice_since=as_text(general.get("data_inreg_Reg_RO_e_Factura")),
        )
    except ValidationError as error:
        raise HTTPException(status_code=502, detail="Datele de identificare ANAF sunt incomplete. Poți completa manual clientul.") from error


def lookup_company(cui: str) -> AnafCompanyData:
    day = datetime.now(ZoneInfo("Europe/Bucharest")).date().isoformat()
    try:
        response = httpx.post(ANAF_URL, json=[{"cui": int(cui), "data": day}], timeout=8, headers={"Accept": "application/json"})
        response.raise_for_status()
    except httpx.TimeoutException as error:
        raise HTTPException(status_code=504, detail="ANAF nu a răspuns la timp. Încearcă din nou sau completează manual.") from error
    except httpx.HTTPStatusError as error:
        if error.response.status_code == 429:
            raise HTTPException(status_code=429, detail="ANAF limitează temporar căutările. Încearcă din nou peste câteva secunde.") from error
        raise HTTPException(status_code=502, detail="Serviciul ANAF este temporar indisponibil. Încearcă din nou sau completează manual.") from error
    except httpx.RequestError as error:
        raise HTTPException(status_code=503, detail="Conexiunea cu ANAF nu este disponibilă. Poți completa manual clientul.") from error
    try:
        payload = response.json()
    except ValueError as error:
        raise HTTPException(status_code=502, detail="ANAF a trimis un răspuns nevalid. Încearcă din nou.") from error
    return parse_company(payload, cui, day)
