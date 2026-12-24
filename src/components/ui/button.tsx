import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { buttonBase } from "@hagicode/ui/button"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

// Thin house wrapper over @hagicode/ui. The package supplies the shared base (focus ring, invalid state, svg rules)
// and its class maps are not used, because the app's buttons are pills with their own tones and heights.
// houseBase lists the classes that replace the package base (rounded-lg, text-sm, the press transform and its
// duration). cn() (tailwind-merge) resolves each conflict in favour of the later class.
const houseBase =
  "rounded-full bg-clip-padding text-[0.94rem] transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out active:scale-[0.98] active:translate-y-0 active:not-aria-[haspopup]:translate-y-0 active:duration-200 active:ease-out motion-safe:active:not-aria-[haspopup]:scale-[0.98]"

const buttonVariants = cva(cn(buttonBase, houseBase), {
  variants: {
    variant: {
      default: "bg-primary text-primary-foreground hover:bg-primary/90",
      outline: "border-input bg-background text-foreground hover:bg-accent aria-expanded:bg-accent",
      secondary: "bg-primary/10 text-foreground hover:bg-primary/14 aria-expanded:bg-primary/14",
      ghost: "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
      destructive:
        "bg-destructive text-destructive-foreground shadow-[var(--shadow-button)] hover:opacity-90 focus-visible:border-destructive/40 focus-visible:ring-destructive/20",
      link: "rounded-none border-none bg-transparent px-0 text-foreground shadow-none underline-offset-4 hover:text-link hover:underline",
    },
    size: {
      default: "h-10 gap-1.5 px-4 has-data-[icon=inline-end]:pr-3.5 has-data-[icon=inline-start]:pl-3.5",
      xs: "h-7 gap-1 rounded-full px-2.5 text-xs in-data-[slot=button-group]:rounded-full has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3",
      sm: "h-8 gap-1 rounded-full px-3 text-[0.82rem] in-data-[slot=button-group]:rounded-full has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 [&_svg:not([class*='size-'])]:size-3.5",
      lg: "h-12 gap-1.5 px-5 text-[0.96rem] has-data-[icon=inline-end]:pr-4.5 has-data-[icon=inline-start]:pl-4.5",
      icon: "size-10",
      "icon-xs": "size-7 rounded-full in-data-[slot=button-group]:rounded-full [&_svg:not([class*='size-'])]:size-3",
      "icon-sm": "size-8 rounded-full in-data-[slot=button-group]:rounded-full",
      "icon-lg": "size-12 rounded-full",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "default",
  },
})

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return <Comp data-slot="button" data-variant={variant} data-size={size} className={cn(buttonVariants({ variant, size }), className)} {...props} />
}

export { Button, buttonVariants }
