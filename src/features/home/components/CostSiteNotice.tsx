interface CostSiteNoticeProps {
  disclaimerTitle: string
  disclaimer: string
  extensionNote: string
}

/**
 * Site-owned notice that preserves Cost's non-link legal/disclaimer copy after the
 * shared Hagilight footer took over the navigational link sections. This is intentionally
 * kept outside the shared navigation and rendered adjacent to the shared footer.
 */
export function CostSiteNotice({ disclaimerTitle, disclaimer, extensionNote }: CostSiteNoticeProps) {
  return (
    <section className="cost-site-notice px-4 pb-8 pt-4 sm:px-6 lg:px-10" aria-label={disclaimerTitle} data-testid="cost-site-notice">
      <div className="mx-auto max-w-[88rem] border-t border-rule pt-6">
        <p className="text-sm font-semibold">{disclaimerTitle}</p>
        <p className="mt-2 max-w-[68ch] text-sm leading-6 text-muted-foreground">{disclaimer}</p>
        <p className="mt-1 max-w-[68ch] text-sm leading-6 text-muted-foreground">{extensionNote}</p>
      </div>
    </section>
  )
}
