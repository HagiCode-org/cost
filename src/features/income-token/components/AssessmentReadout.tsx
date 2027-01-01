import { useEffect, useMemo, useRef, useState } from "react"
import { Share2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import type { ResultViewModel } from "@/features/income-token/lib/build-result-view-model"
import { useShareCurrentSite } from "@/hooks/use-share-current-site"
import { cn } from "@/lib/utils"

const MAX_PEOPLE_GLYPHS = 24

const toneDotClass = {
  danger: "bg-destructive",
  warning: "bg-amber-500",
  safe: "bg-emerald-500",
} as const

/**
 * Tween the first plain decimal inside an already-formatted, localized string.
 * Anything it cannot parse safely (grouping separators, odd scripts) snaps instead of animating.
 */
function useTweenedText(text: string) {
  const [shown, setShown] = useState(text)
  const shownRef = useRef(text)

  useEffect(() => {
    const target = /(\d+(?:\.\d+)?)/.exec(text)
    const from = /(\d+(?:\.\d+)?)/.exec(shownRef.current)
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

    if (!target || !from || reduced || target.index !== from.index || text.slice(0, target.index) !== shownRef.current.slice(0, from.index)) {
      shownRef.current = text
      setShown(text)
      return
    }

    const decimals = target[1].split(".")[1]?.length ?? 0
    const start = Number.parseFloat(from[1])
    const end = Number.parseFloat(target[1])
    const prefix = text.slice(0, target.index)
    const suffix = text.slice(target.index + target[1].length)
    const startedAt = performance.now()
    const duration = 520
    let frame = 0

    const step = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration)
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress)
      const next = `${prefix}${(start + (end - start) * eased).toFixed(decimals)}${suffix}`
      shownRef.current = next
      setShown(next)
      if (progress < 1) frame = requestAnimationFrame(step)
    }

    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [text])

  return shown
}

interface PeopleCrowdProps {
  value: number
}

/** An isotype of the headcount: one glyph per person, the first is you, the rest is what AI adds. */
function PeopleCrowd({ value }: PeopleCrowdProps) {
  const total = Math.max(1, value)
  const glyphCount = Math.min(MAX_PEOPLE_GLYPHS, Math.ceil(total - 1e-9))
  const overflow = Math.max(0, Math.floor(total) - MAX_PEOPLE_GLYPHS)
  // The count before the latest change: glyphs at or after it are the newly added ones that animate in.
  const [growth, setGrowth] = useState({ count: glyphCount, enterFrom: glyphCount })
  if (growth.count !== glyphCount) {
    setGrowth({ count: glyphCount, enterFrom: growth.count })
  }

  // The fewer people there are, the larger each one is drawn.
  const glyphWidth = glyphCount <= 3 ? "4.75rem" : glyphCount <= 6 ? "3.5rem" : glyphCount <= 12 ? "2.4rem" : "1.6rem"

  return (
    <div className="flex min-h-[7.5rem] flex-wrap content-end items-end gap-x-2 gap-y-2" style={{ "--pw": glyphWidth } as React.CSSProperties} aria-hidden="true">
      {Array.from({ length: glyphCount }, (_, index) => {
        const remaining = total - index
        const fill = Math.max(0, Math.min(1, remaining)) * 100

        return (
          <span
            key={index}
            className={cn("person", index === 0 && "person--you", index >= growth.enterFrom && "person--enter")}
            style={{ "--fill": `${fill}%`, "--i": Math.min(index, 12) } as React.CSSProperties}
          />
        )
      })}
      {overflow > 0 ? <span className="pb-0.5 font-mono text-sm font-medium text-panel-foreground">+{overflow}</span> : null}
    </div>
  )
}

interface AssessmentReadoutProps {
  data: ResultViewModel["summarySection"]
  peopleEquivalent: number
}

