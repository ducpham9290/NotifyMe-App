import React from 'react';
import { 
  Bell, 
  CupSoda, 
  Coffee, 
  ShieldAlert, 
  Heart, 
  Tv, 
  CheckCircle, 
  MessageSquare, 
  Gift, 
  Zap, 
  Clock, 
  Laptop,
  AlertTriangle,
  Info,
  Timer,
  Calendar,
  RefreshCw,
  Trash2,
  BellRing,
  Volume2,
  VolumeX,
  Plus,
  Play,
  Pause,
  ExternalLink,
  Settings,
  HelpCircle,
  Clock3,
  Sparkles,
  Search,
  X,
  Share2
} from 'lucide-react';

const iconMap: Record<string, React.ComponentType<any>> = {
  Bell,
  CupSoda,
  Coffee,
  ShieldAlert,
  Heart,
  Tv,
  CheckCircle,
  MessageSquare,
  Gift,
  Zap,
  Clock,
  Laptop,
  AlertTriangle,
  Info,
  Timer,
  Calendar,
  RefreshCw,
  Trash2,
  BellRing,
  Volume2,
  VolumeX,
  Plus,
  Play,
  Pause,
  ExternalLink,
  Settings,
  HelpCircle,
  Clock3,
  Sparkles,
  Search,
  X,
  Share2
};

interface LucideIconProps {
  name: string;
  className?: string;
  size?: number;
}

export default function LucideIcon({ name, className = '', size = 20 }: LucideIconProps) {
  const IconComponent = iconMap[name] || Bell;
  return <IconComponent className={className} size={size} />;
}
