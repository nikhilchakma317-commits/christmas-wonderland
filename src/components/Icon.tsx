import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Copy,
  Disc,
  DoorOpen,
  Download,
  Gift,
  Heart,
  Home,
  Hourglass,
  Images,
  Lock,
  Mail,
  MailCheck,
  MailOpen,
  MoonStar,
  Music,
  Pause,
  Play,
  Radio,
  RefreshCw,
  RotateCcw,
  Send,
  Share2,
  SkipBack,
  SkipForward,
  Smile,
  Snowflake,
  Sparkles,
  Star,
  SwitchCamera,
  Timer,
  Trees,
  Trophy,
  Upload,
  Video,
  Volume2,
  VolumeX,
  Wind,
  X,
  Gamepad2,
  PartyPopper,
} from 'lucide-react';

export type IconName =
  | 'star'
  | 'auto_awesome'
  | 'explore'
  | 'ac_unit'
  | 'hourglass_top'
  | 'park'
  | 'cottage'
  | 'photo_camera'
  | 'snowing'
  | 'redeem'
  | 'mail'
  | 'photo_library'
  | 'sports_esports'
  | 'radio'
  | 'nights_stay'
  | 'arrow_forward'
  | 'arrow_back'
  | 'volume_up'
  | 'volume_off'
  | 'skip_previous'
  | 'skip_next'
  | 'play_arrow'
  | 'pause'
  | 'close'
  | 'favorite'
  | 'featured_seasonal_and_gifts'
  | 'spark'
  | 'door_front'
  | 'lock'
  | 'refresh'
  | 'check_circle'
  | 'content_copy'
  | 'share'
  | 'videocam'
  | 'cameraswitch'
  | 'upload'
  | 'shutter_speed'
  | 'music_note'
  | 'cyclone'
  | 'send'
  | 'mark_email_read'
  | 'drafts'
  | 'add_a_photo'
  | 'bookmark_add'
  | 'restart_alt'
  | 'keyboard_arrow_up'
  | 'keyboard_arrow_down'
  | 'keyboard_arrow_left'
  | 'keyboard_arrow_right'
  | 'face'
  | 'emoji_events'
  | 'mark_email_unread'
  | 'celebration'
  | 'download';

interface IconProps {
  name: IconName;
  className?: string;
  filled?: boolean;
}

const ICON_MAP: Record<IconName, React.ComponentType<{ className?: string; fill?: string; strokeWidth?: number }>> = {
  star: Star,
  auto_awesome: Sparkles,
  explore: Compass,
  ac_unit: Snowflake,
  hourglass_top: Hourglass,
  park: Trees,
  cottage: Home,
  photo_camera: Camera,
  snowing: Snowflake,
  redeem: Gift,
  mail: Mail,
  photo_library: Images,
  sports_esports: Gamepad2,
  radio: Radio,
  nights_stay: MoonStar,
  arrow_forward: ArrowRight,
  arrow_back: ArrowLeft,
  volume_up: Volume2,
  volume_off: VolumeX,
  skip_previous: SkipBack,
  skip_next: SkipForward,
  play_arrow: Play,
  pause: Pause,
  close: X,
  favorite: Heart,
  featured_seasonal_and_gifts: Gift,
  spark: Sparkles,
  door_front: DoorOpen,
  lock: Lock,
  refresh: RefreshCw,
  check_circle: CheckCircle2,
  content_copy: Copy,
  share: Share2,
  videocam: Video,
  cameraswitch: SwitchCamera,
  upload: Upload,
  shutter_speed: Timer,
  music_note: Music,
  cyclone: Wind,
  send: Send,
  mark_email_read: MailCheck,
  drafts: MailOpen,
  add_a_photo: Camera,
  bookmark_add: BookmarkPlus,
  restart_alt: RotateCcw,
  keyboard_arrow_up: ChevronUp,
  keyboard_arrow_down: ChevronDown,
  keyboard_arrow_left: ChevronLeft,
  keyboard_arrow_right: ChevronRight,
  face: Smile,
  emoji_events: Trophy,
  mark_email_unread: Mail,
  celebration: PartyPopper,
  download: Download,
};

export const Icon: React.FC<IconProps> = ({ name, className = 'w-5 h-5', filled = false }) => {
  const LucideIcon = ICON_MAP[name] || Disc;
  return (
    <LucideIcon
      className={`inline-block shrink-0 ${className}`}
      fill={filled ? 'currentColor' : 'none'}
      aria-hidden="true"
    />
  );
};
