import { PresetConfig } from '../types';

export const NOTIFICATION_PRESETS: PresetConfig[] = [
  {
    id: 'drink_water',
    name: 'Uống nước',
    emoji: '💧',
    title: 'Đã đến lúc uống nước!',
    message: 'Hãy uống một cốc nước ấm 250ml để giữ cơ thể tỉnh táo và thanh lọc nhé.',
    type: 'info',
    icon: 'CupSoda',
    sound: 'chime',
    triggerDelaySeconds: 10
  },
  {
    id: 'pomodoro_break',
    name: 'Pomodoro: Nghỉ ngơi',
    emoji: '⏱️',
    title: 'Hết giờ làm việc! Đến giờ nghỉ ngơi',
    message: 'Bạn đã hoàn thành xuất sắc 25 phút tập trung. Hãy đứng dậy vươn vai và nghỉ ngơi 5 phút nhé.',
    type: 'success',
    icon: 'Coffee',
    sound: 'bell',
    triggerDelaySeconds: 5
  },
  {
    id: 'security_alert',
    name: 'Cảnh báo Bảo mật',
    emoji: '🚨',
    title: 'Cảnh báo: Phát hiện đăng nhập lạ',
    message: 'Có thiết bị mới vừa cố gắng truy cập tài khoản của bạn từ địa chỉ IP: 192.168.1.105.',
    type: 'error',
    icon: 'ShieldAlert',
    sound: 'echo',
    triggerDelaySeconds: 3
  },
  {
    id: 'eye_exercise',
    name: 'Thư giãn mắt (20-20-20)',
    emoji: '👁️',
    title: 'Quy tắc 20-20-20',
    message: 'Đã làm việc 20 phút. Hãy nhìn vào một vật cách xa 20 feet (6m) trong ít nhất 20 giây để giảm mỏi mắt.',
    type: 'warning',
    icon: 'Tv',
    sound: 'beep',
    triggerDelaySeconds: 15
  },
  {
    id: 'sweet_words',
    name: 'Lời chúc ngọt ngào',
    emoji: '💖',
    title: 'Một lời động lực từ trái tim',
    message: 'Hôm nay bạn đang làm rất tốt rồi! Hãy tiếp tục tự tin và tự hào về bản thân mình nhé.',
    type: 'custom',
    icon: 'Heart',
    sound: 'ding',
    triggerDelaySeconds: 5
  },
  {
    id: 'milktea_ordered',
    name: 'Trà Sữa Delivery',
    emoji: '🧋',
    title: 'Shipper đã giao hàng!',
    message: 'Trà sữa trân châu hoàng kim béo ngậy của bạn đã được giao đến sảnh lễ tân tầng 1.',
    type: 'success',
    icon: 'Gift',
    sound: 'chime',
    triggerDelaySeconds: 8
  }
];

export const AVAILABLE_ICONS = [
  { name: 'Bell', label: 'Chuông' },
  { name: 'CupSoda', label: 'Ly nước' },
  { name: 'Coffee', label: 'Cà phê' },
  { name: 'ShieldAlert', label: 'Bảo mật/Cảnh báo' },
  { name: 'Heart', label: 'Trái tim / Tình cảm' },
  { name: 'Tv', label: 'Màn hình / Mắt' },
  { name: 'CheckCircle', label: 'Hoàn thành' },
  { name: 'MessageSquare', label: 'Tin nhắn' },
  { name: 'Gift', label: 'Quà tặng' },
  { name: 'Zap', label: 'Sấm sét / Tốc độ' },
  { name: 'Clock', label: 'Đồng hồ' },
  { name: 'Laptop', label: 'Máy tính/Làm việc' }
];

export const AVAILABLE_SOUNDS = [
  { id: 'none', label: '🔇 Không âm thanh' },
  { id: 'ding', label: '🔔 Tiếng chuông nhẹ (Ding)' },
  { id: 'bell', label: '🏛️ Chuông giáo đường vang (Bell)' },
  { id: 'beep', label: '📟 Tiếng bíp kỹ thuật số (Beep)' },
  { id: 'chime', label: '✨ Chuông ngân pha lê (Chime)' },
  { id: 'echo', label: '🛰️ Phản hồi không gian (Echo)' }
];
