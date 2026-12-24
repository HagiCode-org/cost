import { useState } from "react"
import { Plus, Share2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@hagicode/ui/collapsible"
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@hagicode/ui/dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "@hagicode/ui/tooltip"

import { Button } from "@/components/ui/button"
import type { ResultViewModel } from "@/features/income-token/lib/build-result-view-model"
import { useShareCurrentSite } from "@/hooks/use-share-current-site"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
import { AgentScaleIndicator } from "./AgentScaleIndicator"

interface AgentVerdictSectionProps {
  data: ResultViewModel["summarySection"]
}

interface DetailTooltipProps {
  label: string
  formula?: string
  explanation: string
}

interface MetricValueProps extends DetailTooltipProps {
  value: string
  className?: string
}

const mobileTooltipTriggerClassName =
  "inline-flex size-6 items-center justify-center rounded-full border border-foreground/30 text-xs font-medium text-foreground transition-colors hover:bg-foreground hover:text-background"

const desktopTooltipTriggerClassName =
  "inline-flex size-5 items-center justify-center rounded-full border border-foreground/30 text-[11px] font-medium text-foreground transition-colors hover:bg-foreground hover:text-background"

function MobileDetailTooltip({ label, formula, explanation }: DetailTooltipProps) {
  const { t } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const detailAriaLabel = t("results.summary.detailAria", { label })

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button type="button" className={mobileTooltipTriggerClassName} aria-label={detailAriaLabel}>
          ?
        </button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        closeLabel={t("accessibility.close")}
        aria-describedby={undefined}
        className="!inset-2 !grid !h-[calc(100dvh-1rem)] !w-[calc(100vw-1rem)] !max-h-none !max-w-none !translate-x-0 !translate-y-0 !gap-0 !overflow-hidden !rounded-[1.75rem] !border-0 !bg-background !p-0 !ring-0 !shadow-none"
      >
        <div className="relative flex h-full min-h-0 flex-col">
          <DialogClose asChild>
            <Button type="button" variant="ghost" size="sm" className="absolute top-[max(env(safe-area-inset-top),1rem)] right-4 z-10 shrink-0 rounded-full px-3">
              {t("results.summary.closeDetail")}
            </Button>
          </DialogClose>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-[max(env(safe-area-inset-bottom),1.5rem)] pt-[max(env(safe-area-inset-top),4.5rem)]">
            <div className="mx-auto flex min-h-full w-full max-w-xl flex-col justify-center">
              <DialogHeader className="gap-4 py-6">
                <DialogTitle className="text-base leading-6 font-semibold sm:text-lg">{label}</DialogTitle>
                {formula ? <p className="break-all font-mono text-xs text-muted-foreground">{formula}</p> : null}
                <p className="text-sm leading-relaxed text-muted-foreground">{explanation}</p>
              </DialogHeader>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function DetailTooltip({ label, formula, explanation }: DetailTooltipProps) {
  const { t } = useTranslation()
  const isMobile = useIsMobile()
  const detailAriaLabel = t("results.summary.detailAria", { label })

  if (isMobile) {
    return <MobileDetailTooltip label={label} formula={formula} explanation={explanation} />
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button type="button" className={desktopTooltipTriggerClassName} aria-label={detailAriaLabel}>
          ?
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={8} className="max-w-sm rounded-xl px-3 py-3 text-xs leading-relaxed">
        <div className="space-y-2">
          <p className="font-semibold">{label}</p>
          {formula ? <p className="break-all font-mono text-xs md:text-[11px] text-background/90">{formula}</p> : null}
          <p className="text-background/85">{explanation}</p>
        </div>
      </TooltipContent>
    </Tooltip>
  )
}

function MetricValue({ label, value, formula, explanation, className }: MetricValueProps) {
  return (
    <div className={className}>
      <div className="flex items-center gap-2">
        <p className="display-type text-2xl font-bold">{value}</p>
        <DetailTooltip label={label} formula={formula} explanation={explanation} />
      </div>
    </div>
  )
}

function DetailCell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5 p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      {children}
    </div>
  )
}

