import { useEffect, useRef, useCallback, useState } from "react";
import api from "@/lib/api";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeft, Loader2, MoreVertical } from "lucide-react";
import { MessageInput } from "./MessageInput";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import { useChatContext } from "@/context/ChatContext";
import { useMessages } from "@/hooks/useMessages";
import { useConversations } from "@/hooks/useConversations";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationContext";
import { useQueryClient } from "@tanstack/react-query";
import UserAvatar from "@/components/UserAvatar";
import { useViewportHeight } from "@/hooks/useViewportHeight";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate, useSearchParams } from "react-router-dom";
import { differenceInMinutes, isSameDay, isToday, isYesterday, format } from "date-fns";

interface ChatWindowProps {
  conversation: any;
  onBack: () => void;
}

/**
 * ChatWindow Component
 * 
 * The main interface for viewing and sending messages in a conversation.
 * Handles:
 * - Real-time message display
 * - Sending new messages (creating a conversation if one doesn't exist)
 * - Typing indicators
 * - Deleting messages
 * - Scrolling to the latest message
 */
export const ChatWindow = ({ conversation, onBack }: ChatWindowProps) => {
  const { socket, isConnected } = useChatContext();
  const { user } = useAuth();
  const { createConversation } = useConversations();
  const { fetchNotifications } = useNotifications();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const routedMessageId = searchParams.get("messageId");
  
  // Handle mobile viewport height changes
  useViewportHeight();

  const isCommunity = conversation.itemType === 'community';

  // Track the real conversation ID locally to handle transitions from connection-only
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    conversation.isConnectionOnly ? null : conversation._id
  );
  const [messageToDelete, setMessageToDelete] = useState<string | null>(null);
  const [firstUnreadMessageId, setFirstUnreadMessageId] = useState<string | null>(null);
  const [lastUnreadMessageId, setLastUnreadMessageId] = useState<string | null>(null);
  const [initialUnreadCount, setInitialUnreadCount] = useState(0);
  const readAcknowledgedRef = useRef(false);
  const notificationsClearedRef = useRef(false);
  const [isRespondingToRequest, setIsRespondingToRequest] = useState(false);
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null);

  // Sync with prop changes
  useEffect(() => {
    setActiveConversationId(conversation.isConnectionOnly ? null : conversation._id);
  }, [conversation]);

  // Reset conversation-scoped read and notification state when switching chats
  useEffect(() => {
    readAcknowledgedRef.current = false;
    notificationsClearedRef.current = false;
    isLoadingOlderRef.current = false;
    anchorMessageIdRef.current = null;
  }, [activeConversationId]);

  // Reset firstUnreadMessageId when conversation changes
  useEffect(() => {
    setFirstUnreadMessageId(null);
  }, [activeConversationId]);

  // Custom hook to manage message state and socket events
  const {
    messages,
    isLoading,
    sendMessage,
    deleteMessage,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useMessages(
    activeConversationId,
    socket,
    conversation.isConnectionOnly ? null : conversation.lastMessage,
    isCommunity
  );
  const scrollRef = useRef<HTMLDivElement>(null);
  // Older-history loading: a sentinel above the oldest loaded message triggers
  // fetchNextPage when it scrolls into view. anchorMessageIdRef remembers
  // which message was on top before the fetch so the view can be re-pinned to
  // it afterward — without that, prepending older messages above the
  // scrollTop would yank the whole conversation down. isLoadingOlderRef also
  // tells the scroll-to-bottom effect below to sit out that same update.
  const topSentinelRef = useRef<HTMLDivElement>(null);
  const anchorMessageIdRef = useRef<string | null>(null);
  const isLoadingOlderRef = useRef(false);
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Snapshot unread boundaries for this open-chat session. Keep the divider
  // stable even after the backend confirms the messages as read.
  useEffect(() => {
    if (messages.length === 0 || firstUnreadMessageId !== null || !activeConversationId) return;

    const unreadMessages = messages.filter((message: any) => {
      const senderId = message.sender?._id || message.sender || message.senderId;
      if (senderId === user?.id || message.isOptimistic) return false;
      return !message.readBy?.some((entry: any) => (entry.user?._id || entry.user) === user?.id);
    });

    if (unreadMessages.length > 0) {
      setFirstUnreadMessageId(unreadMessages[0]._id);
      setLastUnreadMessageId(unreadMessages[unreadMessages.length - 1]._id);
      setInitialUnreadCount(unreadMessages.length);
    }
  }, [messages, activeConversationId, firstUnreadMessageId, user?.id]);

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      // Use scrollIntoView with instant behavior on mobile to prevent janky animations
      const isMobile = window.innerWidth < 768;
      scrollRef.current.scrollIntoView({ 
        behavior: isMobile ? "auto" : "smooth",
        block: "end"
      });
    }
  }, []);

  // Auto-scroll to bottom when new messages arrive — but not when this
  // update was an older-history page landing at the top (handled below).
  useEffect(() => {
    if (isLoadingOlderRef.current) return;
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // After older messages are prepended, re-pin the view to the message that
  // was on top before the fetch instead of leaving the scroll position (now
  // measured from a taller document) wherever it happened to land.
  useEffect(() => {
    if (!isLoadingOlderRef.current) return;
    const anchorId = anchorMessageIdRef.current;
    isLoadingOlderRef.current = false;
    anchorMessageIdRef.current = null;
    if (!anchorId) return;
    const target = document.querySelector(`[data-message-id="${anchorId}"]`);
    target?.scrollIntoView({ behavior: "auto", block: "start" });
  }, [messages]);

  // Loads older history as the user scrolls near the top. Gated on
  // `hasNextPage` so a short conversation — where the sentinel is visible
  // immediately because everything already fits on screen — never re-fetches
  // a page that doesn't exist; `isFetchingNextPage` (and the ref mirror of
  // it) stop a second request from firing while one is already in flight.
  useEffect(() => {
    const sentinel = topSentinelRef.current;
    if (!sentinel || isLoading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        if (!hasNextPage || isFetchingNextPage || isLoadingOlderRef.current) return;

        isLoadingOlderRef.current = true;
        anchorMessageIdRef.current = messagesRef.current[0]?._id ?? null;
        fetchNextPage();
      },
      { threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [activeConversationId, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Notification deep links target both the correct conversation and message.
  useEffect(() => {
    if (!routedMessageId || messages.length === 0) return;
    const target = document.querySelector(`[data-message-id="${routedMessageId}"]`);
    if (!target) return;

    target.scrollIntoView({ behavior: "smooth", block: "center" });
    setHighlightedMessageId(routedMessageId);
    const timeout = window.setTimeout(() => setHighlightedMessageId(null), 2500);
    return () => window.clearTimeout(timeout);
  }, [messages, routedMessageId]);

  // Scroll to bottom on window resize (e.g. keyboard open/close)
  useEffect(() => {
    const handleResize = () => {
      // Small delay to allow layout to update
      setTimeout(scrollToBottom, 100);
    };
    
    const handleVisualViewportResize = () => {
      // Handle visual viewport changes (keyboard open/close)
      setTimeout(scrollToBottom, 150);
    };

    window.addEventListener('resize', handleResize);
    window.visualViewport?.addEventListener('resize', handleVisualViewportResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      window.visualViewport?.removeEventListener('resize', handleVisualViewportResize);
    };
  }, [scrollToBottom]);

  const markAsRead = useCallback(() => {
    if (!activeConversationId || !socket || !isConnected || readAcknowledgedRef.current) return;

    readAcknowledgedRef.current = true;
    socket.emit('message:read', { conversationId: activeConversationId }, (response: any) => {
      if (response?.success === false) {
        readAcknowledgedRef.current = false;
        return;
      }

      for (const queryKey of [["inbox", user?.id], ["conversations", user?.id]]) {
        queryClient.setQueryData<any[]>(queryKey, old =>
          Array.isArray(old)
            ? old.map(chat => chat._id === activeConversationId ? { ...chat, unreadCount: 0 } : chat)
            : old
        );
      }

      queryClient.invalidateQueries({ queryKey: ["inbox", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["conversations", user?.id] });

    });
  }, [activeConversationId, socket, isConnected, queryClient, user?.id]);

  // Visiting a visible private chat clears every notification tied to that
  // conversation, including request/acceptance and notifications not loaded locally.
  useEffect(() => {
    if (isCommunity || !activeConversationId || isLoading) return;

    const clearVisitedConversationNotifications = async () => {
      if (document.visibilityState !== 'visible' || notificationsClearedRef.current) return;
      notificationsClearedRef.current = true;
      try {
        await api.delete(`/notifications/conversation/${activeConversationId}`);
        await fetchNotifications();
      } catch (error) {
        notificationsClearedRef.current = false;
        console.error('Failed to clear visited conversation notifications:', error);
      }
    };

    void clearVisitedConversationNotifications();
    document.addEventListener('visibilitychange', clearVisitedConversationNotifications);
    return () => {
      document.removeEventListener('visibilitychange', clearVisitedConversationNotifications);
    };
  }, [activeConversationId, fetchNotifications, isCommunity, isLoading]);
  // A conversation becomes read only when its newest initially-unread message
  // is actually visible and the browser tab is active.
  useEffect(() => {
    if (!lastUnreadMessageId || readAcknowledgedRef.current) return;
    const target = document.querySelector(`[data-message-id="${lastUnreadMessageId}"]`);
    if (!target) return;

    const observer = new IntersectionObserver(entries => {
      const isVisible = entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.6);
      if (isVisible && document.visibilityState === 'visible') markAsRead();
    }, { threshold: [0.6] });

    observer.observe(target);
    return () => observer.disconnect();
  }, [lastUnreadMessageId, markAsRead]);

  const handleSendMessage = async (content: string) => {

    if (isCommunity) {
      sendMessage.mutate({
        content,
        conversationId: conversation._id,
        receiverId: conversation._id,
        tempId: `temp-${Date.now()}`
      });
      return;
    }

    let targetConversationId = activeConversationId;

    // If this is a connection-only (no conversation yet), create it on the backend first
    if (!targetConversationId) {
      try {
        const result = await createConversation.mutateAsync(conversation.otherParticipant._id);
        // The mutation returns the conversation object directly
        targetConversationId = result._id;
        setActiveConversationId(targetConversationId); // Switch to real ID immediately
      } catch (error) {
        console.error('Failed to create conversation:', error);
        return;
      }
    }

    const tempId = `temp-${Date.now()}`;

    // Note: sendMessage internally uses mutation variables, but the useMessages hook
    // must be observing the same conversationId for the optimistic update to be visible.
    // By setting activeConversationId above, we trigger a re-render/hook update.
    // However, since state updates are async, we pass targetConversationId here.
    sendMessage.mutate({
      content,
      conversationId: targetConversationId!,
      receiverId: conversation.otherParticipant._id,
      tempId
    });
  };

  const handleDeleteMessage = (messageId: string) => {
    setMessageToDelete(messageId);
  };

  const confirmDelete = () => {
    if (messageToDelete) {
      deleteMessage.mutate(messageToDelete);
      setMessageToDelete(null);
    }
  };

  const handleConnectionResponse = async (action: "accept" | "reject") => {
    if (!conversation.connectionId || isRespondingToRequest) return;

    setIsRespondingToRequest(true);
    const updateCachedChats = (status: "accepted" | "rejected") => {
      for (const queryKey of [["inbox", user?.id], ["conversations", user?.id]]) {
        queryClient.setQueryData<any[]>(queryKey, current => {
          if (!Array.isArray(current)) return current;
          if (status === "rejected") {
            return current.filter(chat => chat.connectionId !== conversation.connectionId);
          }
          return current.map(chat =>
            chat.connectionId === conversation.connectionId || chat._id === conversation._id
              ? { ...chat, connectionStatus: "accepted" }
              : chat
          );
        });
      }
    };

    try {
      await api.post("/chat/connections/respond", {
        connectionId: conversation.connectionId,
        action,
      });

      updateCachedChats(action === "accept" ? "accepted" : "rejected");
      toast.success(action === "accept" ? "Request accepted" : "Request ignored");

      if (action === "reject") navigate("/dashboard/chat");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["inbox"] }),
        queryClient.invalidateQueries({ queryKey: ["conversations"] }),
        queryClient.invalidateQueries({ queryKey: ["connections"] }),
      ]);
    } catch (error: any) {
      const serverStatus = error?.response?.data?.status;
      if (action === "accept" && serverStatus === "accepted") {
        updateCachedChats("accepted");
        toast.success("Request already accepted");
      } else if (action === "reject" && serverStatus === "rejected") {
        updateCachedChats("rejected");
        navigate("/dashboard/chat");
      } else {
        toast.error(error?.response?.data?.error || `Failed to ${action} request`);
      }
    } finally {
      setIsRespondingToRequest(false);
    }
  };
  const handleInputFocus = () => {
    setTimeout(scrollToBottom, 300); // Delay to wait for keyboard animation
  };


  const [showBlockDialog, setShowBlockDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showUnblockDialog, setShowUnblockDialog] = useState(false);

  const isBlocked = conversation.connectionStatus === 'blocked';
  // Check if blocked by ME
  const isBlockedByMe = isBlocked && conversation.blockedBy === user?.id;

  const handleBlockUser = async () => {
    try {
      await api.post("/chat/connections/block-user", {
        userId: conversation.otherParticipant._id
      });
      toast.success("User blocked successfully");
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      navigate("/dashboard/chat");
    } catch (error) {
      console.error("Failed to block user:", error);
      toast.error("Failed to block user");
    }
    setShowBlockDialog(false);
  };

  const handleUnblockUser = async () => {
    try {
      await api.post("/chat/connections/unblock-user", {
        userId: conversation.otherParticipant._id
      });
      toast.success("User unblocked successfully");
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      navigate("/dashboard/chat");
    } catch (error) {
      console.error("Failed to unblock user:", error);
      toast.error("Failed to unblock user");
    }
    setShowUnblockDialog(false);
  };

  const handleDeleteChat = async () => {
    try {
      if (activeConversationId) {
        await api.delete(`/chat/conversations/${activeConversationId}`);
        toast.success("Chat deleted successfully");
        queryClient.invalidateQueries({ queryKey: ["conversations"] });
        navigate("/dashboard/chat");
        onBack(); // Clear selection
      }
    } catch (error) {
      console.error("Failed to delete chat:", error);
      toast.error("Failed to delete chat");
    }
    setShowDeleteDialog(false);
  };



  return (
    <div className="flex-1 h-full flex flex-col min-h-0 min-w-0 bg-transparent relative">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[var(--g-hair)] bg-card flex items-center gap-3 z-10 shrink-0">
        <Button variant="ghost" size="icon" onClick={onBack} aria-label="Back" className="md:hidden btn-gl btn-icon shrink-0">
          <ArrowLeft className="h-[18px] w-[18px]" />
        </Button>

        <div
          className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer p-1 -ml-1 rounded-2xl transition-colors"
          onClick={() => !isCommunity && navigate(`/dashboard/alumni/${conversation.otherParticipant._id}`)}
        >
          <UserAvatar
            name={isCommunity ? conversation.name : (conversation.otherParticipant?.name || "Unknown User")}
            src={isCommunity ? conversation.avatar :(conversation.otherParticipant?.profile_picture || conversation.otherParticipant?.profilePicture)}
            className="!h-11 !w-11 !text-[13px]"
            size="md"
          />

          <div className="flex-1 min-w-0">
            <p className="font-extrabold text-[15px] truncate text-foreground">{isCommunity ? conversation.name : (conversation.otherParticipant?.name || "Unknown User")}</p>
            {!isCommunity && conversation.otherParticipant?.role && (
              <p className="text-[12.5px] text-muted-foreground truncate capitalize">
                {[conversation.otherParticipant.role, conversation.otherParticipant.batch || conversation.otherParticipant.graduationYear].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="More options" className="btn-gl btn-icon shrink-0">
              <MoreVertical className="h-[18px] w-[18px]" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {isCommunity ? (
              <>
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={async () => {
                    try {
                      await api.post(`/chat/communities/${conversation._id}/clear`);
                      toast.success("Chat history cleared");
                      queryClient.invalidateQueries({ queryKey: ["inbox"] });
                    } catch (e) { toast.error("Failed to clear chat"); }
                  }}
                >
                  Clear Chat
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                  onClick={async () => {
                    try {
                      await api.post(`/chat/communities/${conversation._id}/leave`);
                      toast.success("Left community");
                      queryClient.invalidateQueries({ queryKey: ["inbox"] });
                      navigate("/dashboard/chat");
                    } catch (e: any) { toast.error(e.response?.data?.error || "Failed to leave community"); }
                  }}
                >
                  Leave Community
                </DropdownMenuItem>
              </>
            ) : (
              <>
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => setShowDeleteDialog(true)}
                >
                  Delete Chat
                </DropdownMenuItem>
                {isBlockedByMe ? (
                  <DropdownMenuItem
                    className="text-primary focus:text-primary focus:bg-primary/10 cursor-pointer"
                    onClick={() => setShowUnblockDialog(true)}
                  >
                    Unblock User
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                    onClick={() => setShowBlockDialog(true)}
                  >
                    Block User
                  </DropdownMenuItem>
                )}
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 shrink min-h-0 min-w-0">
        <div className="px-4 py-4 sm:px-6 min-w-0">
        {isLoading ? (
          <div className="text-center text-muted-foreground pt-10 text-sm">Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="text-center text-muted-foreground pt-10 px-4">
            {!activeConversationId ? (
              <div className="space-y-2">
                <p className="font-medium text-sm text-foreground">You're connected with {conversation.otherParticipant?.name}!</p>
                <p className="text-xs">Send a message to start the conversation</p>
              </div>
            ) : (
              <p className="text-sm">No messages yet. Start the conversation!</p>
            )}
          </div>
        ) : (
          <div className="space-y-3 min-w-0">
            <div ref={topSentinelRef} />
            {isFetchingNextPage && (
              <div className="flex justify-center py-2">
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              </div>
            )}
            {messages.map((message: any, index: number) => {
              const senderId = message.sender?._id || message.sender || message.senderId;
              const isOwn = message.isOptimistic || senderId === user?.id;

              // Check for stacking (previous message)
              const prevMessage = messages[index - 1];
              const prevSenderId = prevMessage?.sender?._id || prevMessage?.sender || prevMessage?.senderId;

              const isStacked = prevMessage &&
                prevSenderId === senderId &&
                differenceInMinutes(new Date(message.createdAt), new Date(prevMessage.createdAt)) < 3;

              // Check if last in stack (next message)
              const nextMessage = messages[index + 1];
              const nextSenderId = nextMessage?.sender?._id || nextMessage?.sender || nextMessage?.senderId;

              const isLastInStack = !nextMessage ||
                nextSenderId !== senderId ||
                differenceInMinutes(new Date(nextMessage.createdAt), new Date(message.createdAt)) >= 3;

              const showUnseenDivider = message._id === firstUnreadMessageId;
              const msgDate = new Date(message.createdAt);
              const showDayDivider = !prevMessage || !isSameDay(msgDate, new Date(prevMessage.createdAt));
              const dayLabel = isToday(msgDate) ? "Today" : isYesterday(msgDate) ? "Yesterday" : format(msgDate, "EEE, MMM d");

              return (
                <div
                  key={message._id}
                  data-message-id={message._id}
                  className={message._id === highlightedMessageId ? "rounded-xl bg-secondary transition-all" : "transition-all"}
                >
                  {showDayDivider && (
                    <div className="flex justify-center my-4">
                      <span className="dash-label">{dayLabel}</span>
                    </div>
                  )}
                  {showUnseenDivider && (
                    <div className="flex items-center gap-3 my-5">
                      <div className="h-px bg-border flex-1" />
                      <span className="dash-label">
                        {initialUnreadCount} unread {initialUnreadCount === 1 ? "message" : "messages"}
                      </span>
                      <div className="h-px bg-border flex-1" />
                    </div>
                  )}
                  <MessageBubble
                    message={message}
                    isOwn={isOwn}
                    onDelete={handleDeleteMessage}
                    isStacked={isStacked}
                    isLastInStack={isLastInStack}
                  />
                </div>
              );
            })}
            <div ref={scrollRef} />
          </div>
        )}
        </div>
      </ScrollArea>

      {/* Typing Indicator */}
      {activeConversationId && !isBlocked && !isCommunity && <TypingIndicator conversationId={activeConversationId} />}

      {/* Input or Blocked/Pending Message */}
      {isCommunity ? (
        <div className="shrink-0">
          <MessageInput
            onSendMessage={handleSendMessage}
            disabled={sendMessage.isPending}
            conversationId={activeConversationId || 'temp'}
            receiverId={conversation._id}
            onInputFocus={handleInputFocus}
          />
        </div>
      ) : isBlocked ? (
        <div className="p-4 bg-card border-t border-[var(--g-hair)] text-center shrink-0">
          {isBlockedByMe ? (
            <div className="text-muted-foreground text-sm">
              You have blocked this user. <span className="text-primary cursor-pointer hover:underline" onClick={() => setShowUnblockDialog(true)}>Unblock</span> to send messages.
            </div>
          ) : (
            <div className="text-muted-foreground text-sm">
              You cannot send messages to this user.
            </div>
          )}
        </div>
      ) : conversation.connectionStatus !== 'accepted' && conversation.connectionStatus !== 'pending' ? (
        <div className="p-4 bg-card border-t border-[var(--g-hair)] text-center shrink-0">
          <div className="text-muted-foreground text-sm">
            You are not connected with this user.
          </div>
        </div>
      ) : conversation.connectionStatus === 'pending' && conversation.connectionRequester && (typeof conversation.connectionRequester === 'string' ? conversation.connectionRequester : conversation.connectionRequester._id) !== user?.id ? (
        <div className="p-4 bg-card border-t border-[var(--g-hair)] shrink-0">
          <div className="flex flex-col items-center gap-3">
            <p className="text-sm text-muted-foreground">
              {conversation.otherParticipant?.name} sent you a connection request.
            </p>
            <div className="flex gap-3 w-full max-w-sm">
              <Button
                className="btn-gl flex-1"
                onClick={() => handleConnectionResponse("reject")}
                disabled={isRespondingToRequest}
              >
                Ignore
              </Button>
              <Button
                className="btn-ink flex-1"
                onClick={() => handleConnectionResponse("accept")}
                disabled={isRespondingToRequest}
              >
                Accept
              </Button>
            </div>
          </div>
        </div>
      ) : conversation.connectionStatus === 'pending' && conversation.connectionRequester && (typeof conversation.connectionRequester === 'string' ? conversation.connectionRequester : conversation.connectionRequester._id) === user?.id ? (
        <div className="p-4 bg-card border-t border-[var(--g-hair)] text-center shrink-0">
          <div className="text-muted-foreground text-sm">
            Connection request sent. You can send messages once accepted.
          </div>
        </div>
      ) : (
        <div className="shrink-0">
          <MessageInput
            onSendMessage={handleSendMessage}
            disabled={sendMessage.isPending || createConversation.isPending}
            conversationId={activeConversationId || 'temp'}
            receiverId={conversation.otherParticipant._id}
            onInputFocus={handleInputFocus}
          />
        </div>
      )}

      <AlertDialog open={!!messageToDelete} onOpenChange={(open) => !open && setMessageToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unsend Message?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the message for everyone in the chat. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">Unsend</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showBlockDialog} onOpenChange={setShowBlockDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Block User?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to block {conversation.otherParticipant?.name}? You will no longer receive messages from them.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleBlockUser} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">Block</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Chat?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove the chat from your list. It will reappear if a new message is sent.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteChat} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={showUnblockDialog} onOpenChange={setShowUnblockDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unblock User?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to unblock {conversation.otherParticipant?.name}? You will be able to send messages again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleUnblockUser} className="bg-primary hover:bg-primary-hover text-primary-foreground">Unblock</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
