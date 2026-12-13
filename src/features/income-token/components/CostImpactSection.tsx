import { Plus } from "lucide-react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import type { ResultViewModel } from "@/features/income-token/lib/build-result-view-model"
import { getExternalLinkRel } from "@/lib/link-policy"
import { cn } from "@/lib/utils"

interface CostImpactSectionProps {
  data: ResultViewModel["costSection"]
}

function Cell({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1.5 bg-background p-5", className)}>
      <p className="text-sm text-muted-foreground">{label}</p>
      {children}
    </div>
  )
}

export function CostImpactSection({ data }: CostImpactSectionProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <section className="band reveal grid min-w-0 gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16" aria-labelledby="cost-heading">
      <div className="min-w-0 space-y-4">
        <h2 id="cost-heading" className="display-type text-3xl sm:text-4xl">
          {t("results.cost.title")}
        </h2>
        <p className="max-w-[52ch] text-base leading-7 text-muted-foreground">{t("results.cost.subtitle")}</p>
      </div>

      <Collapsible open={open} onOpenChange={setOpen} className="min-w-0">
        <CollapsibleTrigger
          className="flex w-full items-center justify-between gap-4 border-y border-foreground/40 py-4 text-left text-base font-semibold transition-colors hover:bg-accent"
          aria-label={t("results.cost.collapseAria")}
        >
          <span>{t("results.cost.collapseLabel")}</span>
          <Plus className={cn("size-5 shrink-0 transition-transform duration-300 ease-out", open && "rotate-45")} aria-hidden="true" />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="mt-4 space-y-4">
            <div className="paper space-y-1 p-5">
              <p className="text-base font-semibold">
                {data.providerName} · {data.modelName}
              </p>
              <p className="text-sm text-muted-foreground">{data.modelDescription}</p>
              {data.pricingContext ? (
                <p className="text-sm text-muted-foreground">
                  {t("results.cost.pricingContext")}: {data.pricingContext}
                </p>
              ) : null}
              <p className="text-sm text-muted-foreground">
                {t("results.cost.officialSource")}: {data.sourceLabel} · {data.availabilityStatus} · {data.sourceSyncedAt}
              </p>
            </div>

            <div className="paper grid gap-px overflow-hidden bg-border sm:grid-cols-2">
              <Cell label={t("results.cost.annualTotalCost")} className="sm:col-span-2">
                <p className="display-type text-2xl font-bold">{data.annualTotalCostFormatted}</p>
              </Cell>
              <Cell label={t("results.cost.unitInputPrice")}>
                <p className="font-mono text-lg font-semibold">{data.inputPriceFormatted}</p>
              </Cell>
              <Cell label={t("results.cost.unitOutputPrice")}>
                <p className="font-mono text-lg font-semibold">{data.outputPriceFormatted}</p>
              </Cell>
              {data.cacheReadPriceFormatted ? (
                <Cell label={t("results.cost.cacheReadPrice")}>
                  <p className="font-mono text-lg font-semibold">{data.cacheReadPriceFormatted}</p>
                </Cell>
              ) : null}
              {data.cacheWritePriceFormatted ? (
                <Cell label={t("results.cost.cacheWritePrice")}>
                  <p className="font-mono text-lg font-semibold">{data.cacheWritePriceFormatted}</p>
                </Cell>
              ) : null}
              <Cell label={t("results.cost.mixedPrice")}>
                <p className="font-mono text-lg font-semibold">{data.mixedPriceFormatted}</p>
                <p className="break-all font-mono text-xs text-muted-foreground">{data.mixedPriceFormula}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">{data.mixedPriceExplanation}</p>
              </Cell>
              <Cell label={t("results.cost.dailyTokenUsage")}>
                <p className="font-mono text-lg font-semibold">{data.dailyTokenUsageFormatted}</p>
              </Cell>
              <Cell label={t("results.cost.dailyAiCost")}>
                <p className="font-mono text-lg font-semibold">{data.dailyAiCostFormatted}</p>
                <p className="break-all font-mono text-xs text-muted-foreground">{data.dailyAiCostFormula}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">{data.dailyAiCostExplanation}</p>
              </Cell>
              <Cell label={t("results.cost.annualAiCost")}>
                <p className="font-mono text-lg font-semibold">{data.annualAiCostFormatted}</p>
                <p className="break-all font-mono text-xs text-muted-foreground">{data.annualAiCostFormula}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">{data.annualAiCostExplanation}</p>
              </Cell>
            </div>

            <div className="paper space-y-4 p-5">
              <div>
                <p className="text-base font-semibold">{t("results.cost.budgetTokenTitle")}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t("results.cost.budgetTokenDesc")}</p>
              </div>
              <dl className="space-y-2.5 text-sm">
                <div className="ledger-row">
                  <dt className="text-muted-foreground">{t("results.cost.totalTokens")}</dt>
                  <dd className="font-mono font-semibold">{data.fullBudgetTotalTokensFormatted}</dd>
                </div>
                <div className="ledger-row">
                  <dt className="text-muted-foreground">{t("results.cost.workdayTokenAverage")}</dt>
                  <dd className="font-mono font-semibold">{data.fullBudgetWorkdayTokensFormatted}</dd>
                </div>
              </dl>
              <p className="break-all font-mono text-xs text-muted-foreground">{data.workdayAverageFormula}</p>
              <div className="space-y-2 border-t border-border pt-4 text-sm leading-relaxed text-muted-foreground">
                <a href={data.sourceUrl} target="_blank" rel={getExternalLinkRel(data.sourceUrl)} className="font-medium text-link underline underline-offset-4">
                  {t("results.cost.officialSource")}: {data.sourceLabel}
                </a>
                <p>{data.sourceNote}</p>
                {data.pricingNote ? (
                  <p>
                    {t("results.cost.priceNote")}: {data.pricingNote}
                  </p>
                ) : null}
                {data.exchangeRateDisclosure ? <p>{data.exchangeRateDisclosure}</p> : null}
                <p>
                  {t("results.cost.annualTokenUsage")}: {data.annualTokenUsageFormatted}
                </p>
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </section>
  )
}
