import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Shows the title visibly? Search hides it (the input is the header). */
  srOnlyTitle?: boolean;
  className?: string;
  onOpenAutoFocus?: (e: Event) => void;
  children: ReactNode;
};

/**
 * The dashboard's centred overlay panel (search, notifications). Sits in the
 * upper third of the screen like a command palette; full width minus 1rem on
 * phones. Content decides its own header/body/footer.
 */
const CenterSheet = ({
  open,
  onOpenChange,
  title,
  description,
  srOnlyTitle = true,
  className,
  onOpenAutoFocus,
  children,
}: Props) => (
  <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/25 backdrop-blur-[3px] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <DialogPrimitive.Content
        onOpenAutoFocus={onOpenAutoFocus}
        className={cn(
          "fixed left-1/2 top-[max(1rem,12vh)] z-50 flex max-h-[calc(88vh-2rem)] w-[calc(100vw-1rem)] max-w-[600px] -translate-x-1/2 flex-col overflow-hidden",
          "rounded-[24px] bg-card text-foreground shadow-[0_0_0_1px_var(--g-line),0_24px_64px_-16px_rgba(0,0,0,0.35)] outline-none",
          "duration-150 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-[0.97] data-[state=open]:zoom-in-[0.97] data-[state=open]:slide-in-from-top-2",
          className,
        )}
      >
        <DialogPrimitive.Title className={srOnlyTitle ? "sr-only" : undefined}>{title}</DialogPrimitive.Title>
        <DialogPrimitive.Description className="sr-only">{description ?? title}</DialogPrimitive.Description>
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>
);

export const Kbd = ({ children }: { children: ReactNode }) => (
  <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-[var(--g-tonal)] px-1.5 font-sans text-[10.5px] font-semibold text-[var(--g-text2)]">
    {children}
  </kbd>
);

export default CenterSheet;
