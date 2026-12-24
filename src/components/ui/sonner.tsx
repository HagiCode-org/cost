import * as React from "react"
import { Toaster as UiToaster } from "@hagicode/ui/toaster"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

// Thin house wrapper over @hagicode/ui's Toaster. The package defaults (morph status icons, the toast-motion rail and
// drain, a bottom-right anchor, an 8px gap and 16px offsets, shadow-lg) differ from this app's toasts, so they are
// replaced here. Sonner's own defaults (gap 14px, 24px offset) are written out so they do not depend on the package.
// theme="system" keeps what the app did before: next-themes had no provider, so sonner followed the OS colour scheme.
type ToasterProps = React.ComponentProps<typeof UiToaster>

const Toaster = (props: ToasterProps) => (
  <UiToaster
    theme="system"
    position="top-center"
    gap={14}
    offset="24px"
    mobileOffset="16px"
    icons={{
      success: <CircleCheckIcon className="size-4" />,
      info: <InfoIcon className="size-4" />,
      warning: <TriangleAlertIcon className="size-4" />,
      error: <OctagonXIcon className="size-4" />,
      loading: <Loader2Icon className="size-4 animate-spin" />,
    }}
    toastOptions={{
      classNames: {
        toast:
          "cn-toast toast-hydration border border-border/80 bg-background/96 text-foreground shadow-[0_18px_50px_rgba(15,23,42,0.18)] backdrop-blur-xl dark:border-border/70 dark:bg-popover/96 dark:text-popover-foreground",
        title: "text-sm font-semibold text-foreground",
        description: "text-sm leading-6 text-muted-foreground",
        success:
          "border-emerald-300/70 bg-[color-mix(in_oklab,var(--background)_88%,white_12%)] text-foreground dark:border-emerald-700/60 dark:bg-[color-mix(in_oklab,var(--popover)_92%,black_8%)]",
        error: "border-destructive/40 bg-[color-mix(in_oklab,var(--background)_90%,white_10%)] text-foreground dark:bg-[color-mix(in_oklab,var(--popover)_92%,black_8%)]",
        warning: "border-amber-300/70 bg-[color-mix(in_oklab,var(--background)_90%,white_10%)] text-foreground dark:border-amber-700/60 dark:bg-[color-mix(in_oklab,var(--popover)_92%,black_8%)]",
        info: "border-sky-300/70 bg-[color-mix(in_oklab,var(--background)_90%,white_10%)] text-foreground dark:border-sky-700/60 dark:bg-[color-mix(in_oklab,var(--popover)_92%,black_8%)]",
        icon: "text-foreground/90",
      },
    }}
    {...props}
  />
)

export { Toaster }
