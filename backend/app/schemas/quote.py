from datetime import date, datetime
from decimal import Decimal, ROUND_HALF_UP

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class QuoteLineItem(BaseModel):
    nume: str = Field(min_length=1, max_length=160)
    cantitate: Decimal = Field(ge=0, le=10_000_000)
    unitate: str = Field(default="mp", max_length=20)
    pret_unitar: Decimal = Field(ge=0, le=10_000_000)


def whole_lei(value: Decimal) -> Decimal:
    return Decimal(value).quantize(Decimal("1"), rounding=ROUND_HALF_UP)


def benchmark_total(cantitate: Decimal, pret: Decimal, lucrari: list[QuoteLineItem]) -> Decimal:
    if lucrari:
        return sum((item.cantitate * item.pret_unitar for item in lucrari), Decimal("0"))
    return cantitate * pret


FIELD_LABELS = {
    "tva_percent": "TVA %", "cost_om_pe_zi": "Cost om / zi", "nr_oameni": "Nr. oameni", "zile_calendaristice": "Zile",
    "ocupare_zi_percent": "Ocupare zi %", "coef_noapte": "Coeficient noapte / urgență", "consumabile_directe": "Consumabile",
    "km": "Km total", "pret_motorina": "Motorină lei / L", "consum_l_100km": "Consum L / 100 km",
    "marja_dorita_percent": "Marjă netă dorită %", "cota_profit_percent": "Impozit pe profit %", "cota_micro_percent": "Impozit micro %",
    "cota_dividende_percent": "Impozit pe dividende %", "rezerva_neprevazute_percent": "Rezervă neprevăzute %",
    "revizite_timp_mort_percent": "Revizite / timp mort %", "admin_comisioane_percent": "Comisioane %", "risc_incasare_percent": "Risc de încasare %",
    "oferta_fara_tva": "Preț ofertă fără TVA", "cantitate": "Cantitate", "pret_benchmark_per_unitate": "Preț de piață / unitate",
}


class QuoteCalculationInput(BaseModel):
    # Valorile implicite trec si ele prin validare, ca toate sumele sa fie Decimal (nu int/float).
    model_config = ConfigDict(validate_default=True)

    cantitate: Decimal = Field(default=0, ge=0)
    pret_benchmark_per_unitate: Decimal = Field(default=0, ge=0)
    lucrari: list[QuoteLineItem] = Field(default_factory=list, max_length=200)
    incluziuni: list[str] = Field(default_factory=list, max_length=30)
    oferta_fara_tva: Decimal | None = Field(default=None, ge=0)
    manual_offer_override: bool = False
    zile_calendaristice: Decimal = Field(default=1, ge=0)
    ocupare_zi_percent: Decimal = Field(default=100, ge=0)
    nr_oameni: Decimal = Field(default=1, ge=0)
    cost_om_pe_zi: Decimal = Field(default=0, ge=0)
    coef_noapte: Decimal = Field(default=1, ge=0)
    cost_variabil_echipament_zi: Decimal = Field(default=0, ge=0)
    consumabile_directe: Decimal = Field(default=0, ge=0)
    km: Decimal = Field(default=0, ge=0)
    consum_l_100km: Decimal = Field(default=0, ge=0)
    pret_motorina: Decimal = Field(default=0, ge=0)
    parcari_taxe_cazare: Decimal = Field(default=0, ge=0)
    subcontractori: Decimal = Field(default=0, ge=0)
    alte_costuri_directe: Decimal = Field(default=0, ge=0)
    chirie_depozit: Decimal = Field(default=0, ge=0)
    leasing: Decimal = Field(default=0, ge=0)
    chirie_excenter: Decimal = Field(default=0, ge=0)
    alte_fixe: Decimal = Field(default=0, ge=0)
    platitor_tva: bool = True
    tva_percent: Decimal = Field(default=21, ge=0)
    zile_facturabile_luna: Decimal = Field(default=20, gt=0)
    valoare_echipamente: Decimal = Field(default=0, ge=0)
    ani_amortizare: Decimal = Field(default=3, gt=0)
    zile_utilizare_an: Decimal = Field(default=240, gt=0)
    rezerva_neprevazute_percent: Decimal = Field(default=12, ge=0)
    revizite_timp_mort_percent: Decimal = Field(default=5, ge=0)
    admin_comisioane_percent: Decimal = Field(default=3, ge=0)
    risc_incasare_percent: Decimal = Field(default=2, ge=0)
    regim_fiscal: Literal["none", "micro", "profit"] = "profit"
    cota_micro_percent: Decimal = Field(default=1, ge=0)
    cota_profit_percent: Decimal = Field(default=16, ge=0)
    marja_dorita_percent: Decimal = Field(default=25, ge=0)
    aplica_dividende: bool = True
    cota_dividende_percent: Decimal = Field(default=16, ge=0)

    @model_validator(mode="after")
    def values_within_limits(self):
        # Limite de bun-simț: o greșeală de tastare (TVA 210%, 1e30 lei) e refuzată cu mesaj clar,
        # nu acceptată în tăcere sau transformată în eroare de server.
        for name, value in self:
            if not isinstance(value, Decimal):
                continue
            limit = Decimal(100) if name.endswith("_percent") else Decimal(100_000_000)
            if name == "coef_noapte":
                limit = Decimal(5)
            if value > limit:
                label = FIELD_LABELS.get(name, name.replace("_", " "))
                raise ValueError(f"Valoarea pentru „{label}” depășește limita permisă ({limit}).")
        if any(len(item) > 60 for item in self.incluziuni):
            raise ValueError("O incluziune are un nume prea lung.")
        return self

    @model_validator(mode="after")
    def offer_must_be_positive(self):
        benchmark = benchmark_total(self.cantitate, self.pret_benchmark_per_unitate, self.lucrari)
        offer = self.oferta_fara_tva if self.manual_offer_override and self.oferta_fara_tva is not None else whole_lei(benchmark)
        if offer <= 0:
            raise ValueError("Pretul ofertei trebuie sa fie mai mare decat 0.")
        if offer > Decimal(1_000_000_000):
            raise ValueError("Prețul ofertei depășește limita permisă (1.000.000.000 lei).")
        return self


