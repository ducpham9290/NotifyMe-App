import { useState, useEffect } from 'react';
import { ActiveTimer, AppNotification, NotificationType, SoundType } from './types';
import { playNotificationSound } from './utils/audio';
import NotificationSettings from './components/NotificationSettings';
import ActiveTimers from './components/ActiveTimers';
import NotificationHistory from './components/NotificationHistory';
import ToastContainer from './components/ToastContainer';
import LucideIcon from './components/LucideIcon';

export default function App() {
  // 1. Notification Permission Status
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  // 2. State Management for Live Alerts and Timers
  const [toasts, setToasts] = useState<AppNotification[]>([]);
  
  const [activeTimers, setActiveTimers] = useState<ActiveTimer[]>(() => {
    const saved = localStorage.getItem('notify_me_active_timers');
    if (saved) {
      try {
        const parsed: ActiveTimer[] = JSON.parse(saved);
        // Filter out past non-interval timers upon start
        return parsed.filter(t => t.targetTime > Date.now() || t.mode === 'interval');
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [history, setHistory] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('notify_me_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  // 3. Digital Clock state
  const [currentTime, setCurrentTime] = useState(new Date());

  // Keep digital clock live (every second)
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // 4. Persistence Effect hooks
  useEffect(() => {
    localStorage.setItem('notify_me_active_timers', JSON.stringify(activeTimers));
  }, [activeTimers]);

  useEffect(() => {
    localStorage.setItem('notify_me_history', JSON.stringify(history));
  }, [history]);

  // Try to bind and check native permission
  const handleRequestPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const result = await Notification.requestPermission();
        setPermissionStatus(result);
      } catch (err) {
        console.error("Failed requesting browser alert permission", err);
      }
    } else {
      alert("Trình duyệt của bạn hiện chưa hỗ trợ HTML5 Notification API.");
    }
  };

  // 5. Trigger Core function
  const handleTriggerNotification = (
    title: string,
    message: string,
    type: NotificationType,
    icon: string,
    sound: SoundType,
    actionUrl?: string
  ) => {
    // A. Play Audio Synthesis Feedback
    playNotificationSound(sound);

    // B. Launch Web OS Native Notification if permitted
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const options: NotificationOptions = {
          body: message,
          tag: 'notify-me-alerts',
          requireInteraction: false
        };
        const osNotif = new Notification(title, options);
        
        if (actionUrl) {
          osNotif.onclick = (e) => {
            e.preventDefault();
            window.open(actionUrl, '_blank');
          };
        }
      } catch (err) {
        console.warn("Failed sending OS desktop block banner, showing fallback toast inside window.", err);
      }
    }

    // C. Pushed In-App Slide Toast Alerts
    const toastId = Math.random().toString(36).substring(2, 9);
    const newToast: AppNotification = {
      id: toastId,
      title,
      message,
      type,
      icon,
      sound,
      timestamp: Date.now(),
      read: false,
      actionUrl
    };
    setToasts((prev) => [newToast, ...prev]);

    // D. Auto remove toast in 9 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== toastId));
    }, 9000);

    // E. Save to audit history logs
    const historyId = Math.random().toString(36).substring(2, 9);
    const newHistoryItem: AppNotification = {
      id: historyId,
      title,
      message,
      type,
      icon,
      sound,
      timestamp: Date.now(),
      read: true,
      actionUrl
    };
    setHistory((prev) => [newHistoryItem, ...prev]);
  };

  // 6. Schedulers central event polling loop
  useEffect(() => {
    const checkInterval = setInterval(() => {
      const now = Date.now();

      setActiveTimers((prevTimers) => {
        if (prevTimers.length === 0) return prevTimers;

        const triggered: ActiveTimer[] = [];
        const nextTimersList: ActiveTimer[] = [];

        prevTimers.forEach((timer) => {
          if (now >= timer.targetTime) {
            triggered.push(timer);
            
            // If repeating layout, re-calculate next time based on interval
            if (timer.mode === 'interval' && timer.intervalSeconds) {
              nextTimersList.push({
                ...timer,
                createdAt: now,
                targetTime: now + (timer.intervalSeconds * 1000)
              });
            }
          } else {
            nextTimersList.push(timer);
          }
        });

        // Trigger triggered alerts sequentially
        if (triggered.length > 0) {
          triggered.forEach((t) => {
            handleTriggerNotification(t.title, t.message, t.type, t.icon, t.sound, t.actionUrl);
          });
        }

        return nextTimersList;
      });

    }, 1000);

    return () => clearInterval(checkInterval);
  }, []);

  // 7. Operations on state
  const handleAddTimer = (newTimerData: Omit<ActiveTimer, 'id' | 'createdAt'>) => {
    const timerId = Math.random().toString(36).substring(2, 9);
    const newTimer: ActiveTimer = {
      ...newTimerData,
      id: timerId,
      createdAt: Date.now()
    };
    setActiveTimers((prev) => [...prev, newTimer]);
  };

  const handleCancelTimer = (id: string) => {
    setActiveTimers((prev) => prev.filter((t) => t.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((h) => h.id !== id));
  };

  const handleRetriggerPreset = (item: AppNotification) => {
    handleTriggerNotification(
      item.title,
      item.message,
      item.type,
      item.icon,
      item.sound,
      item.actionUrl
    );
  };

  return (
    <div id="app-root-container" className="min-h-screen bg-slate-50 text-slate-900 flex flex-col antialiased font-sans">
      
      {/* Clean Minimalism Flat Slate Header */}
      <header id="app-header" className="h-16 bg-white border-b border-slate-200 px-6 sm:px-8 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
            <div className="w-4 h-4 border-2 border-white rounded-full"></div>
          </div>
          <span className="font-extrabold text-lg sm:text-xl tracking-tight uppercase text-slate-900">NotifyMe</span>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-500">
            <span className="text-emerald-500">●</span> System Active
          </div>
          
          <div className="hidden sm:flex items-center gap-2">
            <div className="bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 flex items-center gap-2">
              <LucideIcon name="Clock3" className="text-slate-650 shrink-0" size={13} />
              <span className="text-xs font-mono font-bold text-slate-850 tracking-wider">
                {currentTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </div>
          </div>

          <a
            id="new-tab-breakout"
            href={window.location.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
            title="Mở trong Tab mới để kiểm thử thông báo mượt mà hơn"
          >
            Mở Tab Mới
            <LucideIcon name="ExternalLink" size={12} />
          </a>
        </div>
      </header>

      {/* Central Interactive Grid */}
      <main id="app-main-content" className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Flat Minimalist Page Title Banner */}
        <div id="welcome-banner" className="mb-8 border-b border-slate-200 pb-5">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Create Notification</h1>
          <p className="text-slate-500 text-sm mt-1">
            Thiết lập thông báo tự chọn và kích hoạt thông báo đẩy hệ thống theo thời gian thực (đếm ngược, lên lịch hoặc lặp lại).
          </p>
        </div>

        {/* Column Grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: settings and presets (7 columns) */}
          <section id="creator-workspace" className="col-span-1 lg:col-span-7 flex flex-col gap-6">
            <NotificationSettings
              onAddTimer={handleAddTimer}
              onInstantTrigger={handleTriggerNotification}
              notificationPermission={permissionStatus}
              onRequestPermission={handleRequestPermission}
            />
          </section>

          {/* Right Column: timers queues and history (5 columns) */}
          <section id="live-dashboard" className="col-span-1 lg:col-span-5 flex flex-col gap-8">
            
            {/* Active Queue Card */}
            <div id="active-queue-panel" className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <LucideIcon name="Timer" className="text-slate-700 animate-pulse" size={17} />
                  <h3 className="text-sm font-semibold text-slate-900">Đang canh giờ</h3>
                </div>
                {activeTimers.length > 0 && (
                  <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                    {activeTimers.length} hoạt động
                  </span>
                )}
              </div>
              
              <ActiveTimers
                timers={activeTimers}
                onCancelTimer={handleCancelTimer}
              />
            </div>

            {/* Past History logging Card */}
            <div id="history-log-panel" className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <LucideIcon name="CheckCircle" className="text-slate-700" size={17} />
                  <h3 className="text-sm font-semibold text-slate-900">Nhật ký thông báo</h3>
                </div>
                {history.length > 0 && (
                  <span className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                    Ghi nhận {history.length}
                  </span>
                )}
              </div>

              <NotificationHistory
                history={history}
                onClearAll={handleClearHistory}
                onDeleteOne={handleDeleteHistoryItem}
                onRetrigger={handleRetriggerPreset}
              />
            </div>

          </section>

        </div>

      </main>

      {/* Floating dynamic interactive Toast alerts queue renders */}
      <ToastContainer
        toasts={toasts}
        removeToast={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />

      {/* Footer credits bar */}
      <footer id="app-footer" className="mt-auto py-8 border-t border-zinc-200/50 bg-white/40 text-center">
        <p className="text-[11px] text-zinc-400 font-medium">
          Notify Me - Realtime Messages &copy; 2026. Lập trình mượt mà với React, Tailwind CSS và Web Audio API. 
        </p>
      </footer>

    </div>
  );
}
