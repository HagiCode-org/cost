import { Plus } from "lucide-react"
import { useTranslation } from "react-i18next"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import type { ResultViewModel } from "@/features/income-token/lib/build-result-view-model"
import { getExternalLinkRel } from "@/lib/link-policy"

interface TokenCeilingListSectionProps {
  data: ResultViewModel["tokenListSection"]
}

export function TokenCeilingListSection({ data }: TokenCeilingListSectionProps) {
  const { t } = useTranslation()

  return (
    <section className="band reveal grid min-w-0 gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16" aria-labelledby="token-list-heading">
      <div className="min-w-0 space-y-4">
        <h2 id="token-list-heading" className="display-type text-3xl sm:text-4xl">
          {t("results.tokenList.title")}
        </h2>
        <p className="max-w-[52ch] text-base leading-7 text-muted-foreground">{t("results.tokenList.subtitle", { annualTotalCost: data.annualTotalCostFormatted })}</p>
      </div>

      <Collapsible defaultOpen={false} className="min-w-0 space-y-4">
        <CollapsibleTrigger
          className="group flex w-full items-center justify-between gap-4 border-y border-foreground/40 py-4 text-left text-base font-semibold transition-colors hover:bg-accent"
          aria-controls="token-ceiling-list-content"
        >
          <span>{t("results.tokenList.title")}</span>
          <Plus className="size-5 shrink-0 transition-transform duration-300 ease-out group-data-[state=open]:rotate-45" aria-hidden="true" />
        </CollapsibleTrigger>

        <CollapsibleContent id="token-ceiling-list-content" className="space-y-8">
          {data.pricingProviders.map((provider) => (
            <div key={provider.providerId} className="space-y-3">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <div>
                  <p className="display-type text-xl font-semibold">{provider.providerName}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{provider.sourceNote}</p>
                </div>
                <a href={provider.sourceUrl} target="_blank" rel={getExternalLinkRel(provider.sourceUrl)} className="text-sm font-medium text-link underline underline-offset-4">
                  {t("results.cost.officialSource")}: {provider.sourceLabel}
                </a>
              </div>

              <div className="paper hairline-rows overflow-hidden">
                {provider.models.map((model) => (
                  <div key={model.modelId} className="space-y-4 p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-base font-semibold">{model.modelName}</p>
                        <p className="text-sm text-muted-foreground">{model.modelDescription}</p>
                        {model.pricingContext ? (
                          <p className="text-xs text-muted-foreground">
                            {t("results.cost.pricingContext")}: {model.pricingContext}
                          </p>
                        ) : null}
                        <p className="text-xs text-muted-foreground">
                          {model.sourceLabel} · {model.availabilityStatus} · {model.sourceSyncedAt}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="display-type text-xl font-bold">{model.totalTokensFormatted}</p>
                        <p className="text-xs text-muted-foreground">{t("results.cost.totalTokens")}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {t("results.cost.workdayAverage", {
                            days: data.workingDaysPerYear,
                            tokens: model.averageWorkdayTokensFormatted,
                          })}
                        </p>
                      </div>
                    </div>

                    <dl className="space-y-1.5 text-xs text-muted-foreground">
                      <div className="ledger-row">
                        <dt>{t("results.cost.unitInputPrice")}</dt>
                        <dd className="font-mono text-foreground">{model.inputPriceFormatted}</dd>
                      </div>
                      <div className="ledger-row">
                        <dt>{t("results.cost.unitOutputPrice")}</dt>
                        <dd className="font-mono text-foreground">{model.outputPriceFormatted}</dd>
                      </div>
                      {model.cacheReadPriceFormatted ? (
                        <div className="ledger-row">
                          <dt>{t("results.cost.cacheReadPrice")}</dt>
                          <dd className="font-mono text-foreground">{model.cacheReadPriceFormatted}</dd>
                        </div>
                      ) : null}
                      {model.cacheWritePriceFormatted ? (
                        <div className="ledger-row">
                          <dt>{t("results.cost.cacheWritePrice")}</dt>
                          <dd className="font-mono text-foreground">{model.cacheWritePriceFormatted}</dd>
                        </div>
                      ) : null}
                      <div className="ledger-row border-t border-border pt-2">
                        <dt>{t("results.cost.pureInput")}</dt>
                        <dd className="font-mono text-foreground">{model.inputTokensFormatted}</dd>
                      </div>
                      <div className="ledger-row">
                        <dt>{t("results.cost.pureOutput")}</dt>
                        <dd className="font-mono text-foreground">{model.outputTokensFormatted}</dd>
                      </div>
                      <div className="ledger-row font-medium text-foreground">
                        <dt>{t("results.cost.mixDetail", { ratio: data.inputOutputRatio })}</dt>
                        <dd className="font-mono">{model.totalTokensFormatted}</dd>
                      </div>
                      <div className="ledger-row">
                        <dt>
                          <span>{t("results.cost.mixInput")}</span>
                          <span className="mt-0.5 block break-all font-mono text-xs">{model.mixInputFormula}</span>
                        </dt>
                        <dd className="font-mono text-foreground">{model.inputTokensInMixFormatted}</dd>
                      </div>
                      <div className="ledger-row">
                        <dt>
                          <span>{t("results.cost.mixOutput")}</span>
                          <span className="mt-0.5 block break-all font-mono text-xs">{model.mixOutputFormula}</span>
                        </dt>
                        <dd className="font-mono text-foreground">{model.outputTokensInMixFormatted}</dd>
                      </div>
                      {model.pricingNote ? (
                        <div className="border-t border-border pt-2 leading-relaxed">
                          {t("results.cost.priceNote")}: {model.pricingNote}
                        </div>
                      ) : null}
                    </dl>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CollapsibleContent>
      </Collapsible>
    </section>
  )
}
