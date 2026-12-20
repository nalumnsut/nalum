import { useChatContext } from "@/context/ChatContext";
import { useTypingIndicator } from "@/hooks/useTypingIndicator";

interface TypingIndicatorProps {
  conversationId: string;
}

/**
 * TypingIndicator Component
 * 
 * Displays an animated bubble when another user in the conversation is typing.
 * Listens to socket events via the useTypingIndicator hook.
 */
export const TypingIndicator = ({ conversationId }: TypingIndicatorProps) => {
  const { socket } = useChatContext();
  const { typingUsers } = useTypingIndicator(socket, conversationId);

  if (typingUsers.length === 0) return null;

  return (
    <div className="px-4 py-1.5">
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-secondary animate-in fade-in slide-in-from-bottom-1">
        <div className="flex gap-1">
          <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
          <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
          <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
        </div>
        <span className="text-[11px] text-muted-foreground font-medium">Typing...</span>
      </div>
    </div>
  );
};
