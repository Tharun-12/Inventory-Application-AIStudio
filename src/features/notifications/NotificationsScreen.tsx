import React from 'react';
import { Bell, CheckCheck, ChevronRight } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTimeIN } from '../../core/utils/format';
import { EmptyState, ScreenHeader } from '../../components/SharedUI';

export const NotificationsScreen: React.FC = () => {
  const { db, goBack, markNotificationRead, markAllNotificationsRead, navigate } = useAppStore();

  return (
    <div className="min-h-full bg-[#F4F6FA]">
      <ScreenHeader
        title="Notifications"
        subtitle={`${db.notifications.filter((n) => !n.read).length} unread alerts`}
        onBack={goBack}
        right={
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="text-xs font-medium text-blue-800 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        }
      />

      <div className="p-4 sm:p-6 max-w-3xl mx-auto">
        {db.notifications.length === 0 ? (
          <EmptyState
            icon={<Bell className="w-6 h-6" />}
            title="You are all caught up"
            description="Stock alerts, new sales and transfer updates will appear here."
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
            {db.notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  markNotificationRead(n.id);
                  if (n.targetScreen) {
                    const params =
                      n.targetScreen === 'product_detail'
                        ? { productId: n.targetId }
                        : n.targetScreen === 'sale_detail'
                        ? { saleId: n.targetId }
                        : n.targetScreen === 'purchase_detail'
                        ? { purchaseId: n.targetId }
                        : n.targetScreen === 'transfer_detail'
                        ? { transferId: n.targetId }
                        : undefined;
                    navigate(n.targetScreen, params);
                  }
                }}
                className={`w-full px-4 py-3.5 text-left flex items-start justify-between gap-3 hover:bg-slate-50 cursor-pointer ${
                  n.read ? 'opacity-75' : 'bg-blue-50/35'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">
                    {!n.read && <span className="text-blue-800 mr-1.5">•</span>}
                    {n.title}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    {n.kind.replace(/_/g, ' ')} · {formatDateTimeIN(n.createdAt)}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 mt-1 shrink-0" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
