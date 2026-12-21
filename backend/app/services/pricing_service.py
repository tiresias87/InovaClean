from decimal import Decimal, ROUND_HALF_UP

from app.schemas.quote import QuoteCalculationInput, QuoteCalculationResult, benchmark_total, whole_lei

IMPOSSIBLE_WARNING = "Combinația de taxe, costuri variabile și marjă este imposibil de atins matematic."


def money(value: Decimal) -> Decimal:
    return Decimal(value).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def rate(percent: Decimal) -> Decimal:
    return percent / Decimal("100")


def _recommended_price(internal_cost: Decimal, variable_rate: Decimal, tax_regime: str, micro: Decimal, profit: Decimal, margin: Decimal) -> tuple[Decimal, str | None]:
    if tax_regime == "micro":
        denominator = Decimal("1") - variable_rate - micro - margin
        numerator = internal_cost
    elif tax_regime == "profit":
        denominator = (Decimal("1") - profit) * (Decimal("1") - variable_rate) - margin
        numerator = (Decimal("1") - profit) * internal_cost
    else:
        denominator = Decimal("1") - variable_rate - margin
        numerator = internal_cost
    if denominator <= 0:
        return Decimal("0.00"), IMPOSSIBLE_WARNING
    return money(numerator / denominator), None


def calculate_quote(input: QuoteCalculationInput) -> QuoteCalculationResult:
    warnings: list[str] = []
    benchmark = benchmark_total(input.cantitate, input.pret_benchmark_per_unitate, input.lucrari)
    lines_total = benchmark if input.lucrari else Decimal("0")
    offer = input.oferta_fara_tva if input.manual_offer_override and input.oferta_fara_tva is not None else whole_lei(benchmark)
    equivalent_days = input.zile_calendaristice * input.ocupare_zi_percent / Decimal("100")

    labor = input.nr_oameni * input.cost_om_pe_zi * equivalent_days * max(input.coef_noapte, Decimal("1"))
    variable_equipment = input.cost_variabil_echipament_zi * equivalent_days
    total_consumables = input.consumabile_directe + variable_equipment
    fuel_liters = input.km * input.consum_l_100km / Decimal("100")
    transport = fuel_liters * input.pret_motorina + input.parcari_taxe_cazare
    extra = input.subcontractori + input.alte_costuri_directe
    gross_fixed = input.chirie_depozit + input.leasing + input.chirie_excenter + input.alte_fixe
    net_fixed = gross_fixed / (Decimal("1") + rate(input.tva_percent)) if input.platitor_tva else gross_fixed
    daily_overhead = net_fixed / input.zile_facturabile_luna
    allocated_overhead = daily_overhead * equivalent_days
    daily_depreciation = input.valoare_echipamente / input.ani_amortizare / input.zile_utilizare_an
    allocated_depreciation = daily_depreciation * equivalent_days
    base_cost = labor + total_consumables + transport + extra + allocated_overhead + allocated_depreciation
    risk_cost = base_cost * rate(input.rezerva_neprevazute_percent + input.revizite_timp_mort_percent)
    internal_cost = base_cost + risk_cost
    variable_rate = rate(input.admin_comisioane_percent + input.risc_incasare_percent)
    variable_cost = offer * variable_rate
    micro_rate = rate(input.cota_micro_percent)
    profit_rate = rate(input.cota_profit_percent)
    target_margin = rate(input.marja_dorita_percent)

    recommended, warning = _recommended_price(internal_cost, variable_rate, input.regim_fiscal, micro_rate, profit_rate, target_margin)
    if warning:
        warnings.append(warning)
    break_even, warning = _recommended_price(internal_cost, variable_rate, input.regim_fiscal, micro_rate, profit_rate, Decimal("0"))
    if warning and warning not in warnings:
        warnings.append(warning)

    operational_profit = offer - internal_cost - variable_cost
    if input.regim_fiscal == "micro":
        company_tax = offer * micro_rate
    elif input.regim_fiscal == "profit":
        company_tax = max(operational_profit, Decimal("0")) * profit_rate
    else:
        company_tax = Decimal("0")
    net_profit = operational_profit - company_tax
    real_margin = net_profit / offer
    if real_margin >= target_margin:
        margin_status = "verde"
    elif real_margin > 0:
        margin_status = "galben"
    else:
        margin_status = "rosu"
    vat_value = offer * rate(input.tva_percent) if input.platitor_tva else Decimal("0")
    total_client = offer + vat_value
    cash_after_dividends = net_profit * (Decimal("1") - rate(input.cota_dividende_percent)) if input.aplica_dividende and net_profit > 0 else net_profit

    return QuoteCalculationResult(
        benchmark_total=money(benchmark),
        lines_total=money(lines_total),
        offer_without_vat=money(offer),
        equivalent_days=money(equivalent_days),
        labor_cost=money(labor),
        variable_equipment_cost=money(variable_equipment),
        total_consumables=money(total_consumables),
        transport_cost=money(transport),
        extra_cost=money(extra),
        gross_fixed_costs=money(gross_fixed),
        net_fixed_costs=money(net_fixed),
        daily_overhead=money(daily_overhead),
        allocated_overhead=money(allocated_overhead),
        daily_depreciation=money(daily_depreciation),
        allocated_depreciation=money(allocated_depreciation),
        base_cost=money(base_cost),
        risk_cost=money(risk_cost),
        internal_cost=money(internal_cost),
        variable_rate=money(variable_rate),
        variable_cost=money(variable_cost),
        recommended_price=recommended,
        break_even_price=break_even,
        operational_profit=money(operational_profit),
        company_tax=money(company_tax),
        net_profit=money(net_profit),
        real_net_margin=real_margin.quantize(Decimal("0.0001"), rounding=ROUND_HALF_UP),
        vat_value=money(vat_value),
        total_client=money(total_client),
        cash_after_dividends=money(cash_after_dividends),
        margin_status=margin_status,
        warnings=warnings,
    )
