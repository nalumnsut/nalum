import { useState } from "react";
import { Check, Clock3, MessageCircle, Slash, UserPlus } from "lucide-react";
import { ConnectionMessageDialog } from "../ConnectionMessageDialog";
import { cn } from "@/lib/utils";

interface ConnectionButtonProps {
  status?: string;
  userId: string;
  onConnect: (userId: string, message?: string) => void;
  /** Shown beside "Connected" when given: opens (or starts) the conversation. */
  onMessage?: (userId: string) => void;
  size?: "sm" | "default" | "lg";
  fullWidth?: boolean;
  recipientName?: string;
}

const STATE =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-full px-4 text-[13.5px] font-bold";

// One control for every connection state:
// Connect (lit ink) → Request pending (grey; the API doesn't say who sent it)
// → Connected (soft vermilion) + Message.
export const ConnectionButton = ({
  status = "not_connected",
  userId,
  onConnect,
  onMessage,
  fullWidth = true,
  recipientName = "User",
}: ConnectionButtonProps) => {
  const [showDialog, setShowDialog] = useState(false);
  const width = fullWidth ? "flex-1" : "";

  if (status === "accepted") {
    return (
      <div className="flex w-full gap-2">
        <span className={cn(STATE, width, "bg-primary-subtle text-foreground")}>
          <Check className="h-[15px] w-[15px]" strokeWidth={2.6} aria-hidden="true" />
          Connected
        </span>
        {onMessage && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMessage(userId);
            }}
            aria-label={`Message ${recipientName}`}
            className="btn-gl btn-icon shrink-0"
          >
            <MessageCircle className="h-[17px] w-[17px]" aria-hidden="true" />
          </button>
        )}
      </div>
    );
  }

  if (status === "pending") {
    return (
      <span className={cn(STATE, width, "w-full bg-[var(--g-tonal)] text-muted-foreground")}>
        <Clock3 className="h-[15px] w-[15px]" aria-hidden="true" />
        Request pending
      </span>
    );
  }

  if (status === "blocked") {
    return (
      <span className={cn(STATE, width, "w-full bg-[var(--g-tonal)] text-muted-foreground")}>
        <Slash className="h-[15px] w-[15px]" aria-hidden="true" />
        Unavailable
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setShowDialog(true);
        }}
        className={cn("btn-ink", fullWidth && "w-full")}
      >
        <UserPlus className="h-[15px] w-[15px]" strokeWidth={2.2} aria-hidden="true" />
        Connect
      </button>

      <ConnectionMessageDialog
        isOpen={showDialog}
        onClose={() => setShowDialog(false)}
        onConfirm={(message) => onConnect(userId, message)}
        recipientName={recipientName}
      />
    </>
  );
};
