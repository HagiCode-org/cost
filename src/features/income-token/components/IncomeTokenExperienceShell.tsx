import { useState } from "react"
import { Share2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { toast } from "sonner"

import { AssessmentLanding } from "@/features/income-token/components/AssessmentLanding"
import { CostFeatureShowcase } from "@/features/home/components/CostFeatureShowcase"
import { HomeHeader } from "@/features/home/components/HomeHeader"
import { CostSiteNotice } from "@/features/home/components/CostSiteNotice"
import { ComplianceFooterSection } from "@/features/income-token/components/ComplianceFooterSection"
import { getHomePageContent } from "@/features/home/content/home-content"
import { useHomeSEO } from "@/features/home/hooks/use-home-seo"
import { useShareCurrentSite } from "@/hooks/use-share-current-site"
import type { ResultViewModel } from "@/features/income-token/lib/build-result-view-model"
import { Toaster } from "@/components/ui/sonner"

export function IncomeTokenExperienceShell() {
  const { t } = useTranslation()
  const [result, setResult] = useState<ResultViewModel | null>(null)

  useHomeSEO()

  const pageContent = getHomePageContent(t)
  const { shareCurrentSite } = useShareCurrentSite({ hasResult: result !== null })

  function handleFloatingShare() {
    const summary = result?.summarySection
    if (!summary) {
      void shareCurrentSite()
      return
    }
    void shareCurrentSite(summary.shareCopy).then(() => {
      toast.success(t("share.copied"))
    })
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-ground">
      <Toaster />
      <div className="relative z-10">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-foreground focus:px-4 focus:py-2 focus:text-background">
          {t("accessibility.skipToContent")}
        </a>
        <HomeHeader hasResult={result !== null} />
        <main id="main-content">
          <AssessmentLanding onResultChange={setResult} />
        </main>
        <CostFeatureShowcase />
        {result ? <ComplianceFooterSection data={result.dataDisclaimer} /> : null}
        <CostSiteNotice disclaimerTitle={pageContent.footer.disclaimerTitle} disclaimer={pageContent.footer.disclaimer} extensionNote={pageContent.footer.extensionNote} />
      </div>
      <button
        type="button"
        onClick={handleFloatingShare}
        className="fixed bottom-4 right-4 z-50 flex size-14 items-center justify-center rounded-full bg-foreground text-background transition-transform active:scale-95 md:hidden"
        aria-label={t("share.currentSiteAria")}
      >
        <Share2 className="size-5" />
      </button>
    </div>
  )
}
