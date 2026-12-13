interface AgentScaleIndicatorProps {
  title: string
  value: string
  badge: string
  summary: string
  position: number
  direction: "danger" | "value"
  ticks: string[]
  compact?: boolean
  beforePosition?: number
  beforeValue?: string
}

export function AgentScaleIndicator({ title, value, badge, summary, position, direction, ticks, compact = false, beforePosition, beforeValue }: AgentScaleIndicatorProps) {
  const segments =
    direction === "danger"
      ? ["bg-emerald-500/35", "bg-amber-500/40", "bg-destructive/40"]
      : ["bg-destructive/40", "bg-amber-500/40", "bg-emerald-500/35"]

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className={compact ? "display-type text-xl font-bold" : "display-type text-2xl font-bold"}>{value}</p>
        </div>
        <span className="rounded-full border border-foreground/30 px-3 py-1 text-xs font-medium text-foreground">{badge}</span>
      </div>

      <div>
        <div className="relative" role="img" aria-label={`${title}: ${value}, ${badge}. ${summary}${beforeValue ? `. Before: ${beforeValue}` : ""}`}>
          <div className="grid grid-cols-3 gap-1">
            {segments.map((segmentClass, index) => (
              <div key={index} className={`${compact ? "h-2.5" : "h-3"} rounded-sm ${segmentClass}`} aria-hidden="true" />
            ))}
          </div>

          {beforePosition != null ? (
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${beforePosition}%` }} aria-hidden="true">
              <div className="flex flex-col items-center">
                <div className={`${compact ? "size-3" : "size-3.5"} rounded-full border-2 border-background bg-muted-foreground/50`} />
                <div className={`${compact ? "h-2" : "h-3"} mt-1 w-px bg-muted-foreground/30`} />
              </div>
            </div>
          ) : null}

          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${position}%` }} aria-hidden="true">
            <div className="flex flex-col items-center">
              <div className={`${compact ? "size-3.5" : "size-4"} rounded-full border-2 border-background bg-foreground`} />
              <div className={`${compact ? "h-3" : "h-4"} mt-1 w-px bg-foreground/50`} />
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs font-medium text-muted-foreground">
          {ticks.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
      </div>

      <p className={`${compact ? "text-xs" : "text-sm"} leading-relaxed text-muted-foreground`}>{summary}</p>
    </div>
  )
}
