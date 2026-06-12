from decimal import Decimal

from app.schemas.quote import QuoteCalculationInput
from app.services.pricing_service import calculate_quote


def base_input(**overrides):
    data = dict(
        cantitate=Decimal("100"),
        pret_benchmark_per_unitate=Decimal("10"),
        zile_calendaristice=Decimal("2"),
        ocupare_zi_percent=Decimal("50"),
        nr_oameni=Decimal("2"),
        cost_om_pe_zi=Decimal("200"),
        coef_noapte=Decimal("1"),
        cost_variabil_echipament_zi=Decimal("50"),
        consumabile_directe=Decimal("100"),
        km=Decimal("100"),
        consum_l_100km=Decimal("7"),
        pret_motorina=Decimal("8"),
        parcari_taxe_cazare=Decimal("20"),
        zile_facturabile_luna=Decimal("20"),
        valoare_echipamente=Decimal("10000"),
        ani_amortizare=Decimal("5"),
        zile_utilizare_an=Decimal("200"),
        platitor_tva=True,
        tva_percent=Decimal("19"),
        regim_fiscal="micro",
        cota_micro_percent=Decimal("1"),
        marja_dorita_percent=Decimal("20"),
    )
    data.update(overrides)
    return QuoteCalculationInput(**data)


def test_calculates_benchmark_transport_and_vat_separately():
    result = calculate_quote(base_input())

    assert result.benchmark_total == Decimal("1000.00")
    assert result.offer_without_vat == Decimal("1000.00")
    assert result.equivalent_days == Decimal("1.00")
    assert result.transport_cost == Decimal("76.00")
    assert result.vat_value == Decimal("190.00")
    assert result.total_client == Decimal("1190.00")


def test_profit_tax_uses_positive_operational_profit():
    result = calculate_quote(base_input(regim_fiscal="profit", oferta_fara_tva=Decimal("2000"), manual_offer_override=True))

    assert result.company_tax > Decimal("0")
    assert result.net_profit == result.operational_profit - result.company_tax


def test_impossible_denominator_returns_warning_without_crash():
    result = calculate_quote(base_input(marja_dorita_percent=Decimal("98"), admin_comisioane_percent=Decimal("5")))

    assert result.recommended_price == Decimal("0.00")
    assert result.break_even_price > Decimal("0")
    assert "imposibil" in result.warnings[0]

