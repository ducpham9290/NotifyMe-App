import { useEffect, useState } from 'react';
import { ActiveTimer } from '../types';
import LucideIcon from './LucideIcon';

interface ActiveTimersProps {
  timers: ActiveTimer[];
  onCancelTimer: (id: string) => void;
}

export default function ActiveTimers({ timers, onCancelTimer }: ActiveTimersProps) {
  // We use standard local ticker to update remaining time for UI smoothly
  const [, setTick] = useState(0);

  useEffect(() => {
    if (timers.length === 0) return;
    
    // Tick every 250ms for hyper-fluid visual progression
    const interval = setInterval(() => {
      setTick((t) => t + 1);
    }, 250);

    return () => clearInterval(interval);
  }, [timers.length]);

  if (timers.length === 0) {
    return (
      <div id="no-timers-card" className="bg-slate-50/50 rounded-xl p-8 border border-dashed border-slate-200 text-center">
        <div className="mx-auto w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
          <LucideIcon name="Timer" size={18} />
        </div>
        <p className="text-xs font-semibold text-slate-700">Không có lịch hẹn giờ nào</p>
        <p className="text-[11px] text-slate-400 mt-1 max-w-[240px] mx-auto">
          Hãy thiết lập chế độ đếm ngược hoặc giờ cụ thể ở bảng bên trái để lên lịch nhắc nhở!
        </p>
      </div>
    );
  }

  return (
    <div id="active-timers-wrapper" className="flex flex-col gap-3">
      {timers.map((timer) => {
        const timeRemainingMs = timer.targetTime - Date.now();
        const secondsRemaining = Math.max(0, Math.ceil(timeRemainingMs / 1000));
        
        // Progress bar percentage
        let progressPercent = 100;
        if (timer.durationTotal > 0 && timeRemainingMs > 0) {
          const elapsed = timer.durationTotal - timeRemainingMs;
          progressPercent = Math.min(100, Math.max(0, (elapsed / timer.durationTotal) * 100));
        }

        // Color representations
        const themeConfig: Record<string, { ring: string, progress: string, text: string }> = {
          success: { ring: 'border-slate-200 bg-white shadow-sm', progress: 'bg-emerald-500', text: 'text-emerald-700' },
          info: { ring: 'border-slate-200 bg-white shadow-sm', progress: 'bg-slate-900', text: 'text-slate-800' },
          warning: { ring: 'border-slate-200 bg-white shadow-sm', progress: 'bg-amber-500', text: 'text-amber-700' },
          error: { ring: 'border-slate-200 bg-white shadow-sm', progress: 'bg-rose-500', text: 'text-rose-700' },
          custom: { ring: 'border-slate-200 bg-white shadow-sm', progress: 'bg-slate-900', text: 'text-slate-900' }
        };

        const config = themeConfig[timer.type] || themeConfig.info;

        // Formatting target display
        const targetDate = new Date(timer.targetTime);
        const targetTimeLabel = targetDate.toLocaleTimeString('vi-VN', { 
          hour: '2-digit', 
          minute: '2-digit', 
          second: '2-digit' 
        });

        return (
          <div
            id={`timer-card-${timer.id}`}
            key={timer.id}
            className={`p-4 rounded-lg border ${config.ring} relative overflow-hidden transition-all duration-250 shadow-sm`}
          >
            {/* Dynamic Progress Loader Background */}
            <div 
              className={`absolute bottom-0 left-0 h-1 ${config.progress} transition-all duration-300`} 
              style={{ width: `${progressPercent}%` }} 
            />

            <div className="flex items-start justify-between gap-3 relative z-10">
              
              {/* Icon & Message column */}
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${config.text} bg-slate-50 border border-slate-200/60`}>
                  <LucideIcon name={timer.icon} size={15} />
                </div>
                
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-800 truncate">{timer.title}</span>
                    {timer.mode === 'interval' && (
                      <span className="text-[9px] bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.2 rounded-full font-semibold shrink-0">
                        Lặp {timer.intervalSeconds}s
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1 truncate">
                    {timer.message}
                  </p>
                  
                  {/* Mode Metadata */}
                  <div className="flex items-center gap-2 mt-1.5 text-[9px] text-slate-400">
                    <span className="flex items-center gap-0.5">
                      <LucideIcon name="Clock3" size={9} />
                      Kích hoạt lúc: {targetTimeLabel}
                    </span>
                  </div>
                </div>
              </div>

              {/* Countdown Ticker & Action Column */}
              <div className="flex flex-col items-end gap-1.5 shrink-0 pl-1.5">
                <div className="text-right">
                  <span className={`text-base font-black font-mono tracking-tight ${config.text}`}>
                    {secondsRemaining}s
                  </span>
                  <span className="block text-[8px] text-slate-400 font-bold uppercase tracking-wider">còn lại</span>
                </div>

                <button
                  id={`cancel-timer-btn-${timer.id}`}
                  onClick={() => onCancelTimer(timer.id)}
                  className="px-2 py-1 hover:bg-rose-50 hover:border-rose-200 bg-white border border-slate-200 rounded text-[9px] font-bold text-rose-600 transition-all flex items-center gap-0.5 cursor-pointer active:scale-95"
                >
                  <LucideIcon name="Trash2" size={9} />
                  Huỷ
                </button>
              </div>

            </div>

          </div>
        );
      })}
    </div>
  );
}
