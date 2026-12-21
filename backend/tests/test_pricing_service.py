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



def test_manual_line_items_drive_benchmark_and_offer():
    result = calculate_quote(base_input(
        cantitate=Decimal("0"),
        pret_benchmark_per_unitate=Decimal("0"),
        lucrari=[
            {"nume": "Pardoseli hala", "cantitate": Decimal("400"), "unitate": "mp", "pret_unitar": Decimal("4")},
            {"nume": "Geamuri", "cantitate": Decimal("80"), "unitate": "mp", "pret_unitar": Decimal("10.5")},
        ],
    ))

    assert result.lines_total == Decimal("2440.00")
    assert result.benchmark_total == Decimal("2440.00")
    assert result.offer_without_vat == Decimal("2440.00")


def test_manual_override_still_wins_over_line_items():
    result = calculate_quote(base_input(
        lucrari=[{"nume": "Pavaje", "cantitate": Decimal("100"), "pret_unitar": Decimal("8")}],
        oferta_fara_tva=Decimal("750"),
        manual_offer_override=True,
    ))

    assert result.lines_total == Decimal("800.00")
    assert result.offer_without_vat == Decimal("750.00")


def test_benchmark_rounds_half_up_like_the_browser():
    result = calculate_quote(base_input(cantitate=Decimal("41"), pret_benchmark_per_unitate=Decimal("2.5")))

    assert result.benchmark_total == Decimal("102.50")
    assert result.offer_without_vat == Decimal("103.00")


def test_rejects_unknown_tax_regime():
    import pytest
    from pydantic import ValidationError

    with pytest.raises(ValidationError):
        base_input(regim_fiscal="mikro")


def test_rejects_line_item_without_name():
    import pytest
    from pydantic import ValidationError

    with pytest.raises(ValidationError):
        base_input(lucrari=[{"nume": "", "cantitate": Decimal("10"), "pret_unitar": Decimal("5")}])


def test_minimal_input_uses_defaults_without_type_errors():
    result = calculate_quote(QuoteCalculationInput(lucrari=[{"nume": "Pardoseli", "cantitate": Decimal("100"), "pret_unitar": Decimal("4")}]))

    assert result.offer_without_vat == Decimal("400.00")
    assert result.daily_depreciation == Decimal("0.00")
