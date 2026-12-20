import { Link, useNavigate } from "react-router-dom";
import { getPlatform, isStandalone } from "@/lib/pwa";
import { ArrowLeft, Bell, CheckCheck, Inbox, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { NotificationItem } from "@/components/NotificationItem";
import { useNotifications } from "@/context/NotificationContext";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { toast } from "sonner";
import { useEffect, useState } from "react";

const MobileNotifications = () => {
  const {
    notifications,
    loading,
    unreadCount,
    markAllAsRead,
    fetchNotifications
  } = useNotifications();

  // The context only loads once the socket connects; refresh on open so the
  // page isn't empty on a slow or dropped connection (the popover does too).
  useEffect(() => {
    fetchNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { isSupported, permission, subscribe } = usePushNotifications();
  const [showPushPrompt, setShowPushPrompt] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    // Debug logging
    console.log('Push Notifications Status:', {
      supported: isSupported(),
      permission: permission,
      shouldShowPrompt: isSupported() && permission === 'default'
    });

    // Show push notification prompt if supported but not enabled
    if (isSupported() && permission === 'default') {
      setShowPushPrompt(true);
    } else {
      setShowPushPrompt(false);
    }
  }, [permission, isSupported]);

  // Separate effect to handle auto-subscription (runs only once when permission granted)
  useEffect(() => {
    let hasRun = false;

    // CRITICAL: If permission is granted but subscription might not be complete,
    // trigger subscription automatically (but only once)
    if (isSupported() && permission === 'granted' && !hasRun) {
      hasRun = true;
      console.log('🔄 Permission granted detected, ensuring subscription is active...');
      // Call subscribe to ensure the subscription is registered
      // (it will skip if already subscribed)
      subscribe().then(success => {
        if (success) {
          console.log('✅ Subscription confirmed/created');
        } else {
          console.log('⚠️ Subscription check failed');
          // Check if it's a localhost issue
          if (window.location.hostname === 'localhost') {
            toast.error('Push notifications may not work on localhost. Try Firefox or use HTTPS domain.');
          }
        }
      }).catch(err => {
        console.error('❌ Subscription error:', err);
        if (window.location.hostname === 'localhost') {
          toast.error('Chrome blocks push on localhost. Try Firefox or deploy to HTTPS domain.');
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permission]);

  const handleEnablePush = async () => {
    console.log('Attempting to enable push notifications...');
    const success = await subscribe();
    if (success) {
      toast.success('Push notifications enabled!');
      setShowPushPrompt(false);
    } else {
      toast.error('Failed to enable push notifications. Check browser console for details.');
    }
  };

  const unread = notifications.filter(n => !n.read);
  const shown = filter === 'unread' ? unread : notifications;

  return (
    <div className="text-foreground">
      <div className="flex items-center justify-between gap-3">
        <h1 className="dash-h1">Notifications</h1>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className="text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:underline">
            Mark all as read
          </button>
        )}
      </div>
      <div className="mt-3">
        <NotificationFilter value={filter} onChange={setFilter} unreadCount={unreadCount} />
      </div>

      {/* Content - Below header */}
      <div className="flex-1 overflow-hidden mt-16">
        {/* Push Notification Status Banner (for debugging) */}
        {!isSupported() && (
          <div className="mx-4 mt-4 p-4 bg-warning-subtle border border-warning/30 rounded-lg">
            <div className="flex items-start gap-3">
              <Bell className="h-5 w-5 text-warning mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                {getPlatform() === "ios" && !isStandalone() ? (
                  <>
                    <h3 className="text-sm font-medium text-foreground mb-1">
                      Install the app for notifications
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      On iPhone, notifications work in the installed NALUM app.{" "}
                      <Link to="/install" className="font-medium text-primary underline">
                        Install it
                      </Link>
                      , open it from your Home Screen, then turn notifications on.
                    </p>
                  </>
                ) : (
                  <>
                    <h3 className="text-sm font-medium text-foreground mb-1">
                      Push Notifications Not Supported
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Your browser doesn't support push notifications. Try using Chrome, Firefox, or Edge on desktop/Android.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {permission === 'denied' && (
          <div className="mx-4 mt-4 p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
            <div className="flex items-start gap-3">
              <Bell className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-foreground mb-1">
                  Push Notifications Blocked
                </h3>
                <p className="text-xs text-muted-foreground mb-2">
                  You've blocked push notifications for this site. To enable them:
                </p>
                <ol className="text-xs text-muted-foreground list-decimal list-inside space-y-1">
                  <li>Click the lock icon in your browser's address bar</li>
                  <li>Find "Notifications" in the permissions</li>
                  <li>Change it to "Allow"</li>
                  <li>Refresh this page</li>
                </ol>
              </div>
            </div>
          </div>
        )}

        {permission === 'granted' && (
          <div className="mx-4 mt-4 p-4 bg-success-subtle border border-success/30 rounded-lg">
            <div className="flex items-start gap-3">
              <CheckCheck className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-foreground mb-1">
                  Push Notifications Enabled
                </h3>
                <p className="text-xs text-muted-foreground">
                  You'll receive push notifications even when the app is closed.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="-mx-2 mt-1">
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : shown.length === 0 ? (
          <NotificationEmpty unreadOnly={filter === 'unread'} />
        ) : (
          <NotificationGroups items={shown} onClose={() => {}} />
        )}
      </div>
    </div>
  );
};

export default MobileNotifications;
