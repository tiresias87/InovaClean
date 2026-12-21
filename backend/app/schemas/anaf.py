from datetime import date

from pydantic import BaseModel, Field


class AnafCompanyData(BaseModel):
    """Date publice de identificare și stare fiscală, la data interogării ANAF."""

    cui: str = Field(pattern=r"^[0-9]{1,10}$")
    company_name: str = Field(min_length=1, max_length=255)
    verified_on: date
    billing_address: str | None = None
    city: str | None = None
    county: str | None = None
    postal_code: str | None = None
    country: str | None = None
    registered_address: str | None = None
    registered_city: str | None = None
    registered_county: str | None = None
    registered_postal_code: str | None = None
    registered_country: str | None = None
    phone: str | None = Field(default=None, max_length=64)
    fax: str | None = None
    registration_number: str | None = None
    caen_code: str | None = None
    registration_status: str | None = None
    registration_date: str | None = None
    authorization_act: str | None = None
    legal_form: str | None = None
    ownership_form: str | None = None
    organisation_form: str | None = None
    fiscal_authority: str | None = None
    iban: str | None = None
    vat_registered: bool | None = None
    vat_on_collection: bool | None = None
    inactive: bool | None = None
    inactive_since: str | None = None
    reactivated_on: str | None = None
    deregistered_on: str | None = None
    split_vat: bool | None = None
    e_invoice: bool | None = None
    e_invoice_since: str | None = None
