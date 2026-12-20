import { useEffect, useState } from "react"
import { Toaster as Sonner, toast } from "sonner"
import { AlertTriangle, Check, Info, Loader2, X } from "lucide-react"

type ToasterProps = React.ComponentProps<typeof Sonner>

// next-themes is forced to light in main.tsx, while the dashboard toggles
// `.dark` on <html>. Follow the class directly so toasts match the surface.
function useHtmlDark() {
  const [dark, setDark] = useState(
    () => typeof document !== "undefined" && document.documentElement.classList.contains("dark"),
  )
  useEffect(() => {
    const el = document.documentElement
    const sync = () => setDark(el.classList.contains("dark"))
    sync()
    const mo = new MutationObserver(sync)
    mo.observe(el, { attributes: true, attributeFilter: ["class"] })
    return () => mo.disconnect()
  }, [])
  return dark
}

const tile = "flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
const tonal = "bg-[var(--g-tonal,hsl(var(--muted)))] text-foreground"

const icons: ToasterProps["icons"] = {
  success: (
    <span className={`${tile} bg-emerald-500/10 text-emerald-600`}>
      <Check className="h-3.5 w-3.5" strokeWidth={3} />
    </span>
  ),
  error: (
    <span className={`${tile} bg-destructive/10 text-destructive`}>
      <X className="h-3.5 w-3.5" strokeWidth={3} />
    </span>
  ),
  info: (
    <span className={`${tile} ${tonal}`}>
      <Info className="h-3.5 w-3.5" strokeWidth={2.5} />
    </span>
  ),
  warning: (
    <span className={`${tile} bg-amber-500/10 text-amber-600`}>
      <AlertTriangle className="h-3.5 w-3.5" strokeWidth={2.5} />
    </span>
  ),
  loading: (
    <span className={`${tile} ${tonal}`}>
      <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={2.5} />
    </span>
  ),
}

const Toaster = (props: ToasterProps) => {
  const dark = useHtmlDark()
  return (
    <Sonner
      theme={dark ? "dark" : "light"}
      className="toaster group"
      position="bottom-center"
      // Centre, so toasts never sit under the chatbot bubble (bottom corners).
      expand
      visibleToasts={4}
      offset={24}
      mobileOffset={{ bottom: 96, left: 12, right: 12 }}
      icons={icons}
      closeButton
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "group/toast flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 pr-4 text-foreground shadow-[0_8px_30px_-8px_rgba(0,0,0,0.18)]",
          icon: "!m-0 !h-7 !w-7 shrink-0",
          content: "flex min-w-0 flex-1 flex-col gap-0.5",
          title: "text-[13.5px] font-semibold leading-snug text-foreground",
          description: "text-[12.5px] leading-snug text-muted-foreground",
          actionButton:
            "ml-2 inline-flex h-8 shrink-0 items-center rounded-full bg-foreground px-3.5 text-xs font-semibold text-background transition-opacity hover:opacity-85",
          cancelButton:
            "inline-flex h-8 shrink-0 items-center rounded-full bg-[var(--g-tonal,hsl(var(--muted)))] px-3.5 text-xs font-semibold text-foreground",
          closeButton:
            "!left-auto !right-2 !top-2 !h-5 !w-5 !translate-x-0 !translate-y-0 !rounded-full !border-0 !bg-transparent !text-muted-foreground opacity-0 transition-opacity hover:!bg-[var(--g-tonal,hsl(var(--muted)))] hover:!text-foreground group-hover/toast:opacity-100 focus-visible:opacity-100 max-md:opacity-100",
        },
        style: { fontFamily: "inherit" },
      }}
      {...props}
    />
  )
}

if (import.meta.env.DEV && typeof window !== "undefined") {
  ;(window as unknown as { __toastDemo: () => void }).__toastDemo = () => {
    toast.success("Event saved")
    toast.error("Couldn't send message", { description: "Check your connection and try again." })
    toast.info("3 new alumni joined your batch")
    toast.warning("Your session expires soon", { description: "Save your work to avoid losing it." })
    toast.success("Post published", {
      description: "Visible to everyone in the network.",
      action: { label: "View", onClick: () => {} },
    })
    toast.loading("Uploading photo…")
  }
}

export { Toaster, toast }
