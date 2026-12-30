import type { TFunction } from "i18next"

export function getHomePageContent(t: TFunction) {
  return {
    footer: {
      disclaimerTitle: t("footer.disclaimerTitle"),
      disclaimer: t("footer.disclaimer"),
      extensionNote: t("footer.extensionNote"),
      registrationLabel: t("footer.registrationLabel"),
      linksTitle: t("footer.linksTitle"),
      links: [
        {
          label: t("footer.links.github"),
          href: "https://github.com/HagiCode-org/site",
        },
        {
          label: t("footer.links.pricing"),
          href: "https://openai.com/api/pricing/",
        },
      ],
    },
  }
}
