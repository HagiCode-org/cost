import { getModelAvailabilityLabel } from "@/i18n/content-copy"
import type { SupportedLanguage } from "@/i18n/config"
import type { SiteRegion } from "@/lib/region"

import type { CityTier } from "./benchmark-data"
import { benchmarkData, getCityTierLabel } from "./benchmark-data"
import { getLocalizedModelCopy, pricingData } from "./pricing-data"
import type { SalaryCurrency } from "../lib/currency"

export interface FormOption<T extends string = string> {
  value: T
  label: string
  labelEn: string
}

export interface IncomeOption {
  id: string
  value: string
  label: string
  labelEn: string
}

export interface ModelOption {
  value: string
  providerId: string
  providerName: string
  label: string
  description: string
  pricingContext?: string
  availabilityStatus: string
  sourceLabel: string
}

export const salaryCurrencyOptions: FormOption<SalaryCurrency>[] = [
  { value: "CNY", label: "人民币 CNY", labelEn: "CNY" },
  { value: "USD", label: "美元 USD", labelEn: "USD" },
  { value: "EUR", label: "欧元 EUR", labelEn: "EUR" },
  { value: "JPY", label: "日元 JPY", labelEn: "JPY" },
  { value: "KRW", label: "韩元 KRW", labelEn: "KRW" },
  { value: "GBP", label: "英镑 GBP", labelEn: "GBP" },
  { value: "HKD", label: "港元 HKD", labelEn: "HKD" },
  { value: "TWD", label: "新台币 TWD", labelEn: "TWD" },
]

// Preset values are typed in the currency's input unit (万, k, 万円, 만원, 萬 ...).
// Every currency's five rows are the CNY anchors (13, 26, 40, 60, 100 万 CNY) converted at the
// static rates in pricing-data.ts and rounded, so the tiers mean the same salary in every currency.
const incomeOptionConfig: Record<SalaryCurrency, IncomeOption[]> = {
  CNY: [
    { id: "starter", value: "13", label: "13 万", labelEn: "130k CNY" },
    { id: "growth", value: "26", label: "26 万", labelEn: "260k CNY" },
    { id: "senior", value: "40", label: "40 万", labelEn: "400k CNY" },
    { id: "staff", value: "60", label: "60 万", labelEn: "600k CNY" },
    { id: "principal", value: "100", label: "100 万", labelEn: "1M CNY" },
  ],
  USD: [
    { id: "starter", value: "19", label: "$19k", labelEn: "$19k" },
    { id: "growth", value: "39", label: "$39k", labelEn: "$39k" },
    { id: "senior", value: "60", label: "$60k", labelEn: "$60k" },
    { id: "staff", value: "90", label: "$90k", labelEn: "$90k" },
    { id: "principal", value: "149", label: "$149k", labelEn: "$149k" },
  ],
  EUR: [
    { id: "starter", value: "18", label: "€18k", labelEn: "€18k" },
    { id: "growth", value: "36", label: "€36k", labelEn: "€36k" },
    { id: "senior", value: "55", label: "€55k", labelEn: "€55k" },
    { id: "staff", value: "83", label: "€83k", labelEn: "€83k" },
    { id: "principal", value: "138", label: "€138k", labelEn: "€138k" },
  ],
  JPY: [
    { id: "starter", value: "310", label: "310 万日元", labelEn: "3.1M JPY" },
    { id: "growth", value: "625", label: "625 万日元", labelEn: "6.25M JPY" },
    { id: "senior", value: "960", label: "960 万日元", labelEn: "9.6M JPY" },
    { id: "staff", value: "1440", label: "1440 万日元", labelEn: "14.4M JPY" },
    { id: "principal", value: "2400", label: "2400 万日元", labelEn: "24M JPY" },
  ],
  KRW: [
    { id: "starter", value: "2570", label: "2570 万韩元", labelEn: "25.7M KRW" },
    { id: "growth", value: "5130", label: "5130 万韩元", labelEn: "51.3M KRW" },
    { id: "senior", value: "7900", label: "7900 万韩元", labelEn: "79M KRW" },
    { id: "staff", value: "11850", label: "11850 万韩元", labelEn: "118.5M KRW" },
    { id: "principal", value: "19750", label: "19750 万韩元", labelEn: "197.5M KRW" },
  ],
  GBP: [
    { id: "starter", value: "15", label: "£15k", labelEn: "£15k" },
    { id: "growth", value: "30", label: "£30k", labelEn: "£30k" },
    { id: "senior", value: "46", label: "£46k", labelEn: "£46k" },
    { id: "staff", value: "69", label: "£69k", labelEn: "£69k" },
    { id: "principal", value: "115", label: "£115k", labelEn: "£115k" },
  ],
  HKD: [
    { id: "starter", value: "150", label: "HK$150k", labelEn: "HK$150k" },
    { id: "growth", value: "305", label: "HK$305k", labelEn: "HK$305k" },
    { id: "senior", value: "465", label: "HK$465k", labelEn: "HK$465k" },
    { id: "staff", value: "700", label: "HK$700k", labelEn: "HK$700k" },
    { id: "principal", value: "1170", label: "HK$1170k", labelEn: "HK$1170k" },
  ],
  TWD: [
    { id: "starter", value: "65", label: "65 萬新台幣", labelEn: "650k TWD" },
    { id: "growth", value: "130", label: "130 萬新台幣", labelEn: "1.3M TWD" },
    { id: "senior", value: "200", label: "200 萬新台幣", labelEn: "2M TWD" },
    { id: "staff", value: "300", label: "300 萬新台幣", labelEn: "3M TWD" },
    { id: "principal", value: "495", label: "495 萬新台幣", labelEn: "4.95M TWD" },
  ],
}

export const defaultIncomePresetByCurrency: Record<SalaryCurrency, string> = {
  CNY: incomeOptionConfig.CNY[1].value,
  USD: incomeOptionConfig.USD[1].value,
  EUR: incomeOptionConfig.EUR[1].value,
  JPY: incomeOptionConfig.JPY[1].value,
  KRW: incomeOptionConfig.KRW[1].value,
  GBP: incomeOptionConfig.GBP[1].value,
  HKD: incomeOptionConfig.HKD[1].value,
  TWD: incomeOptionConfig.TWD[1].value,
}

export function getIncomeOptions(currency: SalaryCurrency): IncomeOption[] {
  return incomeOptionConfig[currency]
}

export function getCityOptions(region: SiteRegion, language: SupportedLanguage): Array<{ value: CityTier; label: string }> {
  return benchmarkData.cityCoefficients.map((city) => ({
    value: city.tier,
    label: getCityTierLabel(city.tier, region, language),
  }))
}

export function getModelOptions(language: SupportedLanguage): ModelOption[] {
  return pricingData.models.map((model) => {
    const provider = pricingData.providers.find((item) => item.id === model.providerId)
    const copy = getLocalizedModelCopy(model, language)

    return {
      value: model.id,
      providerId: model.providerId,
      providerName: provider?.name ?? model.providerId,
      label: model.name,
      description: copy.description,
      pricingContext: [copy.pricingContext, copy.sourceLabel, getModelAvailabilityLabel(model.availabilityStatus, language)].filter(Boolean).join(" · "),
      availabilityStatus: model.availabilityStatus,
      sourceLabel: copy.sourceLabel,
    }
  })
}
