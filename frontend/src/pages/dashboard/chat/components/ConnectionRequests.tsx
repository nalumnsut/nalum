import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import UserAvatar from "@/components/UserAvatar";
import { UserCheck, UserX } from "lucide-react";
import { Glyph } from "@/components/dashboard/Glyph";
import { useNavigate } from "react-router-dom";
import { useChatContext } from "@/context/ChatContext";
import { useConnections } from "@/hooks/useConnections";

/**
 * ConnectionRequests Component
 *
 * Displays a list of incoming connection requests for the current user.
 * Allows users to accept or reject requests, updating the connection status.
 */
export const ConnectionRequests = () => {
  const { pendingRequests, isLoadingConnections } = useChatContext();
  const { respondToRequest } = useConnections();
  const navigate = useNavigate();

  const handleAccept = (connectionId: string) => {
    respondToRequest.mutate({ connectionId, accept: true });
  };

  const handleReject = (connectionId: string) => {
    respondToRequest.mutate({ connectionId, accept: false });
  };

  return (
    <div className="px-4 pt-5 pb-4 h-full flex flex-col bg-transparent">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="dash-h2 flex items-center gap-2">
          Connection requests
        </h3>
        {pendingRequests.length > 0 && (
          <span className="h-5 min-w-[20px] px-1.5 rounded-full inline-flex items-center justify-center text-[11px] font-bold bg-vermilion text-white">
            {pendingRequests.length}
          </span>
        )}
      </div>

      <ScrollArea className="flex-1 -mx-2 px-2">
        {isLoadingConnections ? (
          <div className="text-center text-muted-foreground py-8">Loading...</div>
        ) : pendingRequests.length === 0 ? (
          <div className="text-center text-muted-foreground py-12 flex flex-col items-center gap-2">
            <Glyph name="messages" size={40} />
            <p className="text-[13.5px]">No pending requests</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {pendingRequests.map((request: any) => (
              <div
                key={request._id}
                onClick={() =>
                  navigate(`/dashboard/alumni/${request.requester?._id}`)
                }
                className="dash-card dash-card-hover flex items-center gap-3 p-3.5 cursor-pointer"
              >
                <UserAvatar
                  name={request.requester?.name || "Unknown User"}
                  src={request.requester?.profile_picture || request.requester?.profilePicture}
                  size="md"
                  className="shrink-0 !h-11 !w-11 !text-[13px]"
                />

                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[14px] truncate text-foreground">
                    {request.requester?.name || "Unknown User"}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {request.requester?.email}
                  </p>
                  {request.requestMessage && (
                    <p className="break-words text-xs text-muted-foreground italic mt-1 line-clamp-2 bg-secondary px-2.5 py-1.5 rounded-xl">
                      "{request.requestMessage}"
                    </p>
                  )}
                </div>

                <div className="flex gap-1 flex-col sm:flex-row">
                  <Button
                    size="sm"
                    className="btn-ink"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAccept(request._id);
                    }}
                    disabled={respondToRequest.isPending}
                  >
                    <UserCheck className="h-4 w-4 mr-1" />
                    Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="btn-gl btn-icon"
                    aria-label="Decline"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReject(request._id);
                    }}
                    disabled={respondToRequest.isPending}
                  >
                    <UserX className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
};
