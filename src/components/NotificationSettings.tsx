import React, { useState, useEffect } from 'react';
import { NOTIFICATION_PRESETS, AVAILABLE_ICONS, AVAILABLE_SOUNDS } from '../utils/presets';
import { NotificationType, SoundType, ActiveTimer } from '../types';
import { playNotificationSound } from '../utils/audio';
import LucideIcon from './LucideIcon';

interface NotificationSettingsProps {
  onAddTimer: (timer: Omit<ActiveTimer, 'id' | 'createdAt'>) => void;
  onInstantTrigger: (title: string, message: string, type: NotificationType, icon: string, sound: SoundType, actionUrl?: string) => void;
  notificationPermission: NotificationPermission;
  onRequestPermission: () => void;
}

export default function NotificationSettings({
  onAddTimer,
  onInstantTrigger,
  notificationPermission,
  onRequestPermission
}: NotificationSettingsProps) {
  // Presets & customized inputs
  const [title, setTitle] = useState('Lời nhắc của tôi 📌');
  const [message, setMessage] = useState('Đừng quên uống nước và nghỉ ngơi 5 phút bạn nhé!');
  const [type, setType] = useState<NotificationType>('info');
  const [selectedIcon, setSelectedIcon] = useState('Bell');
  const [selectedSound, setSelectedSound] = useState<SoundType>('chime');
  const [actionUrl, setActionUrl] = useState('');

  // Schedulers State
  const [triggerMode, setTriggerMode] = useState<'instant' | 'countdown' | 'schedule' | 'interval'>('instant');
  const [countdownSeconds, setCountdownSeconds] = useState(10);
  const [scheduleTime, setScheduleTime] = useState('');
  const [intervalSeconds, setIntervalSeconds] = useState(30);

  // Pre-fill fields from preset selection
  const handleSelectPreset = (preset: typeof NOTIFICATION_PRESETS[0]) => {
    setTitle(preset.title);
    setMessage(preset.message);
    setType(preset.type);
    setSelectedIcon(preset.icon);
    setSelectedSound(preset.sound);
    
    if (preset.triggerDelaySeconds) {
      setTriggerMode('countdown');
      setCountdownSeconds(preset.triggerDelaySeconds);
    } else {
      setTriggerMode('instant');
    }
  };

  // Sound Test helper
  const handlePlaySoundPreview = (e: React.MouseEvent, sound: SoundType) => {
    e.stopPropagation();
    playNotificationSound(sound);
  };

  // Primary action button handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !message.trim()) {
      alert('Vui lòng nhập đầy đủ tiêu đề và nội dung thông báo!');
      return;
    }

    if (triggerMode === 'instant') {
      onInstantTrigger(title, message, type, selectedIcon, selectedSound, actionUrl || undefined);
    } else {
      let targetTime = Date.now();
      let durationTotal = 0;
      let timerIntervalSeconds: number | undefined = undefined;

      if (triggerMode === 'countdown') {
        const seconds = Math.max(1, countdownSeconds);
        durationTotal = seconds * 1000;
        targetTime = Date.now() + durationTotal;
      } else if (triggerMode === 'schedule') {
        if (!scheduleTime) {
          alert('Vui lòng nhập thời gian cụ thể!');
          return;
        }
        
        const now = new Date();
        const [hours, minutes, secondsStr] = scheduleTime.split(':');
        const seconds = secondsStr ? parseInt(secondsStr, 10) : 0;
        
        const scheduledDate = new Date();
        scheduledDate.setHours(parseInt(hours, 10));
        scheduledDate.setMinutes(parseInt(minutes, 10));
        scheduledDate.setSeconds(seconds);
        scheduledDate.setMilliseconds(0);

        // If the scheduled time is in the past, schedule it for tomorrow
        if (scheduledDate.getTime() <= now.getTime()) {
          scheduledDate.setDate(scheduledDate.getDate() + 1);
        }

        targetTime = scheduledDate.getTime();
        durationTotal = targetTime - now.getTime();
      } else if (triggerMode === 'interval') {
        const seconds = Math.max(5, intervalSeconds);
        timerIntervalSeconds = seconds;
        durationTotal = seconds * 1000;
        targetTime = Date.now() + durationTotal;
      }

      onAddTimer({
        title,
        message,
        type,
        icon: selectedIcon,
        sound: selectedSound,
        mode: triggerMode,
        targetTime,
        durationTotal,
        intervalSeconds: timerIntervalSeconds,
        actionUrl: actionUrl || undefined
      });
    }
  };

  // Set default schedule time to current time plus 5 minutes
  useEffect(() => {
    const defaultTime = new Date(Date.now() + 5 * 60 * 1000);
    const h = String(defaultTime.getHours()).padStart(2, '0');
    const m = String(defaultTime.getMinutes()).padStart(2, '0');
    const s = String(defaultTime.getSeconds()).padStart(2, '0');
    setScheduleTime(`${h}:${m}:${s}`);
  }, []);

  return (
    <div id="settings-container" className="flex flex-col gap-6">
      
      {/* SECTION 1: PERMISSION CONTROL BANNERS */}
      <div id="permission-card" className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-lg border ${
              notificationPermission === 'granted' ? 'bg-emerald-50 border-emerald-200 text-emerald-650' :
              notificationPermission === 'denied' ? 'bg-rose-50 border-rose-200 text-rose-650' :
              'bg-amber-50 border-amber-200 text-amber-650'
            }`}>
              <LucideIcon name={notificationPermission === 'granted' ? 'CheckCircle' : 'BellRing'} size={22} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                Thông báo Hệ thống (OS Level)
                {notificationPermission === 'granted' && (
                  <span className="text-[10px] bg-emerald-50 text-emerald-700 font-bold px-2 py-0.5 rounded-full border border-emerald-250">Đã bật</span>
                )}
                {notificationPermission === 'denied' && (
                  <span className="text-[10px] bg-rose-50 text-rose-700 font-bold px-2 py-0.5 rounded-full border border-rose-250">Bị khóa</span>
                )}
                {notificationPermission === 'default' && (
                  <span className="text-[10px] bg-amber-50 text-amber-700 font-bold px-2 py-0.5 rounded-full border border-amber-250">Cần cấp quyền</span>
                )}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {notificationPermission === 'granted' 
                  ? 'Banners thông báo sẽ bật ngay trên màn hình máy tính của bạn.' 
                  : notificationPermission === 'denied'
                  ? 'Trình duyệt đang chặn thông báo. Vui lòng mở khóa quyền ở thanh địa chỉ.'
                  : 'Hãy cấp quyền để đẩy thông báo lên màn hình chính ngay cả khi ẩn tab.'}
              </p>
            </div>
          </div>
          
          {notificationPermission !== 'granted' && (
            <button
              id="req-permission-btn"
              onClick={onRequestPermission}
              className="w-full sm:w-auto px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
            >
              <LucideIcon name="Settings" size={14} />
              Cấp quyền ngay
            </button>
          )}
        </div>

        {/* Dynamic breakdown tip inside iframe */}
        <div className="mt-3.5 pt-3.5 border-t border-dashed border-slate-200 flex items-start gap-2 text-[11px] text-slate-500">
          <LucideIcon name="HelpCircle" size={14} className="text-slate-500 shrink-0 mt-0.5" />
          <span>
            <strong>Mẹo Iframe:</strong> Do bảo mật trình duyệt, nếu quyền không hiển thị hoặc bị khóa trong khung xem thử, hãy click nút <strong>Mở Tab Mới</strong> trên thanh tiêu đề để nhận trọn vẹn thông báo hệ thống!
          </span>
        </div>
      </div>

      {/* SECTION 2: INSTANT QUICK PRESETS */}
      <div id="presets-panel">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <LucideIcon name="Sparkles" size={12} className="text-slate-500" />
          Kịch bản tạo nhanh (Presets)
        </h3>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
          {NOTIFICATION_PRESETS.map((preset) => (
            <button
              key={preset.id}
              id={`preset-btn-${preset.id}`}
              onClick={() => handleSelectPreset(preset)}
              className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-left transition-all active:scale-[0.98] cursor-pointer group"
            >
              <span className="text-xl group-hover:scale-105 transition-transform">{preset.emoji}</span>
              <div className="min-w-0">
                <span className="block text-xs font-semibold text-slate-800 truncate">{preset.name}</span>
                <span className="block text-[10px] text-slate-450 mt-0.5 line-clamp-1">{preset.title}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 3: THE MAIN CONSTRUCTOR FORM */}
      <form id="custom-builder-form" onSubmit={handleSubmit} className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col gap-5">
        
        {/* Form Header */}
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <LucideIcon name="Settings" size={18} className="text-slate-500" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Thiết lập thông báo tùy chỉnh</h3>
            <p className="text-[11px] text-slate-500">Tự do chỉnh sửa tiêu đề, lời nhắn và thời gian kích hoạt</p>
          </div>
        </div>

        {/* Input Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
              Tiêu đề thông báo
              <span className="text-rose-550">*</span>
            </label>
            <input
              id="input-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nhập tiêu đề..."
              className="w-full px-3.1 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:border-slate-450 focus:bg-white focus:outline-none text-slate-800"
            />
          </div>

          {/* Action Link (Optional) */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
              Liên kết mở rộng (Action URL) - Không bắt buộc
            </label>
            <input
              id="input-url"
              type="url"
              value={actionUrl}
              onChange={(e) => setActionUrl(e.target.value)}
              placeholder="Ví dụ: https://google.com..."
              className="w-full px-3.2 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:border-slate-450 focus:bg-white focus:outline-none text-slate-800"
            />
          </div>

          {/* Message Body (Takes Full Width) */}
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
              Nội dung thông báo
              <span className="text-rose-550">*</span>
            </label>
            <textarea
              id="input-message"
              required
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Nhập ghi chú hoặc lời nhắn đẩy..."
              className="w-full px-3.2 py-2.5 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:border-slate-450 focus:bg-white focus:outline-none text-slate-800 resize-none animate-none"
            />
          </div>

        </div>

        {/* Design customization: Color level, icon, audio chime */}
        <div className="border-t border-slate-100 pt-4 flex flex-col gap-4">
          
          {/* Colors/Types level */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-2">
              Chủ đề & Tầm quan trọng
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {(['info', 'success', 'warning', 'error', 'custom'] as NotificationType[]).map((level) => {
                const colors: Record<string, string> = {
                  info: 'border-blue-500 bg-blue-50 text-blue-700 hover:bg-blue-100/70',
                  success: 'border-emerald-500 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/70',
                  warning: 'border-amber-505 bg-amber-50 text-amber-700 hover:bg-amber-100/70',
                  error: 'border-rose-500 bg-rose-50 text-rose-700 hover:bg-rose-100/70',
                  custom: 'border-slate-850 bg-slate-100 text-slate-900 hover:bg-slate-200',
                };
                
                const labels: Record<string, string> = {
                  info: 'Thông tin',
                  success: 'Thành công',
                  warning: 'Cảnh báo',
                  error: 'Sự cố',
                  custom: 'Cá nhân'
                };

                const isSelected = type === level;

                return (
                  <button
                    key={level}
                    id={`type-btn-${level}`}
                    type="button"
                    onClick={() => setType(level)}
                    className={`p-2 rounded-lg border text-[11px] font-semibold text-center transition-all cursor-pointer ${
                      isSelected 
                        ? `${colors[level]} ring-2 ring-slate-900/10 font-bold scale-[1.01]` 
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {labels[level]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Icons Grid selection */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-2">
              Biểu tượng hiển thị (Icon)
            </label>
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
              {AVAILABLE_ICONS.map((ico) => {
                const isSelected = selectedIcon === ico.name;
                return (
                  <button
                    key={ico.name}
                    id={`icon-btn-${ico.name}`}
                    type="button"
                    onClick={() => setSelectedIcon(ico.name)}
                    title={ico.label}
                    className={`p-2.5 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? 'border-slate-900 bg-slate-900 text-white scale-105 shadow-sm'
                        : 'border-slate-100 hover:bg-slate-50 hover:border-slate-200 text-slate-600'
                    }`}
                  >
                    <LucideIcon name={ico.name} size={16} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Soundtrack Selection with Sound Previewer */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-2">
              Âm thanh thông báo
            </label>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
              {AVAILABLE_SOUNDS.map((snd) => {
                const isSelected = selectedSound === snd.id;
                return (
                  <button
                    key={snd.id}
                    id={`sound-btn-${snd.id}`}
                    type="button"
                    onClick={() => setSelectedSound(snd.id as SoundType)}
                    className={`px-3 py-2 rounded-lg border flex items-center justify-between text-left text-[11px] font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{snd.label}</span>
                    {snd.id !== 'none' && (
                      <button
                        id={`preview-${snd.id}`}
                        type="button"
                        onClick={(e) => handlePlaySoundPreview(e, snd.id as SoundType)}
                        className={`p-1 rounded bg-slate-100 text-slate-600 hover:bg-slate-200 ml-1.5 shrink-0 transition-colors cursor-pointer ${
                          isSelected ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : ''
                        }`}
                        title="Nghe thử âm thanh"
                      >
                        <LucideIcon name="Volume2" size={11} />
                      </button>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Trigger Mode Settings */}
        <div className="border-t border-slate-100 pt-4 flex flex-col gap-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-2">
              Hình thức kích hoạt (Hẹn giờ)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'instant', name: 'Gửi tức thì ⚡' },
                { id: 'countdown', name: 'Đếm ngược ⏳' },
                { id: 'schedule', name: 'Giờ cụ thể 📅' },
                { id: 'interval', name: 'Lặp chu kỳ 🔄' }
              ].map((mode) => {
                const isSelected = triggerMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    id={`mode-btn-${mode.id}`}
                    type="button"
                    onClick={() => setTriggerMode(mode.id as any)}
                    className={`px-3 py-2 rounded-lg border text-[11px] font-semibold text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {mode.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Countdown configs */}
          {triggerMode === 'countdown' && (
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 animate-none">
              <div className="flex flex-col gap-1 w-full sm:w-auto">
                <span className="text-xs font-semibold text-slate-700">Khoảng thời gian chờ đếm ngược</span>
                <span className="text-[10px] text-slate-450">Trình duyệt sẽ đếm ngược và bắn thông báo khi hết giờ.</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  id="countdown-input-seconds"
                  type="number"
                  min="1"
                  max="3600"
                  value={countdownSeconds}
                  onChange={(e) => setCountdownSeconds(Math.max(1, parseInt(e.target.value, 10) || 0))}
                  className="w-20 px-2 py-1 bg-white border border-slate-200 rounded text-center text-xs font-bold text-slate-800"
                />
                <span className="text-xs text-slate-500">giây</span>
                
                {/* Plus shortcuts */}
                <div className="flex gap-1 ml-2">
                  {[5, 10, 30, 60].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setCountdownSeconds(t)}
                      className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-[10px] font-medium rounded transition-colors text-slate-700 cursor-pointer"
                    >
                      {t}s
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Specific Time Scheduler */}
          {triggerMode === 'schedule' && (
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 animate-none">
              <div className="flex flex-col gap-1 w-full sm:w-auto">
                <span className="text-xs font-semibold text-slate-700">Hẹn thời gian chuông reo (Giờ:Phút:Giây)</span>
                <span className="text-[10px] text-slate-450">Sự kiện sẽ được kích hoạt đúng chuẩn giây chỉ định.</span>
              </div>
              <div className="shrink-0 w-full sm:w-auto flex justify-end">
                <input
                  id="schedule-input-time"
                  type="text"
                  placeholder="14:30:00"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="px-3 py-1.5 w-36 bg-white border border-slate-200 rounded text-center text-xs font-bold tracking-widest text-slate-850"
                />
              </div>
            </div>
          )}

          {/* Periodic repeating alarms */}
          {triggerMode === 'interval' && (
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex flex-col gap-1 w-full sm:w-auto">
                <span className="text-xs font-semibold text-slate-700">Chu kỳ lặp lại (Nguyên tắc lặp lại)</span>
                <span className="text-[10px] text-slate-455">Cứ mỗi chu kỳ này trôi qua, thông báo sẽ tiếp tục đẩy.</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  id="interval-input-seconds"
                  type="number"
                  min="5"
                  max="3600"
                  value={intervalSeconds}
                  onChange={(e) => setIntervalSeconds(Math.max(5, parseInt(e.target.value, 10) || 0))}
                  className="w-20 px-2 py-1 bg-white border border-slate-200 rounded text-center text-xs font-bold text-slate-800"
                />
                <span className="text-xs text-slate-500">giây</span>

                <div className="flex gap-1 ml-2">
                  {[10, 15, 30, 60, 300].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setIntervalSeconds(t)}
                      className="px-1.5 py-0.5 bg-slate-200 hover:bg-slate-300 text-[10px] font-medium rounded transition-colors text-slate-700 cursor-pointer"
                    >
                      {t}s
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Trigger Button and verification alerts */}
        <div className="mt-2.5">
          <button
            id="trigger-confirm-btn"
            type="submit"
            className="w-full py-4 bg-slate-900 hover:bg-slate-800 active:scale-[0.99] transition-all text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider shadow-sm"
          >
            {triggerMode === 'instant' ? (
              <>
                <LucideIcon name="Zap" size={15} />
                <span>BẬT THÔNG BÁO TỨC THÌ ⚡</span>
              </>
            ) : (
              <>
                <LucideIcon name="Clock" size={15} />
                <span>THIẾT LẬP LỊCH HẸN GIỜ THÔNG BÁO ⏰</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
