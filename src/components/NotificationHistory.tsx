import React, { useState } from 'react';
import { AppNotification, NotificationType } from '../types';
import LucideIcon from './LucideIcon';

interface NotificationHistoryProps {
  history: AppNotification[];
  onClearAll: () => void;
  onDeleteOne: (id: string) => void;
  onRetrigger: (notif: AppNotification) => void;
}

export default function NotificationHistory({
  history,
  onClearAll,
  onDeleteOne,
  onRetrigger
}: NotificationHistoryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  // Filter history list
  const filteredHistory = history.filter((item) => {
    const matchesSearch = 
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || item.type === filterType;
    return matchesSearch && matchesType;
  });

  const getFormatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const h = String(date.getHours()).padStart(2, '0');
    const m = String(date.getMinutes()).padStart(2, '0');
    const s = String(date.getSeconds()).padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  return (
    <div id="history-container" className="flex flex-col gap-4">
      {/* Search & Filter Header controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        
        {/* Search Bar */}
        <div className="relative w-full sm:max-w-xs">
          <LucideIcon name="Search" size={13} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            id="search-history"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm kiếm thông báo đã lưu..."
            className="w-full pl-8 pr-3 py-2 text-[11px] rounded-lg border border-slate-200 bg-slate-50/50 focus:border-slate-450 focus:bg-white focus:outline-none text-slate-800"
          />
        </div>

        {/* Level Filters */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {['all', 'info', 'success', 'warning', 'error', 'custom'].map((lvl) => {
            const isSelected = filterType === lvl;
            const labels: Record<string, string> = {
              all: 'Tất cả 📋',
              info: 'Tin tức 🔹',
              success: 'Thành công ✅',
              warning: 'Cảnh báo ⚠️',
              error: 'Sự cố 🚨',
              custom: 'Cá nhân 🔮'
            };
            return (
              <button
                key={lvl}
                id={`filter-btn-${lvl}`}
                onClick={() => setFilterType(lvl)}
                className={`px-2.5 py-1.5 rounded-lg border text-[10px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'border-slate-900 bg-slate-900 text-white font-bold scale-[1.01]'
                    : 'border-slate-200 text-slate-650 hover:bg-slate-50'
                }`}
              >
                {labels[lvl]}
              </button>
            );
          })}
        </div>

      </div>

      {/* History body lists */}
      {filteredHistory.length === 0 ? (
        <div id="no-history-card" className="bg-slate-50/50 rounded-xl p-8 border border-dashed border-slate-200 text-center">
          <div className="mx-auto w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-2.5">
            <LucideIcon name="BellRing" size={16} />
          </div>
          <p className="text-xs font-semibold text-slate-600">Nhật ký trống</p>
          <p className="text-[10px] text-slate-450 mt-1 max-w-[200px] mx-auto">
            {searchTerm || filterType !== 'all' 
              ? 'Không tìm thấy kết quả phù hợp với bộ lọc hiện tại của bạn.' 
              : 'Các thông báo được kích hoạt thành công sẽ được lưu trữ tự động tại đây.'}
          </p>
        </div>
      ) : (
        <div id="history-items-list" className="flex flex-col gap-2 max-h-96 overflow-y-auto pr-1">
          {filteredHistory.map((item) => {
            const levelStyles: Record<string, string> = {
              success: 'border-l-emerald-500 text-emerald-600',
              info: 'border-l-slate-400 text-slate-600',
              warning: 'border-l-amber-500 text-amber-650',
              error: 'border-l-rose-500 text-rose-600',
              custom: 'border-l-slate-800 text-slate-800'
            };

            return (
              <div
                id={`history-${item.id}`}
                key={item.id}
                className={`bg-white rounded-lg px-4 py-3 border border-slate-200 border-l-4 ${levelStyles[item.type] || 'border-l-slate-400'} flex items-start justify-between gap-3 shadow-sm hover:shadow transition-all group`}
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <div className="p-1 rounded bg-slate-50 text-slate-600 group-hover:scale-105 transition-transform border border-slate-100">
                    <LucideIcon name={item.icon} size={15} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800 truncate">{item.title}</span>
                      <span className="text-[9px] text-slate-405 font-mono tracking-wider shrink-0 bg-slate-50 border border-slate-200 px-1.5 py-0.2 rounded">
                        {getFormatTime(item.timestamp)}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2 pr-2 break-all">
                      {item.message}
                    </p>
                  </div>
                </div>

                {/* Operations */}
                <div className="flex items-center gap-1.5 shrink-0 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    id={`retrigger-${item.id}`}
                    onClick={() => onRetrigger(item)}
                    title="Sao chép & kích hoạt lại"
                    className="p-1.5 hover:bg-slate-50 border border-slate-200 rounded bg-white text-slate-600 hover:text-slate-900 transition-colors cursor-pointer active:scale-95 text-[9px] font-bold flex items-center gap-0.5"
                  >
                    <LucideIcon name="RefreshCw" size={11} />
                    <span>Lặp</span>
                  </button>
                  
                  <button
                    id={`delete-history-${item.id}`}
                    onClick={() => onDeleteOne(item.id)}
                    title="Xóa bản ghi"
                    className="p-1.5 hover:bg-rose-50 border border-slate-250 rounded bg-white text-slate-400 hover:text-rose-600 transition-colors cursor-pointer active:scale-95"
                  >
                    <LucideIcon name="Trash2" size={11} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Clear All Footer */}
      {history.length > 0 && (
        <div className="flex justify-end pt-2">
          <button
            id="clear-all-history"
            onClick={onClearAll}
            className="text-[10px] font-bold text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1 cursor-pointer bg-transparent border-none active:scale-95"
          >
            <LucideIcon name="Trash2" size={11} />
            Xóa toàn bộ nhật ký ({history.length})
          </button>
        </div>
      )}
    </div>
  );
}
