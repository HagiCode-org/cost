import { describe, expect, it } from "vite-plus/test"

import { SALARY_CURRENCY_CODES, pricingData } from "../content/pricing-data"
import {
  convertAnnualCnyToSalaryInput,
  formatCurrencyAmount,
  getAllExchangeRateTexts,
  getCurrencyLabel,
  getExchangeRateText,
  isSalaryCurrency,
  normalizeIncomeInputToAnnualCny,
} from "./currency"

describe("salary currencies", () => {
  it("accepts every listed currency code and rejects anything else", () => {
    for (const code of SALARY_CURRENCY_CODES) {
      expect(isSalaryCurrency(code)).toBe(true)
    }
    expect(isSalaryCurrency("GBX")).toBe(false)
    expect(isSalaryCurrency("")).toBe(false)
    expect(isSalaryCurrency(null)).toBe(false)
  })

  it("has a static rate to CNY for every currency, with CNY at 1", () => {
    for (const code of SALARY_CURRENCY_CODES) {
      expect(pricingData.exchangeRatesToCny[code]).toBeGreaterThan(0)
    }
    expect(pricingData.exchangeRatesToCny.CNY).toBe(1)
    expect(pricingData.exchangeRatesToCny.USD).toBe(pricingData.exchangeRateUsdToCny)
  })

  it("normalizes each currency's input unit to annual CNY", () => {
    // 10 万 CNY is the baseline unit.
    expect(normalizeIncomeInputToAnnualCny(30, "CNY")).toBe(300_000)
    // 1 万 JPY at 0.0424 CNY per yen.
    expect(normalizeIncomeInputToAnnualCny(1, "JPY")).toBeCloseTo(10_000 * pricingData.exchangeRatesToCny.JPY, 6)
    // 1 k EUR at the CFETS midpoint of 2026-12-07 (7.2364 CNY per euro).
    expect(normalizeIncomeInputToAnnualCny(1, "EUR")).toBeCloseTo(7_236.4, 6)
  })

  it("round-trips annual CNY through every currency's input unit", () => {
    for (const code of SALARY_CURRENCY_CODES) {
      const input = convertAnnualCnyToSalaryInput(500_000, code)
      expect(normalizeIncomeInputToAnnualCny(input, code)).toBeCloseTo(500_000, 4)
    }
  })

  it("formats amounts with the currency symbol", () => {
    expect(formatCurrencyAmount(1234, "EUR")).toBe("€1,234")
    expect(formatCurrencyAmount(1234, "GBP")).toBe("£1,234")
    expect(formatCurrencyAmount(1234, "HKD")).toBe("HK$1,234")
    expect(formatCurrencyAmount(1234, "JPY")).toBe("JP¥1,234")
  })

  it("labels currencies in Chinese and by code elsewhere", () => {
    expect(getCurrencyLabel("EUR", "zh-CN")).toBe("欧元")
    expect(getCurrencyLabel("TWD", "en-US")).toBe("TWD")
  })

  it("discloses each rate as 1 unit = rate CNY", () => {
    expect(getExchangeRateText("USD")).toBe("1 USD = 6.7053 CNY（2026-12-10）")
    expect(getAllExchangeRateTexts()).toHaveLength(SALARY_CURRENCY_CODES.length - 1)
    expect(getAllExchangeRateTexts()).toContain(getExchangeRateText("KRW"))
  })
})
