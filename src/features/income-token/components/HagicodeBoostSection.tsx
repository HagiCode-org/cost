import { useMemo, useState } from "react"
import { ArrowRight, Plus, Share2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Slider } from "@/components/ui/slider"
import { useShareCurrentSite } from "@/hooks/use-share-current-site"
import { captureSiteEvent } from "@/lib/posthog-events"
import { LinkHagicode } from "@/components/link-hagicode"
import { AgentScaleIndicator } from "./AgentScaleIndicator"
import { buildResultViewModel } from "@/features/income-token/lib/build-result-view-model"
import { evaluate, type EvaluationInput } from "@/features/income-token/lib/calculate-ai-risk"
import { formatCurrencyAmountFromCny, type SalaryCurrency } from "@/features/income-token/lib/currency"
import type { SupportedLanguage } from "@/i18n/config"
import type { SiteRegion } from "@/lib/region"
import { cn } from "@/lib/utils"

interface HagicodeBoostSectionProps {
  baseInput: EvaluationInput
  selectedCurrency: SalaryCurrency
  region: SiteRegion
}

const MIN_BOOST = 1.5
const MAX_BOOST = 10
const BOOST_STEP = 0.5
const MIN_TOKEN_EFFICIENCY = 1.1
const MAX_TOKEN_EFFICIENCY = 2
const TOKEN_EFFICIENCY_STEP = 0.1
const DEFAULT_BOOST = 3
const DEFAULT_TOKEN_EFFICIENCY = 1.25

function formatMultiplier(value: number) {
  return `${value.toFixed(2)}x`
}

function formatTokenUsage(value: number) {
  return `${value.toFixed(1)} M`
}

function formatSignedDelta(value: number, suffix: string) {
  const sign = value >= 0 ? "+" : "-"
  return `${sign}${Math.abs(value).toFixed(2)}${suffix}`
}

function formatSignedCurrency(value: number, currency: SalaryCurrency) {
  const sign = value >= 0 ? "+" : "-"
  return `${sign}${formatCurrencyAmountFromCny(Math.abs(value), currency, {
    maximumFractionDigits: currency === "CNY" || currency === "JPY" || currency === "KRW" || currency === "TWD" ? 0 : 2,
  })}`
}

function getDeltaTone(value: number, mode: "positive" | "negative" = "positive") {
  if (value > 0) {
    return mode === "positive" ? "border-emerald-700/50 bg-emerald-500/20 text-foreground" : "border-destructive/50 bg-destructive/15 text-foreground"
  }
  if (value < 0) {
    return mode === "positive" ? "border-destructive/50 bg-destructive/15 text-foreground" : "border-emerald-700/50 bg-emerald-500/20 text-foreground"
  }
  return "border-border text-muted-foreground"
}

interface ComparisonMetricCardProps {
  label: string
  before: string
  after: string
  delta: string
  deltaValue: number
  deltaMode?: "positive" | "negative"
  formula: string
  currentLabel: string
  boostedLabel: string
}

