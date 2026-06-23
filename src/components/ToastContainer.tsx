import { motion, AnimatePresence } from 'motion/react';
import { AppNotification } from '../types';
import LucideIcon from './LucideIcon';

interface ToastContainerProps {
  toasts: AppNotification[];
  removeToast: (id: string) => void;
}

export default function ToastContainer({ toasts, removeToast }: ToastContainerProps) {
  // Styles based on notification type
  const typeConfig: Record<string, { bg: string, border: string, text: string, iconBg: string }> = {
    success: {
      bg: 'bg-white border-l-emerald-500',
      border: 'border-slate-200',
      text: 'text-emerald-600',
      iconBg: 'bg-emerald-50'
    },
    info: {
      bg: 'bg-white border-l-slate-900',
      border: 'border-slate-200',
      text: 'text-slate-800',
      iconBg: 'bg-slate-50'
    },
    warning: {
      bg: 'bg-white border-l-amber-500',
      border: 'border-slate-200',
      text: 'text-amber-600',
      iconBg: 'bg-amber-50'
    },
    error: {
      bg: 'bg-white border-l-rose-500',
      border: 'border-slate-200',
      text: 'text-rose-600',
      iconBg: 'bg-rose-50'
    },
    custom: {
      bg: 'bg-white border-l-slate-800',
      border: 'border-slate-200',
      text: 'text-slate-900',
      iconBg: 'bg-slate-100'
    }
  };

  return (
    <div id="toast-wrapper" className="fixed top-6 right-6 z-50 flex flex-col gap-3 w-full max-w-sm sm:max-w-md pointer-events-none md:max-w-sm px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => {
          const config = typeConfig[toast.type] || typeConfig.info;

          return (
            <motion.div
              layout
              id={`toast-item-${toast.id}`}
              key={toast.id}
              initial={{ opacity: 0, y: -20, scale: 0.95, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.9, x: 50, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 260, damping: 25 }}
              className={`pointer-events-auto flex items-start p-4 rounded-lg border-y border-r border-l-4 ${config.border} ${config.bg} shadow-md relative overflow-hidden`}
            >
              <div className="flex gap-3 w-full pl-0.5">
                {/* Icon Column */}
                <div className={`flex-shrink-0 p-2 rounded-lg ${config.text} ${config.iconBg} border border-slate-200/50`}>
                  <LucideIcon name={toast.icon} size={18} />
                </div>

                {/* Content Column */}
                <div className="flex-1 min-w-0 pr-6">
                  <h4 className="text-sm font-semibold text-slate-900 truncate">
                    {toast.title || 'Thông báo'}
                  </h4>
                  <p className="mt-1 text-xs text-slate-500 leading-relaxed break-words">
                    {toast.message}
                  </p>
                  
                  {/* Action Link button */}
                  {toast.actionUrl && (
                    <a
                      href={toast.actionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-800 hover:underline"
                    >
                      💡 Xem chi tiết
                      <LucideIcon name="ExternalLink" size={10} className="inline" />
                    </a>
                  )}

                  {/* Audio Playback indicator */}
                  {toast.sound !== 'none' && (
                    <div className="mt-2 inline-flex items-center gap-1 px-1.5 py-0.5 bg-slate-100 rounded text-[9px] text-slate-400">
                      <LucideIcon name="Volume2" size={9} />
                      <span>Đã phát {toast.sound} chime</span>
                    </div>
                  )}
                </div>

                {/* Close Button */}
                <button
                  id={`close-btn-${toast.id}`}
                  onClick={() => removeToast(toast.id)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-650 transition-colors duration-150 p-1 rounded hover:bg-slate-100"
                  aria-label="Đóng"
                >
                  <LucideIcon name="X" size={14} />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
