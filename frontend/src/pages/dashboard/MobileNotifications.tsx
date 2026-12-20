import { Bell, Loader2 } from "lucide-react";
import { NotificationFilter, NotificationGroups, NotificationEmpty } from "@/components/NotificationList";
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

      {!isSupported() && (
        <div className="mt-3 flex items-start gap-3 rounded-2xl bg-[var(--g-soft)] p-3">
          <Bell className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
          <p className="text-[12.5px] text-muted-foreground">Your browser doesn't support push notifications.</p>
        </div>
      )}
      {permission === 'denied' && (
        <div className="mt-3 flex items-start gap-3 rounded-2xl bg-[var(--g-soft)] p-3">
          <Bell className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <p className="text-[12.5px] text-muted-foreground">
            Push notifications are blocked. Allow notifications for this site in your browser settings, then refresh.
          </p>
        </div>
      )}
      {showPushPrompt && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-[var(--g-soft)] p-3">
          <p className="text-[12.5px] text-foreground">Get push alerts even when the app is closed.</p>
          <div className="flex gap-2">
            <button onClick={handleEnablePush} className="btn-ink h-8 px-3 text-[12.5px]">Enable</button>
            <button onClick={() => setShowPushPrompt(false)} className="btn-gl h-8 px-3 text-[12.5px]">Later</button>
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
