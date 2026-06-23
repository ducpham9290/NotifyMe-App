export type NotificationType = 'success' | 'info' | 'warning' | 'error' | 'custom';

export type SoundType = 'none' | 'ding' | 'bell' | 'echo' | 'beep' | 'chime';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  icon: string; // lucide icon name
  sound: SoundType;
  timestamp: number;
  read: boolean;
  actionUrl?: string;
}

export interface ActiveTimer {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  icon: string;
  sound: SoundType;
  mode: 'countdown' | 'schedule' | 'interval';
  targetTime: number; // millisecond timestamp
  durationTotal: number; // total duration in milliseconds
  intervalSeconds?: number; // for repeat mode
  actionUrl?: string;
  createdAt: number;
}

export interface PresetConfig {
  id: string;
  name: string;
  emoji: string;
  title: string;
  message: string;
  type: NotificationType;
  icon: string;
  sound: SoundType;
  triggerDelaySeconds?: number;
  intervalSeconds?: number;
}
