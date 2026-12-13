import { useTranslation } from "react-i18next"
import type { ResultViewModel } from "@/features/income-token/lib/build-result-view-model"
import { getExternalLinkRel } from "@/lib/link-policy"

interface ComplianceFooterSectionProps {
  data: ResultViewModel["dataDisclaimer"]
}

export function ComplianceFooterSection({ data }: ComplianceFooterSectionProps) {
  const { t } = useTranslation()

  return (
    <section className="mx-auto max-w-[88rem] px-4 pb-8 pt-12 sm:px-6 lg:px-10" aria-labelledby="compliance-heading">
      <div className="band grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        <h2 id="compliance-heading" className="display-type text-2xl font-semibold">
          {t("results.compliance.title")}
        </h2>
        <div className="max-w-[68ch] space-y-3 text-sm leading-6 text-muted-foreground">
          <p>{t("results.compliance.disclaimer")}</p>
          <p>{t("results.compliance.noCollection")}</p>
          <p>
            {t("results.compliance.pricingUpdated")}: {data.pricingUpdatedAt} | {data.pricingSource}
          </p>
          <div className="space-y-3 border-t border-border pt-4">
            <p className="font-medium text-foreground">{t("results.compliance.referenceTitle")}</p>
            <ul className="space-y-3">
              {data.pricingReferences.map((reference) => (
                <li key={reference.referenceId} className="space-y-1">
                  <a href={reference.sourceUrl} target="_blank" rel={getExternalLinkRel(reference.sourceUrl)} className="font-medium text-link underline underline-offset-4">
                    {reference.providerName}: {reference.sourceLabel}
                  </a>
                  <p>Synced: {reference.sourceSyncedAt}</p>
                  <p>{reference.sourceNote}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