class QuoteCalculationResult(BaseModel):
    benchmark_total: Decimal
    lines_total: Decimal = Decimal("0")
    offer_without_vat: Decimal
    equivalent_days: Decimal
    labor_cost: Decimal
    variable_equipment_cost: Decimal
    total_consumables: Decimal
    transport_cost: Decimal
    extra_cost: Decimal
    gross_fixed_costs: Decimal
    net_fixed_costs: Decimal
    daily_overhead: Decimal
    allocated_overhead: Decimal
    daily_depreciation: Decimal
    allocated_depreciation: Decimal
    base_cost: Decimal
    risk_cost: Decimal
    internal_cost: Decimal
    variable_rate: Decimal
    variable_cost: Decimal
    recommended_price: Decimal
    break_even_price: Decimal
    operational_profit: Decimal
    company_tax: Decimal
    net_profit: Decimal
    real_net_margin: Decimal
    vat_value: Decimal
    total_client: Decimal
    cash_after_dividends: Decimal
    margin_status: str
    warnings: list[str] = []


class QuoteCreate(BaseModel):
    client_id: int
    location_id: int | None = None
    opportunity_id: int | None = None
    title: str
    service_type: str | None = None
    calculation: QuoteCalculationInput
    valid_until: date | None = None
    notes: str | None = None


QuoteStatus = Literal["ciorna", "trimisa", "acceptata", "respinsa", "programata"]


class QuoteUpdate(BaseModel):
    client_id: int | None = None
    location_id: int | None = None
    title: str | None = None
    service_type: str | None = None
    calculation: QuoteCalculationInput | None = None
    valid_until: date | None = None
    notes: str | None = None


class QuoteStatusUpdate(BaseModel):
    status: QuoteStatus


class QuoteExecute(BaseModel):
    scheduled_start: datetime
    scheduled_end: datetime
    location_id: int | None = None
    instructions: str | None = None

    @model_validator(mode="after")
    def end_after_start(self):
        if self.scheduled_end <= self.scheduled_start:
            raise ValueError("Ora de final trebuie să fie după ora de început.")
        return self


class QuoteRead(BaseModel):
    id: int
    client_id: int
    location_id: int | None
    opportunity_id: int | None
    created_by_id: int
    title: str
    service_type: str | None
    quantity: Decimal
    benchmark_price_per_unit: Decimal
    benchmark_total: Decimal
    offer_without_vat: Decimal
    total_client: Decimal
    internal_cost: Decimal
    recommended_price: Decimal
    break_even_price: Decimal
    net_profit: Decimal
    real_net_margin: Decimal
    margin_status: str
    status: str = "ciorna"
    number: str | None = None
    valid_until: date | None = None
    notes: str | None = None
    service_job_id: int | None = None
    client_name: str | None = None
    input_data: dict
    result_data: dict
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

