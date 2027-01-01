import { forwardRef, useMemo, useState, useSyncExternalStore, type ForwardedRef } from "react"
import { ArrowUpRight, ExternalLink, Globe2, Menu, MoonStar, Share2, SunMedium, XIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@hagicode/ui/sheet"

import { Button } from "@/components/ui/button"
import { LinkHagicode } from "@/components/link-hagicode"
import { gaEventAttributes } from "@hagicode/hagilight-core/analytics-events"
import { resolveHeader } from "@hagicode/hagilight-core/header"
import { getExternalLinkRel } from "@/lib/link-policy"
import { useTheme } from "@/contexts/theme-context"
import { useShareCurrentSite, type ShareState } from "@/hooks/use-share-current-site"
import { applyLanguagePreference } from "@/i18n/apply-language"
import { getResolvedLanguage, resolveSupportedLanguage, supportedLanguageMetadata, type SupportedLanguage } from "@/i18n/config"
import { useAppDispatch } from "@/lib/store"
import { formatAppVersion, getAppVersion } from "@/lib/version"

// `id` is the stable analytics label; `label` is localized and must not be used for tracking.
type ProductLink = {
  id: "official" | "docs" | "builder"
  label: string
  href: string
}

// Below 1440px the desktop bar (nav, two built-in buttons, share, language, theme) does not fit, so the compact header
// (links in the sheet) takes over. At 1440 and up the bar fits and keeps its layout.
const COMPACT_HEADER_QUERY = "(max-width: 1439px)"

function subscribeCompactHeader(onChange: () => void) {
  const mql = window.matchMedia(COMPACT_HEADER_QUERY)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

function getCompactHeaderSnapshot() {
  return window.matchMedia(COMPACT_HEADER_QUERY).matches
}

const COST_SITE_ID = "cost-calculator"
const COST_GITHUB_URL = "https://github.com/HagiCode-org/cost"

// Built-in HagiCode buttons from hagilight-core. Product Docs is left out: the header's own docs link already points there.
type BuiltInLink = ReturnType<typeof resolveHeader>["actions"][number] | NonNullable<ReturnType<typeof resolveHeader>["github"]>

function BuiltInButton({ link, className }: { link: BuiltInLink; className?: string }) {
  return (
    <Button asChild variant={link.primary ? "default" : "outline"} size="sm" className={className ? `whitespace-nowrap ${className}` : "whitespace-nowrap"}>
      <a href={link.href} target={link.target} rel={link.rel} {...link.analytics}>
        {link.label}
      </a>
    </Button>
  )
}

interface MobileHomeHeaderProps {
  headerRef: ForwardedRef<HTMLElement>
  appVersion: string
  currentLanguage: SupportedLanguage
  productLinks: ProductLink[]
  builtIns: BuiltInLink[]
  shareLabel: string
  shareState: ShareState
  isApplyingLanguage: boolean
  changeLanguage: (language: SupportedLanguage) => Promise<void>
  shareCurrentSite: () => Promise<void>
  toggleTheme: () => void
  t: ReturnType<typeof useTranslation>["t"]
}

function BrandMark({ compact = false, name, tagline }: { compact?: boolean; name: string; tagline: string }) {
  return (
    <div className={compact ? "flex items-center gap-2.5" : "flex items-center gap-3.5"}>
      <span aria-hidden="true" className="flex items-end gap-0.5">
        <span className="person" style={{ width: "0.95rem", "--person-color": "var(--foreground)" } as React.CSSProperties} />
        <span className="person" style={{ width: "0.95rem", "--person-color": "var(--background)", "--fill": "100%" } as React.CSSProperties} />
      </span>
      <div className="min-w-0">
        <p className={compact ? "display-type truncate text-base font-bold" : "display-type truncate text-lg font-bold"}>{name}</p>
        {!compact ? <p className="mt-0.5 hidden max-w-[34ch] truncate text-sm text-muted-foreground 2xl:block">{tagline}</p> : null}
      </div>
    </div>
  )
}

function LanguageControls({
  currentLanguage,
  disabled,
  compact = false,
  onChange,
  t,
}: {
  currentLanguage: SupportedLanguage
  disabled: boolean
  compact?: boolean
  onChange: (language: SupportedLanguage) => Promise<void>
  t: ReturnType<typeof useTranslation>["t"]
}) {
  return (
    <div
      className={
        compact
          ? "inline-flex items-center gap-2 rounded-full border border-input bg-background px-2.5"
          : "inline-flex items-center gap-2 rounded-full border border-input bg-background px-3"
      }
    >
      <Globe2 className={compact ? "size-3.5 text-muted-foreground" : "size-4 text-muted-foreground"} aria-hidden="true" />
      <select
        className={
          compact
            ? "h-8 max-w-16 bg-transparent text-xs font-medium text-foreground outline-none disabled:opacity-60"
            : "h-8 min-w-24 bg-transparent text-sm font-medium text-foreground outline-none disabled:opacity-60"
        }
        value={currentLanguage}
        disabled={disabled}
        aria-label={t("header.languageSelect")}
        onChange={(event) => {
          const language = resolveSupportedLanguage(event.target.value, currentLanguage)
          void onChange(language)
        }}
      >
        {supportedLanguageMetadata.map((language) => (
          <option key={language.value} value={language.value}>
            {compact ? language.compactLabel : language.label}
          </option>
        ))}
      </select>
    </div>
  )
}

function MobileHomeHeader({
  headerRef,
  appVersion,
  currentLanguage,
  productLinks,
  builtIns,
  shareLabel,
  shareState,
  isApplyingLanguage,
  changeLanguage,
  shareCurrentSite,
  toggleTheme,
  t,
}: MobileHomeHeaderProps) {
  const [isNavigationOpen, setIsNavigationOpen] = useState(false)

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-rule bg-ground">
      <div className="mx-auto flex h-16 max-w-[88rem] items-center justify-between gap-3 px-4 sm:px-6">
        <BrandMark compact name={t("site.name")} tagline={t("site.tagline")} />

        <div className="flex shrink-0 items-center gap-2">
          <LanguageControls compact currentLanguage={currentLanguage} disabled={isApplyingLanguage} onChange={changeLanguage} t={t} />

          <Button type="button" variant="outline" size="icon-sm" onClick={() => toggleTheme()} aria-label={t("header.themeToggle")}>
            <SunMedium className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" aria-hidden="true" />
            <MoonStar className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" aria-hidden="true" />
          </Button>

          <Sheet open={isNavigationOpen} onOpenChange={setIsNavigationOpen}>
            <SheetTrigger asChild>
              <Button type="button" variant="outline" size="icon-sm" aria-label={t("header.navigationLabel")}>
                <Menu className="size-[18px]" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            {/* The package's sheet close sits in the header row; this app keeps it pinned to the top-right corner. */}
            <SheetContent
              side="left"
              showCloseButton={false}
              className="data-[side=left]:w-[min(88vw,22rem)] data-[side=left]:border-r !border-rule !bg-ground !shadow-lg gap-0 px-0"
            >
              <SheetHeader className="border-b border-rule px-6 py-5 text-left">
                <div className="space-y-4">
                  <BrandMark name={t("site.name")} tagline={t("site.tagline")} />
                  <div className="space-y-2">
                    <SheetTitle className="sr-only">{t("header.navigationLabel")}</SheetTitle>
                    <SheetDescription>{t("site.tagline")}</SheetDescription>
                    <span className="inline-flex font-mono text-xs text-muted-foreground">
                      {`${t("header.versionLabel")} ${appVersion}`}
                    </span>
                  </div>
                </div>
              </SheetHeader>

              <div className="flex flex-1 flex-col gap-8 overflow-y-auto px-6 py-6">
                <section className="space-y-3">
                  <p className="text-sm font-medium text-muted-foreground">
                    <LinkHagicode>{t("header.poweredBy")}</LinkHagicode>
                  </p>
                  <div className="flex flex-col gap-2">
                    {productLinks.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel={getExternalLinkRel(link.href)}
                        {...gaEventAttributes({ category: "navigation", label: link.id, location: "cost_mobile_menu" })}
                        className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground transition-colors hover:bg-accent"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="size-4" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </section>

                <section className="space-y-3">
                  <div className="flex flex-col gap-2">
                    {builtIns.map((link) => (
                      <BuiltInButton key={link.id} link={link} className="w-full justify-center" />
                    ))}
                  </div>
                </section>

                <section className="space-y-3">
                  <p className="text-sm font-medium text-muted-foreground">{t("header.share")}</p>
                  <Button
                    type="button"
                    variant={shareState === "error" ? "destructive" : "outline"}
                    className="w-full justify-center"
                    onClick={() => void shareCurrentSite()}
                    aria-label={t("header.shareAria")}
                  >
                    <Share2 className="size-4" aria-hidden="true" />
                    {shareLabel}
                  </Button>
                </section>
              </div>
              <SheetClose asChild>
                <Button type="button" variant="ghost" size="icon-sm" className="absolute top-3 right-3">
                  <XIcon />
                  <span className="sr-only">{t("accessibility.close")}</span>
                </Button>
              </SheetClose>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

export const HomeHeader = forwardRef<HTMLElement, { hasResult?: boolean }>(function HomeHeader({ hasResult = false }, ref) {
  const { i18n, t } = useTranslation()
  const { theme, setTheme } = useTheme()
  const dispatch = useAppDispatch()
  const isCompact = useSyncExternalStore(subscribeCompactHeader, getCompactHeaderSnapshot, () => false)
  const appVersion = formatAppVersion(getAppVersion())
  const { shareState, shareCurrentSite } = useShareCurrentSite({ hasResult })
  const [isApplyingLanguage, setIsApplyingLanguage] = useState(false)

  const currentLanguage = resolveSupportedLanguage(i18n.resolvedLanguage || i18n.language || getResolvedLanguage())
  const builtIns = useMemo<BuiltInLink[]>(() => {
    const shared = resolveHeader(currentLanguage, { links: { siteId: COST_SITE_ID, overrides: { github: { href: COST_GITHUB_URL } } } })
    return [...shared.actions.filter((link) => link.id !== "productDocs"), ...(shared.github ? [shared.github] : [])]
  }, [currentLanguage])
  const productLinks = useMemo<ProductLink[]>(
    () => [
      {
        id: "official",
        label: t("header.links.official"),
        href: "https://hagicode.com/",
      },
      {
        id: "docs",
        label: t("header.links.docs"),
        href: "https://docs.hagicode.com/",
      },
      {
        id: "builder",
        label: t("header.links.builder"),
        href: "https://builder.hagicode.com/",
      },
    ],
    [t],
  )

  async function changeLanguage(language: SupportedLanguage) {
    setIsApplyingLanguage(true)
    try {
      await applyLanguagePreference(language, { dispatch })
    } finally {
      setIsApplyingLanguage(false)
    }
  }

  function toggleTheme() {
    setTheme(theme === "light" ? "dark" : "light")
  }

  const shareLabel = shareState === "copied" ? t("header.shareCopied") : shareState === "error" ? t("header.shareFailed") : t("header.share")

  if (isCompact) {
    return (
      <MobileHomeHeader
        headerRef={ref}
        appVersion={appVersion}
        currentLanguage={currentLanguage}
        productLinks={productLinks}
        builtIns={builtIns}
        shareLabel={shareLabel}
        shareState={shareState}
        isApplyingLanguage={isApplyingLanguage}
        changeLanguage={changeLanguage}
        shareCurrentSite={shareCurrentSite}
        toggleTheme={toggleTheme}
        t={t}
      />
    )
  }

  return (
    <header ref={ref} className="sticky top-0 z-40 border-b border-rule bg-ground">
      <div className="mx-auto flex max-w-[88rem] items-center justify-between gap-6 px-4 py-3.5 sm:px-6 lg:px-10">
        <div className="flex items-center gap-3">
          <BrandMark name={t("site.name")} tagline={t("site.tagline")} />
          <span className="hidden whitespace-nowrap font-mono text-xs text-muted-foreground 2xl:inline-flex">
            {`${t("header.versionLabel")} ${appVersion}`}
          </span>
        </div>

        <nav className="hidden items-center gap-6 xl:flex" aria-label={t("header.navigationLabel")}>
          {productLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel={getExternalLinkRel(link.href)}
              {...gaEventAttributes({ category: "navigation", label: link.id, location: "cost_header" })}
              className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground"
            >
              <span>{link.label}</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {builtIns.map((link) => (
            <BuiltInButton key={link.id} link={link} />
          ))}
          <Button type="button" variant={shareState === "error" ? "destructive" : "outline"} className="px-4" onClick={() => void shareCurrentSite()} aria-label={t("header.shareAria")}>
            <Share2 className="size-4" aria-hidden="true" />
            {shareLabel}
          </Button>

          <LanguageControls currentLanguage={currentLanguage} disabled={isApplyingLanguage} onChange={changeLanguage} t={t} />

          <Button type="button" variant="outline" size="icon" onClick={() => toggleTheme()} aria-label={t("header.themeToggle")}>
            <SunMedium className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" aria-hidden="true" />
            <MoonStar className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </header>
  )
})
