import * as React from "react"
import { Input as UiInput } from "@hagicode/ui/input"

import { cn } from "@/lib/utils"

// Thin house wrapper over @hagicode/ui's Input. The package field is a 32px rounded-lg box with a translucent dark
// background; the app's field is a 48px pill on the paper surface. cn() lets these classes win the conflicts.
const houseField =
  "h-12 rounded-full bg-background px-4 py-2 text-base text-foreground transition-[border-color,box-shadow,background-color] dark:bg-background disabled:bg-background dark:disabled:bg-background focus-visible:ring-[3px] aria-invalid:ring-[3px] file:text-foreground"

function Input({ className, ...props }: React.ComponentProps<typeof UiInput>) {
  return <UiInput className={cn(houseField, className)} {...props} />
}

export { Input }
