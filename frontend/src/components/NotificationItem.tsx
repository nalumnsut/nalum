import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';
import UserAvatar from './UserAvatar';
import { formatDistanceToNowStrict } from 'date-fns';
import { X, UserPlus, MessageCircle, Calendar, MessageSquare, ThumbsUp, Bell } from 'lucide-react';
import Glyph from './dashboard/Glyph';
import { cn } from '@/lib/utils';

interface NotificationItemProps {
  notification: {
    id: string;
    type: string;
    title: string;
    message: string;
    sender?: {
      _id: string;
      name: string;
      profilePicture?: string;
    };
    actionUrl?: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    read: boolean;
    createdAt: string;
    metadata?: Record<string, any>;
  };
  onClose: () => void;
}

const badgeIcon = (type: string) => {
  const t = type.toLowerCase();
  if (t.includes('connection')) return UserPlus;
  if (t.includes('message')) return MessageCircle;
  if (t.includes('event')) return Calendar;
  if (t.includes('like') || t.includes('upvote') || t.includes('reaction')) return ThumbsUp;
  if (t.includes('post') || t.includes('comment') || t.includes('reply')) return MessageSquare;
  return Bell;
};

/** "2h", "3d", "just now" */
const shortAgo = (iso: string) => {
  const s = formatDistanceToNowStrict(new Date(iso));
  const [n, unit] = s.split(' ');
  if (unit.startsWith('second')) return 'now';
  const map: Record<string, string> = { minute: 'm', hour: 'h', day: 'd', month: 'mo', year: 'y' };
  const key = unit.replace(/s$/, '');
  return `${n}${map[key] ?? key}`;
};

export const NotificationItem = ({ notification, onClose }: NotificationItemProps) => {
  const navigate = useNavigate();
  const { markAsRead, deleteNotification } = useNotifications();
  const Icon = badgeIcon(notification.type);
  const isConnection = notification.type.toLowerCase().includes('connection');

  const handleClick = async () => {
    if (!notification.read) {
      await markAsRead(notification.id);
    }

    const conversationId = notification.metadata?.conversationId;
    const messageId = notification.metadata?.messageId;
    const isChatNotification = ['new_message', 'connection_request', 'connection_accepted'].includes(notification.type);
    const destination = isChatNotification && conversationId
      ? `/dashboard/chat/${conversationId}${messageId ? `?messageId=${messageId}` : ''}`
      : notification.actionUrl;

    if (destination) {
      navigate(destination);
      onClose();
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    // For message notifications, delete all from the same sender
    const deleteAllFromSender = notification.type === 'new_message';
    await deleteNotification(notification.id, deleteAllFromSender);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') handleClick(); }}
      className="group relative flex cursor-pointer gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-[var(--g-soft)]"
      onClick={handleClick}
    >
      {/* Avatar + type badge */}
      <div className="relative h-10 w-10 shrink-0">
        {notification.sender ? (
          <UserAvatar
            name={notification.sender.name}
            src={notification.sender.profilePicture}
            className="!h-10 !w-10 !text-[13px]"
          />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--g-tonal)]">
            <Glyph name="bell" active={!notification.read} size={20} />
          </div>
        )}
        <span
          className={cn(
            'absolute -bottom-0.5 -right-0.5 flex h-[18px] w-[18px] items-center justify-center rounded-full ring-2 ring-card',
            isConnection ? 'bg-vermilion text-white' : 'bg-foreground text-background'
          )}
        >
          <Icon className="h-[10px] w-[10px]" strokeWidth={2.5} />
        </span>
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            'line-clamp-1 break-words text-[13.5px] font-bold',
            notification.read ? 'text-[var(--g-text2)]' : 'text-foreground'
          )}
        >
          {notification.title}
        </p>
        <p
          className={cn(
            'line-clamp-2 break-words text-[13.5px] leading-[19px]',
            notification.read ? 'text-[var(--g-text2)]' : 'font-medium text-foreground'
          )}
        >
          {notification.message}
        </p>
        <p className="mt-0.5 text-[12px] text-muted-foreground">{shortAgo(notification.createdAt)}</p>
      </div>

      {/* Unread dot / dismiss */}
      <div className="flex w-5 shrink-0 flex-col items-end gap-1.5 pt-1">
        {!notification.read && <span className="h-2 w-2 rounded-full bg-vermilion" aria-label="Unread" />}
        <button
          type="button"
          onClick={handleDelete}
          aria-label="Dismiss notification"
          className="flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground opacity-0 transition-opacity hover:bg-[var(--g-tonal-hover)] group-hover:opacity-100"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
};
