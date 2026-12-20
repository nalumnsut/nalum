import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BASE_URL } from '@/lib/constants';

interface UserAvatarProps {
  src?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-16 h-16 text-xl',
  xl: 'w-24 h-24 text-3xl',
};

const UserAvatar = ({ src, name, size = 'md', className = '' }: UserAvatarProps) => {
  // Get initials from name
  const getInitials = (fullName: string) => {
    return fullName
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Generate consistent color based on name
  const getColorFromName = (fullName: string) => {
    // Soft pastel gradients with ink initials (from the approved mock).
    const colors = [
      'bg-[linear-gradient(160deg,#FFE6D6,#FFC8A6)]',
      'bg-[linear-gradient(160deg,#ECE8FF,#CFC6FF)]',
      'bg-[linear-gradient(160deg,#DFF0FB,#BADDF2)]',
      'bg-[linear-gradient(160deg,#E0F5E7,#B9E6C9)]',
      'bg-[linear-gradient(160deg,#FFF2CC,#FFDE8A)]',
    ];
    
    // Simple hash function to get consistent color
    const hash = fullName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  const initials = getInitials(name);
  const gradient = getColorFromName(name);
  const imageUrl = src ? `${BASE_URL}${src}` : undefined;

  return (
    <Avatar className={`${sizeClasses[size]} ${className}`}>
      <AvatarImage src={imageUrl} alt={name} crossOrigin="anonymous" />
      <AvatarFallback className={`${gradient} av-sheen text-[#141414] font-bold`}>
        {initials}
      </AvatarFallback>
    </Avatar>
  );
};

export default UserAvatar;