export function AssessmentReadout({ data, peopleEquivalent }: AssessmentReadoutProps) {
  const { t } = useTranslation()
  const { shareState, shareCurrentSite } = useShareCurrentSite({ hasResult: true })
  const shareLabel = shareState === "copied" ? t("share.copied") : shareState === "error" ? t("share.failed") : t("share.currentSite")
  const headline = useTweenedText(data.effectivePeopleEquivalentFormatted)
  const ledger = useMemo(
    () => [
      { label: t("results.summary.annualAiCost"), value: data.annualAiCostFormatted },
      { label: t("results.summary.salaryShare"), value: data.aiCostShareFormatted },
      { label: t("results.summary.costEffectiveness"), value: data.costEffectivenessFormatted },
    ],
    [data.aiCostShareFormatted, data.annualAiCostFormatted, data.costEffectivenessFormatted, t],
  )

  return (
    <section
      aria-label={t("results.summary.peopleEquivalent")}
      data-testid="assessment-readout"
      data-tone={data.verdictTone}
      className="flex flex-col gap-5 rounded-2xl bg-panel p-6 text-panel-foreground sm:p-7"
    >
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-medium text-panel-foreground/75">{t("results.summary.peopleEquivalent")}</p>
        <p className="flex items-center gap-2 rounded-full border border-panel-foreground/25 px-3 py-1 text-xs font-medium">
          <span aria-hidden="true" className={cn("size-2 rounded-full", toneDotClass[data.verdictTone])} />
          {data.dangerScaleLabel}
        </p>
      </div>

      <p className="display-type text-[clamp(3rem,6vw,5rem)] font-extrabold leading-[0.95]" aria-live="polite" aria-atomic="true">
        <span className="sr-only">{data.effectivePeopleEquivalentFormatted}</span>
        <span aria-hidden="true">{headline}</span>
      </p>

      <PeopleCrowd value={peopleEquivalent} />

      <p key={data.verdictHeadline} className="readout-rise display-type max-w-[34ch] text-xl font-semibold leading-snug sm:text-2xl">
        {data.verdictHeadline}
      </p>

      <dl className="space-y-2.5 border-t border-panel-foreground/20 pt-5 text-sm">
        {ledger.map((row) => (
          <div key={row.label} className="ledger-row">
            <dt className="text-panel-foreground/75">{row.label}</dt>
            <dd className="font-mono font-medium">{row.value}</dd>
          </div>
        ))}
      </dl>

      <Button
        type="button"
        variant="outline"
        className="w-full justify-center border-panel-foreground/35 bg-transparent text-panel-foreground hover:bg-panel-foreground hover:text-panel sm:w-auto sm:self-start"
        onClick={() => {
          void shareCurrentSite(data.shareCopy).then(() => toast.success(t("share.copied")))
        }}
        aria-label={t("share.currentSiteAria")}
      >
        <Share2 className="size-4" aria-hidden="true" />
        {shareLabel}
      </Button>
    </section>
  )
}

interface ReadoutDockProps {
  data: ResultViewModel["summarySection"]
  targetId: string
}

/** Small screens: the live number follows the visitor while the form is on screen. */
export function ReadoutDock({ data, targetId }: ReadoutDockProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const target = document.getElementById(targetId)
    if (!target || typeof IntersectionObserver === "undefined") return

    const observer = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), { threshold: 0.05 })
    observer.observe(target)
    return () => observer.disconnect()
  }, [targetId])

  return (
    <a
      href={`#${targetId}`}
      className={cn(
        "fixed bottom-4 left-4 right-24 z-40 flex items-center justify-between gap-3 rounded-full bg-panel px-5 py-3 text-panel-foreground transition-[opacity,translate] duration-300 ease-out lg:hidden",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
      tabIndex={visible ? 0 : -1}
      aria-hidden={visible ? undefined : true}
    >
      <span className="display-type text-lg font-bold">{data.effectivePeopleEquivalentFormatted}</span>
      <span className="flex items-center gap-2 text-xs font-medium">
        <span aria-hidden="true" className={cn("size-2 rounded-full", toneDotClass[data.verdictTone])} />
        {data.dangerScaleLabel}
      </span>
    </a>
  )
}