function ComparisonMetricCard({ label, before, after, delta, deltaValue, deltaMode = "positive", formula, currentLabel, boostedLabel }: ComparisonMetricCardProps) {
  return (
    <div className="min-w-0 space-y-3 bg-background p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-sm font-medium text-muted-foreground">{label}</p>
        <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getDeltaTone(deltaValue, deltaMode)}`}>{delta}</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">{currentLabel}</p>
          <p className="mt-1 truncate display-type text-xl font-bold">{before}</p>
        </div>
        <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <div className="min-w-0 flex-1 text-right">
          <p className="text-xs text-muted-foreground">
            <LinkHagicode>{boostedLabel}</LinkHagicode>
          </p>
          <p className="mt-1 truncate display-type text-xl font-bold">{after}</p>
        </div>
      </div>

      <p className="break-words font-mono text-xs leading-relaxed text-muted-foreground">{formula}</p>
    </div>
  )
}

interface BoostVerdictCardProps {
  label: string
  headline: string
  body: string
  toneClass: string
  compact?: boolean
}

function BoostVerdictCard({ label, headline, body, toneClass, compact = false }: BoostVerdictCardProps) {
  return (
    <div className={`rounded-2xl border p-5 ${toneClass}`}>
      <div className="space-y-2">
        <p className="text-sm font-medium opacity-80">
          <LinkHagicode>{label}</LinkHagicode>
        </p>
        <p className={compact ? "display-type text-lg font-semibold" : "display-type text-xl font-semibold"}>{headline}</p>
        <p className="max-w-[60ch] text-sm leading-7 opacity-90">{body}</p>
      </div>
    </div>
  )
}

export function HagicodeBoostSection({ baseInput, selectedCurrency, region }: HagicodeBoostSectionProps) {
  const { t, i18n } = useTranslation()
  const [hagicodeBoost, setHagicodeBoost] = useState([DEFAULT_BOOST])
  const [tokenEfficiencyBoost, setTokenEfficiencyBoost] = useState([DEFAULT_TOKEN_EFFICIENCY])
  const [detailOpen, setDetailOpen] = useState(false)
  const language = (i18n.resolvedLanguage || "zh-CN") as SupportedLanguage
  const { shareState, shareCurrentSite } = useShareCurrentSite({ hasResult: true })

  const boostFactor = hagicodeBoost[0] ?? DEFAULT_BOOST
  const tokenEfficiencyFactor = tokenEfficiencyBoost[0] ?? DEFAULT_TOKEN_EFFICIENCY

  const baseResult = useMemo(() => evaluate(baseInput), [baseInput])
  const baseViewModel = useMemo(() => buildResultViewModel(baseResult, language, selectedCurrency, region), [baseResult, language, region, selectedCurrency])

  const boostedInput = useMemo(
    () => ({
      ...baseInput,
      performanceMultiplier: baseInput.performanceMultiplier * boostFactor,
      dailyTokenUsageM: (baseInput.dailyTokenUsageM * boostFactor) / tokenEfficiencyFactor,
    }),
    [baseInput, boostFactor, tokenEfficiencyFactor],
  )

  const boostedViewModel = useMemo(() => {
    return buildResultViewModel(evaluate(boostedInput), language, selectedCurrency, region)
  }, [boostedInput, language, region, selectedCurrency])

  const boostedResult = useMemo(() => evaluate(boostedInput), [boostedInput])

  const baseSummary = baseViewModel.summarySection
  const boostedSummary = boostedViewModel.summarySection
  const boostedPerformance = baseInput.performanceMultiplier * boostFactor
  const boostedTokenUsage = (baseInput.dailyTokenUsageM * boostFactor) / tokenEfficiencyFactor
  const rawScaledTokenUsage = baseInput.dailyTokenUsageM * boostFactor
  const boostedAnnualAiCost = boostedResult.annualAiCostCny
  const threatDelta = boostedResult.effectivePeopleEquivalent - baseResult.effectivePeopleEquivalent
  const costEffectivenessDelta = boostedResult.costEffectivenessRatio - baseResult.costEffectivenessRatio
  const annualAiCostDelta = boostedResult.annualAiCostCny - baseResult.annualAiCostCny

  const verdictToneClass =
    boostedSummary.verdictTone === "danger"
      ? "border-destructive bg-background text-foreground"
      : boostedSummary.verdictTone === "warning"
        ? "border-amber-600 bg-background text-foreground"
        : "border-emerald-700 bg-background text-foreground"

  const shareLabel = shareState === "copied" ? t("share.copied") : shareState === "error" ? t("share.failed") : t("share.currentSite")

  return (
    <section className="band reveal grid min-w-0 gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16" aria-labelledby="hagicode-boost-heading">
      <div className="min-w-0 space-y-5 lg:sticky lg:top-24 lg:self-start">
        <h2 id="hagicode-boost-heading" className="display-type text-3xl sm:text-4xl">
          <LinkHagicode>{t("results.hagicode.heading")}</LinkHagicode>
        </h2>
        <p className="max-w-[52ch] text-base leading-7 text-muted-foreground">
          <LinkHagicode>{t("results.hagicode.subtitle")}</LinkHagicode>
        </p>

        <div className="flex flex-wrap items-end gap-x-8 gap-y-4 pt-2">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              <LinkHagicode>{t("results.hagicode.multiplierLabel")}</LinkHagicode>
            </p>
            <p className="display-type mt-1 text-6xl font-extrabold">{boostFactor}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t("results.hagicode.utilizationCompact", { value: formatMultiplier(tokenEfficiencyFactor) })}</p>
          </div>
          <Button
            type="button"
            size="sm"
            variant={shareState === "error" ? "destructive" : "outline"}
            onClick={() => {
              captureSiteEvent("boost_cta_clicked")
              void shareCurrentSite(boostedSummary.shareCopy).then(() => toast.success(t("share.copied")))
            }}
            aria-label={t("share.currentSiteAria")}
          >
            <Share2 className="size-3.5" aria-hidden="true" />
            {shareLabel}
          </Button>
        </div>
      </div>

      <div className="min-w-0 space-y-8">
        <div className="space-y-7">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <p className="text-base font-semibold">
                <LinkHagicode>{t("results.hagicode.sliderLabel")}</LinkHagicode>
              </p>
              <p className="font-mono text-base font-semibold">{boostFactor}</p>
            </div>
            <p className="mt-1 max-w-[56ch] text-sm leading-6 text-muted-foreground">{t("results.hagicode.sliderHint")}</p>
            <div className="mt-5 px-1">
              <Slider value={hagicodeBoost} min={MIN_BOOST} max={MAX_BOOST} step={BOOST_STEP} onValueChange={setHagicodeBoost} aria-label={t("results.hagicode.sliderLabel")} className="cursor-pointer" />
            </div>
            <div className="mt-3 flex items-center justify-between font-mono text-xs text-muted-foreground">
              <span>1.5</span>
              <span>3</span>
              <span>5</span>
              <span>7.5</span>
              <span>10</span>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <p className="text-base font-semibold">{t("results.hagicode.utilizationLabel")}</p>
              <p className="font-mono text-base font-semibold">{formatMultiplier(tokenEfficiencyFactor)}</p>
            </div>
            <p className="mt-1 max-w-[56ch] text-sm leading-6 text-muted-foreground">{t("results.hagicode.utilizationHint")}</p>
            <div className="mt-5 px-1">
              <Slider
                value={tokenEfficiencyBoost}
                min={MIN_TOKEN_EFFICIENCY}
                max={MAX_TOKEN_EFFICIENCY}
                step={TOKEN_EFFICIENCY_STEP}
                onValueChange={setTokenEfficiencyBoost}
                aria-label={t("results.hagicode.utilizationLabel")}
                className="cursor-pointer"
              />
            </div>
            <div className="mt-3 flex items-center justify-between font-mono text-xs text-muted-foreground">
              <span>1.1x</span>
              <span>1.25x</span>
              <span>1.5x</span>
              <span>1.75x</span>
              <span>2.0x</span>
            </div>
          </div>
        </div>

        <div className="paper grid gap-px overflow-hidden bg-border md:grid-cols-2">
          <div className="space-y-4 bg-background p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground">
                  <LinkHagicode>{t("results.hagicode.beforeAfterLabel")}</LinkHagicode>
                </p>
                <p className="mt-1 text-sm font-semibold">
                  {baseSummary.effectivePeopleEquivalentFormatted}
                  {" -> "}
                  {boostedSummary.effectivePeopleEquivalentFormatted}
                </p>
              </div>
              <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getDeltaTone(threatDelta)}`}>{formatSignedDelta(threatDelta, " 人")}</span>
            </div>
            <AgentScaleIndicator
              title={t("results.summary.dangerScale")}
              value={boostedSummary.effectivePeopleEquivalentFormatted}
              badge={boostedSummary.dangerScaleLabel}
              summary={boostedSummary.dangerScaleSummary}
              position={boostedSummary.dangerScalePosition}
              direction="danger"
              ticks={["1.0x", "1.5x", "2.0x", "3.0x"]}
              beforePosition={baseSummary.dangerScalePosition}
              beforeValue={baseSummary.effectivePeopleEquivalentFormatted}
            />
          </div>
          <div className="space-y-4 bg-background p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground">
                  <LinkHagicode>{t("results.hagicode.beforeAfterLabel")}</LinkHagicode>
                </p>
                <p className="mt-1 text-sm font-semibold">
                  {baseSummary.costEffectivenessFormatted}
                  {" -> "}
                  {boostedSummary.costEffectivenessFormatted}
                </p>
              </div>
              <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getDeltaTone(costEffectivenessDelta)}`}>{formatSignedDelta(costEffectivenessDelta, "x")}</span>
            </div>
            <AgentScaleIndicator
              title={t("results.summary.costEffectivenessScale")}
              value={boostedSummary.costEffectivenessFormatted}
              badge={boostedSummary.costEffectivenessScaleLabel}
              summary={boostedSummary.costEffectivenessScaleSummary}
              position={boostedSummary.costEffectivenessScalePosition}
              direction="value"
              ticks={["0x", "1x", "2x", "3x+"]}
              beforePosition={baseSummary.costEffectivenessScalePosition}
              beforeValue={baseSummary.costEffectivenessFormatted}
            />
          </div>
        </div>

        <BoostVerdictCard label={t("results.hagicode.afterBoostLabel")} headline={boostedSummary.verdictHeadline} body={boostedSummary.verdictBody} toneClass={verdictToneClass} />

        <Collapsible open={detailOpen} onOpenChange={setDetailOpen}>
          <CollapsibleTrigger
            className="flex w-full items-center justify-between gap-4 border-y border-foreground/40 py-4 text-left text-base font-semibold transition-colors hover:bg-accent"
            aria-label={t("results.hagicode.detailCollapseAria")}
          >
            <span>{t("results.hagicode.detailCollapseLabel")}</span>
            <Plus className={cn("size-5 shrink-0 transition-transform duration-300 ease-out", detailOpen && "rotate-45")} aria-hidden="true" />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="paper mt-4 grid gap-px overflow-hidden bg-border md:grid-cols-2">
              <ComparisonMetricCard
                label={t("results.hagicode.scaledEfficiency")}
                before={formatMultiplier(baseInput.performanceMultiplier)}
                after={formatMultiplier(boostedPerformance)}
                delta={formatSignedDelta(boostedPerformance - baseInput.performanceMultiplier, "x")}
                deltaValue={boostedPerformance - baseInput.performanceMultiplier}
                formula={`${formatMultiplier(baseInput.performanceMultiplier)} x ${boostFactor} = ${formatMultiplier(boostedPerformance)}`}
                currentLabel={t("results.hagicode.currentLabel")}
                boostedLabel={t("results.hagicode.boostedLabel")}
              />
              <ComparisonMetricCard
                label={t("results.hagicode.scaledTokenUsage")}
                before={formatTokenUsage(baseInput.dailyTokenUsageM)}
                after={formatTokenUsage(boostedTokenUsage)}
                delta={formatSignedDelta(boostedTokenUsage - baseInput.dailyTokenUsageM, " M")}
                deltaValue={boostedTokenUsage - baseInput.dailyTokenUsageM}
                deltaMode="negative"
                formula={`${formatTokenUsage(baseInput.dailyTokenUsageM)} x ${boostFactor} ÷ ${formatMultiplier(tokenEfficiencyFactor)} = ${formatTokenUsage(boostedTokenUsage)} (${formatTokenUsage(rawScaledTokenUsage)} ÷ ${formatMultiplier(tokenEfficiencyFactor)})`}
                currentLabel={t("results.hagicode.currentLabel")}
                boostedLabel={t("results.hagicode.boostedLabel")}
              />
              <ComparisonMetricCard
                label={t("results.hagicode.scaledAnnualAiCost")}
                before={formatCurrencyAmountFromCny(baseResult.annualAiCostCny, selectedCurrency, {
                  maximumFractionDigits: selectedCurrency === "USD" ? 0 : 0,
                })}
                after={formatCurrencyAmountFromCny(boostedAnnualAiCost, selectedCurrency, {
                  maximumFractionDigits: selectedCurrency === "USD" ? 0 : 0,
                })}
                delta={formatSignedCurrency(annualAiCostDelta, selectedCurrency)}
                deltaValue={annualAiCostDelta}
                deltaMode="negative"
                formula={t("results.hagicode.scaledAnnualAiCostFormula", {
                  tokenUsage: formatTokenUsage(boostedTokenUsage),
                  cost: formatCurrencyAmountFromCny(boostedAnnualAiCost, selectedCurrency, {
                    maximumFractionDigits: selectedCurrency === "USD" ? 0 : 0,
                  }),
                })}
                currentLabel={t("results.hagicode.currentLabel")}
                boostedLabel={t("results.hagicode.boostedLabel")}
              />
              <ComparisonMetricCard
                label={t("results.hagicode.syncResult")}
                before={`${baseSummary.effectivePeopleEquivalentFormatted} / ${baseSummary.costEffectivenessFormatted}`}
                after={`${boostedSummary.effectivePeopleEquivalentFormatted} / ${boostedSummary.costEffectivenessFormatted}`}
                delta={`${formatSignedDelta(threatDelta, " 人")} · ${formatSignedDelta(costEffectivenessDelta, "x")}`}
                deltaValue={threatDelta}
                deltaMode="negative"
                formula={t("results.hagicode.syncFormula", {
                  threatBefore: baseSummary.effectivePeopleEquivalentFormatted,
                  threatAfter: boostedSummary.effectivePeopleEquivalentFormatted,
                  valueBefore: baseSummary.costEffectivenessFormatted,
                  valueAfter: boostedSummary.costEffectivenessFormatted,
                })}
                currentLabel={t("results.hagicode.currentLabel")}
                boostedLabel={t("results.hagicode.boostedLabel")}
              />
              <div className="bg-background p-5 md:col-span-2">
                <p className="text-sm font-semibold">{t("results.hagicode.modelLabel")}</p>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  <LinkHagicode>
                    {t("results.hagicode.modelFormula", {
                      base: formatTokenUsage(baseInput.dailyTokenUsageM),
                      boost: String(boostFactor),
                      utilization: formatMultiplier(tokenEfficiencyFactor),
                      raw: formatTokenUsage(rawScaledTokenUsage),
                      final: formatTokenUsage(boostedTokenUsage),
                    })}
                  </LinkHagicode>
                </p>
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </section>
  )
}