export function AgentVerdictSection({ data }: AgentVerdictSectionProps) {
  const { t } = useTranslation()
  const { shareState, shareCurrentSite } = useShareCurrentSite({ hasResult: true })
  const [detailOpen, setDetailOpen] = useState(false)

  const shareLabel = shareState === "copied" ? t("share.copied") : shareState === "error" ? t("share.failed") : t("share.currentSite")

  return (
    <section className="band reveal grid min-w-0 gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16" aria-labelledby="agent-verdict-heading">
      <div className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:self-start">
        <h2 id="agent-verdict-heading" className="display-type text-3xl sm:text-4xl">
          {t("results.summary.heading", {
            model: data.selectedModelName,
            equivalent: data.effectivePeopleEquivalentFormatted,
          })}
        </h2>
        <p className="max-w-[52ch] text-base leading-7 text-muted-foreground">{data.selectedModelDescription}</p>
        <p className="max-w-[52ch] text-base leading-7">{data.verdictBody}</p>
        <Button
          type="button"
          size="sm"
          variant={shareState === "error" ? "destructive" : "outline"}
          onClick={() => {
            void shareCurrentSite(data.shareCopy).then(() => toast.success(t("share.copied")))
          }}
          aria-label={t("share.currentSiteAria")}
        >
          <Share2 className="size-3.5" aria-hidden="true" />
          {shareLabel}
        </Button>
      </div>

      <div className="min-w-0 space-y-6">
        <div className="paper grid gap-px overflow-hidden bg-border md:grid-cols-2">
          <div className="space-y-4 bg-background p-5">
            <p className="text-sm text-muted-foreground">
              {t("results.hagicode.currentLabel")} · {data.effectivePeopleEquivalentFormatted}
            </p>
            <AgentScaleIndicator
              title={t("results.summary.dangerScale")}
              value={data.effectivePeopleEquivalentFormatted}
              badge={data.dangerScaleLabel}
              summary={data.dangerScaleSummary}
              position={data.dangerScalePosition}
              direction="danger"
              ticks={["1.0x", "1.5x", "2.0x", "3.0x"]}
            />
          </div>
          <div className="space-y-4 bg-background p-5">
            <p className="text-sm text-muted-foreground">
              {t("results.hagicode.currentLabel")} · {data.costEffectivenessFormatted}
            </p>
            <AgentScaleIndicator
              title={t("results.summary.costEffectivenessScale")}
              value={data.costEffectivenessFormatted}
              badge={data.costEffectivenessScaleLabel}
              summary={data.costEffectivenessScaleSummary}
              position={data.costEffectivenessScalePosition}
              direction="value"
              ticks={["0x", "1x", "2x", "3x+"]}
            />
          </div>
        </div>

        <Collapsible open={detailOpen} onOpenChange={setDetailOpen}>
          <CollapsibleTrigger
            className="flex w-full items-center justify-between gap-4 border-y border-foreground/40 py-4 text-left text-base font-semibold transition-colors hover:bg-accent"
            aria-label={t("results.summary.detailCollapseAria")}
          >
            <span>{t("results.summary.detailCollapseLabel")}</span>
            <Plus className={cn("size-5 shrink-0 transition-transform duration-300 ease-out", detailOpen && "rotate-45")} aria-hidden="true" />
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="paper mt-4 grid gap-px overflow-hidden bg-border sm:grid-cols-2 [&>*]:bg-background">
              <DetailCell label={t("results.summary.annualIncome")}>
                <p className="display-type text-2xl font-bold">{data.annualIncomeFormatted}</p>
                <p className="text-sm text-muted-foreground">{data.cityLabel}</p>
              </DetailCell>
              <DetailCell label={t("results.summary.totalEmploymentCost")}>
                <MetricValue label={t("results.summary.totalEmploymentCost")} value={data.annualTotalCostFormatted} formula={data.annualTotalCostFormula} explanation={data.annualTotalCostExplanation} />
              </DetailCell>
              <DetailCell label={t("results.summary.performanceMultiplier")}>
                <MetricValue label={t("results.summary.performanceMultiplier")} value={data.performanceMultiplierFormatted} explanation={data.performanceMultiplierExplanation} />
              </DetailCell>
              <DetailCell label={t("results.summary.dailyTokenUsage")}>
                <MetricValue label={t("results.summary.dailyTokenUsage")} value={data.dailyTokenUsageFormatted} explanation={data.dailyTokenUsageExplanation} />
              </DetailCell>
              <DetailCell label={t("results.summary.annualAiCost")}>
                <MetricValue label={t("results.summary.annualAiCost")} value={data.annualAiCostFormatted} formula={data.annualAiCostFormula} explanation={data.annualAiCostExplanation} />
              </DetailCell>
              <DetailCell label={t("results.summary.salaryShare")}>
                <MetricValue label={t("results.summary.salaryShare")} value={data.aiCostShareFormatted} formula={data.aiCostShareFormula} explanation={data.aiCostShareExplanation} />
              </DetailCell>
              <DetailCell label={t("results.summary.affordableWorkflow")}>
                <MetricValue
                  label={t("results.summary.affordableWorkflow")}
                  value={data.affordableWorkflowCountFormatted}
                  formula={data.affordableWorkflowFormula}
                  explanation={data.affordableWorkflowExplanation}
                />
              </DetailCell>
              <DetailCell label={t("results.summary.dailyAiCost")}>
                <MetricValue label={t("results.summary.dailyAiCost")} value={data.dailyAiCostFormatted} formula={data.dailyAiCostFormula} explanation={data.dailyAiCostExplanation} />
              </DetailCell>
              <DetailCell label={t("results.summary.costEffectiveness")}>
                <MetricValue
                  label={t("results.summary.costEffectiveness")}
                  value={data.costEffectivenessFormatted}
                  formula={data.costEffectivenessFormula}
                  explanation={data.costEffectivenessExplanation}
                />
              </DetailCell>
              <DetailCell label={t("results.summary.peopleEquivalent")}>
                <MetricValue
                  label={t("results.summary.peopleEquivalent")}
                  value={data.effectivePeopleEquivalentFormatted}
                  formula={data.effectivePeopleEquivalentFormula}
                  explanation={data.effectivePeopleEquivalentExplanation}
                />
              </DetailCell>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    </section>
  )
}
