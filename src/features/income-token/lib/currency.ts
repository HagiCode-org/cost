import type { SupportedLanguage } from "@/i18n/config"
import type { SiteRegion } from "@/lib/region"
import { getDefaultCurrencyForRegion } from "@/lib/region"

import { pricingData, SALARY_CURRENCY_CODES, type SalaryCurrencyCode } from "../content/pricing-data"

export type SalaryCurrency = SalaryCurrencyCode

interface CurrencyConfig {
  /** How many units of the currency one input unit stands for (for example 10,000 for 万). */
  inputUnit: number
  /** Symbol shown in front of amounts. */
  symbol: string
  /** Locale used for digit grouping. */
  locale: string
  /** Chinese name used in the currency picker and labels. */
  nameZh: string
}

// One row per supported salary currency. CNY is the calculation baseline.
const currencyConfig: Record<SalaryCurrency, CurrencyConfig> = {
  CNY: { inputUnit: 10_000, symbol: "¥", locale: "zh-CN", nameZh: "人民币" },
  USD: { inputUnit: 1_000, symbol: "$", locale: "en-US", nameZh: "美元" },
  EUR: { inputUnit: 1_000, symbol: "€", locale: "en-IE", nameZh: "欧元" },
  JPY: { inputUnit: 10_000, symbol: "JP¥", locale: "ja-JP", nameZh: "日元" },
  KRW: { inputUnit: 10_000, symbol: "₩", locale: "ko-KR", nameZh: "韩元" },
  GBP: { inputUnit: 1_000, symbol: "£", locale: "en-GB", nameZh: "英镑" },
  HKD: { inputUnit: 1_000, symbol: "HK$", locale: "zh-HK", nameZh: "港元" },
  TWD: { inputUnit: 10_000, symbol: "NT$", locale: "zh-TW", nameZh: "新台币" },
}

export function isSalaryCurrency(value: string | null | undefined): value is SalaryCurrency {
  return (SALARY_CURRENCY_CODES as readonly string[]).includes(value ?? "")
}

export function getDefaultSalaryCurrency(region: SiteRegion): SalaryCurrency {
  return getDefaultCurrencyForRegion(region)
}

export function getCurrencySymbol(currency: SalaryCurrency) {
  return currencyConfig[currency].symbol
}

export function getCurrencyLabel(currency: SalaryCurrency, language: SupportedLanguage) {
  if (language === "zh-CN") {
    return currencyConfig[currency].nameZh
  }

  return currency
}

/** Static rate for one unit of the currency, expressed in CNY. */
export function getExchangeRateToCny(currency: SalaryCurrency) {
  return pricingData.exchangeRatesToCny[currency]
}

/** The date the currency's static rate was taken from. */
export function getExchangeRateAsOf(currency: SalaryCurrency) {
  return pricingData.exchangeRatesAsOf[currency]
}

/** Example: "1 EUR = 7.2364 CNY（2026-12-07）". Used in copy that discloses the static rate and its date. */
export function getExchangeRateText(currency: SalaryCurrency) {
  return `1 ${currency} = ${getExchangeRateToCny(currency)} CNY（${getExchangeRateAsOf(currency)}）`
}

/** Every non-CNY rate, one entry per currency, for the rate disclosure on the input form. */
export function getAllExchangeRateTexts() {
  return SALARY_CURRENCY_CODES.filter((code) => code !== "CNY").map((code) => getExchangeRateText(code))
}

export function normalizeIncomeInputToAnnualCny(amount: number, currency: SalaryCurrency) {
  const annualAmount = amount * currencyConfig[currency].inputUnit

  return annualAmount * getExchangeRateToCny(currency)
}

export function convertAnnualCnyToSalaryInput(annualIncomeCny: number, currency: SalaryCurrency) {
  const annualAmount = annualIncomeCny / getExchangeRateToCny(currency)

  return annualAmount / currencyConfig[currency].inputUnit
}

export function convertCnyAmountToCurrency(amountCny: number, currency: SalaryCurrency) {
  return amountCny / getExchangeRateToCny(currency)
}

export function formatCurrencyAmount(amount: number, currency: SalaryCurrency, options: Intl.NumberFormatOptions = {}) {
  const formatterOptions: Intl.NumberFormatOptions = {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
    ...options,
  }

  return `${currencyConfig[currency].symbol}${amount.toLocaleString(currencyConfig[currency].locale, formatterOptions)}`
}

export function formatCurrencyAmountFromCny(amountCny: number, currency: SalaryCurrency, options: Intl.NumberFormatOptions = {}) {
  return formatCurrencyAmount(convertCnyAmountToCurrency(amountCny, currency), currency, options)
}

export function formatSalaryInputValue(value: number) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
}
