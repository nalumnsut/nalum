import { useMemo, useState } from 'react';
import { isToday, isYesterday, differenceInCalendarDays } from 'date-fns';
import { useNotifications } from '../context/NotificationContext';
import Glyph from './dashboard/Glyph';
import { ScrollArea } from './ui/scroll-area';
import { NotificationItem } from './NotificationItem';
import { Loader2 } from 'lucide-react';

type AnyNotification = ReturnType<typeof useNotifications>['notifications'][number];

const GROUPS = ['Today', 'Yesterday', 'This week', 'Earlier'] as const;

export const groupByRecency = (items: AnyNotification[]) => {
  const buckets: Record<string, AnyNotification[]> = {};
  for (const n of items) {
    const d = new Date(n.createdAt);
    const key = isToday(d)
      ? 'Today'
      : isYesterday(d)
        ? 'Yesterday'
        : differenceInCalendarDays(new Date(), d) < 7
          ? 'This week'
          : 'Earlier';
    (buckets[key] ||= []).push(n);
  }
  return GROUPS.filter((g) => buckets[g]?.length).map((g) => ({ label: g, items: buckets[g] }));
};

export const NotificationFilter = ({
  value,
  onChange,
  unreadCount,
}: {
  value: 'all' | 'unread';
  onChange: (v: 'all' | 'unread') => void;
  unreadCount: number;
}) => (
  <div className="segmented" role="tablist">
    <button type="button" role="tab" aria-selected={value === 'all'} onClick={() => onChange('all')}>
      All
    </button>
    <button type="button" role="tab" aria-selected={value === 'unread'} onClick={() => onChange('unread')}>
      Unread{unreadCount > 0 ? ` ${unreadCount}` : ''}
    </button>
  </div>
);

export const NotificationEmpty = ({ unreadOnly }: { unreadOnly?: boolean }) => (
  <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
    <Glyph name="bell" size={36} />
    <p className="mt-3 text-[15px] font-extrabold text-foreground">You're all caught up</p>
    <p className="mt-1 text-[13px] text-muted-foreground">
      {unreadOnly ? 'Nothing unread right now.' : 'New activity will show up here.'}
    </p>
  </div>
);

/** Grouped list of notification rows. */
export const NotificationGroups = ({
  items,
  onClose,
}: {
  items: AnyNotification[];
  onClose: () => void;
}) => {
  const groups = useMemo(() => groupByRecency(items), [items]);
  return (
    <div className="px-2 pb-2">
      {groups.map((g) => (
        <section key={g.label} className="pt-3">
          <h4 className="dash-label px-3 pb-1">{g.label}</h4>
          {g.items.map((n) => (
            <NotificationItem key={n.id} notification={n} onClose={onClose} />
          ))}
        </section>
      ))}
    </div>
  );
};

interface NotificationListProps {
  onClose: () => void;
}

export const NotificationList = ({ onClose }: NotificationListProps) => {
  const { notifications, loading, unreadCount, markAllAsRead } = useNotifications();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const shown = filter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  return (
    <div className="flex h-[500px] flex-col">
      <div className="flex items-center justify-between px-4 pb-2 pt-4">
        <h3 className="text-[17px] font-extrabold tracking-[-0.02em]">Notifications</h3>
        {unreadCount > 0 && (
          <button onClick={markAllAsRead} className="text-[13px] font-semibold text-muted-foreground hover:text-foreground hover:underline">
            Mark all as read
          </button>
        )}
      </div>
      <div className="px-4 pb-1">
        <NotificationFilter value={filter} onChange={setFilter} unreadCount={unreadCount} />
      </div>
      <ScrollArea className="flex-1">
        {loading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : shown.length === 0 ? (
          <NotificationEmpty unreadOnly={filter === 'unread'} />
        ) : (
          <NotificationGroups items={shown} onClose={onClose} />
        )}
      </ScrollArea>
    </div>
  );
};
