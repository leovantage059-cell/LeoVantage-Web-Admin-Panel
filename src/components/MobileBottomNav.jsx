import React from 'react';
import { LayoutDashboard, Briefcase, Inbox, Star, Bell } from 'lucide-react';

export default function MobileBottomNav({ currentView, setCurrentView, counts = {} }) {
  const items = [
    { key: 'dashboard', label: 'Home', icon: LayoutDashboard, badge: 0 },
    { key: 'projects', label: 'Projects', icon: Briefcase, badge: 0 },
    { key: 'inquiries', label: 'Inquiries', icon: Inbox, badge: counts.newInquiries || 0 },
    { key: 'reviews', label: 'Reviews', icon: Star, badge: counts.pendingReviews || 0 },
    { key: 'notifications', label: 'Alerts', icon: Bell, badge: counts.unreadNotifications || 0 }
  ];

  return (
    <nav className="mobile-bottom-nav" aria-label="Primary mobile navigation">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive =
          currentView === item.key ||
          (item.key === 'projects' && currentView === 'prototypes');
        return (
          <button
            key={item.key}
            type="button"
            className={`mobile-bottom-item ${isActive ? 'is-active' : ''}`}
            onClick={() => setCurrentView(item.key)}
            aria-current={isActive ? 'page' : undefined}
          >
            <span className="mobile-bottom-icon-wrap">
              <Icon size={19} />
              {item.badge > 0 && (
                <span className="mobile-bottom-badge">
                  {item.badge > 9 ? '9+' : item.badge}
                </span>
              )}
            </span>
            <span className="mobile-bottom-label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
