import React, { useState } from 'react';
import {
  Bell,
  BellRing,
  Volume2,
  VolumeX,
  Inbox,
  Star,
  RefreshCw,
  CheckCheck,
  ArrowRight,
  Smartphone,
  ShieldCheck,
  Trash2
} from 'lucide-react';
import { formatRelativeTime } from '../utils/notificationEngine';

export default function NotificationsView({
  notifications = [],
  unreadCount = 0,
  prefs,
  permissionStatus,
  swStatus = 'checking',
  onToggleSound,
  onTogglePopup,
  onRequestPermission,
  onTestAlert,
  onOpenNotification,
  onMarkAllRead,
  onClearTests
}) {
  const [filter, setFilter] = useState('all');

  const filtered = notifications.filter((item) => {
    if (filter === 'unread') return !item.read;
    if (filter === 'inquiry') return item.kind === 'inquiry';
    if (filter === 'review') return item.kind === 'review';
    if (filter === 'update') return item.kind === 'update';
    return true;
  });

  const inquiryCount = notifications.filter((n) => n.kind === 'inquiry').length;
  const reviewCount = notifications.filter((n) => n.kind === 'review').length;
  const updateCount = notifications.filter((n) => n.kind === 'update').length;
  const hasTestAlerts = notifications.some((n) => n.isTest || String(n.id || '').startsWith('test-'));

  return (
    <div className="view-section">
      <div className="page-header">
        <div>
          <h1 className="page-header-title">Notification Center</h1>
          <p className="page-header-subtitle">
            Real-time website alerts for incoming client inquiries, pending review approvals, and live CMS updates
          </p>
        </div>
        <div className="page-header-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-navy btn-sm"
            onClick={() => onTestAlert('inquiry')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <BellRing size={14} />
            <span>Test Sound &amp; Popup</span>
          </button>
          {unreadCount > 0 && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onMarkAllRead}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <CheckCheck size={14} />
              <span>Mark All Read ({unreadCount})</span>
            </button>
          )}
          {hasTestAlerts && onClearTests && (
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={onClearTests}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <Trash2 size={14} />
              <span>Clear Tests</span>
            </button>
          )}
        </div>
      </div>

      {/* Sound & Phone/PC Popup Controls Card */}
      <div className="notif-controls-grid">
        <div className="card notif-control-card">
          <div className="notif-control-left">
            <div className="notif-control-icon is-lime">
              {prefs.soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </div>
            <div>
              <div className="notif-control-title">Studio Acoustic Alert Sound</div>
              <div className="notif-control-desc">
                Warm marimba &amp; Rhodes double-chime on new inquiries, reviews &amp; website updates
              </div>
            </div>
          </div>
          <div className="notif-control-right">
            <button
              type="button"
              className={`btn btn-sm ${prefs.soundEnabled ? 'btn-lime' : 'btn-outline'}`}
              onClick={onToggleSound}
            >
              {prefs.soundEnabled ? 'Sound On' : 'Muted'}
            </button>
          </div>
        </div>

        <div className="card notif-control-card">
          <div className="notif-control-left">
            <div className="notif-control-icon is-blue">
              <Smartphone size={18} />
            </div>
            <div>
              <div className="notif-control-title">Phone &amp; PC System Popups</div>
              <div className="notif-control-desc">
                {permissionStatus === 'granted'
                  ? `OS popups enabled (Service Worker: ${swStatus === 'active' ? 'Active ✓' : swStatus}). On Android, if banner only shows in tray, enable "Pop on screen" in Android Settings → Apps → LeoVantage → Notifications.`
                  : permissionStatus === 'denied'
                    ? 'Blocked in browser settings — allow notifications for this site in Chrome Site Settings'
                    : permissionStatus === 'unsupported'
                      ? 'Browser does not support OS popups — in-app popups & sound remain active'
                      : 'Allow Chrome notifications to receive native heads-up popups on phone & PC'}
              </div>
            </div>
          </div>
          <div className="notif-control-right">
            {permissionStatus === 'granted' ? (
              <button
                type="button"
                className={`btn btn-sm ${prefs.popupEnabled ? 'btn-navy' : 'btn-outline'}`}
                onClick={onTogglePopup}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <ShieldCheck size={14} />
                <span>{prefs.popupEnabled ? 'Popups Active' : 'Paused'}</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-lime btn-sm"
                onClick={onRequestPermission}
                disabled={permissionStatus === 'unsupported'}
              >
                Enable Popups
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="filter-tabs">
          {[
            { id: 'all', label: `All (${notifications.length})` },
            { id: 'unread', label: `Unread (${unreadCount})` },
            { id: 'inquiry', label: `Inquiries (${inquiryCount})` },
            { id: 'review', label: `Reviews (${reviewCount})` },
            { id: 'update', label: `Updates (${updateCount})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`filter-tab ${filter === tab.id ? 'active' : ''}`}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications List */}
      <div className="card" style={{ padding: filtered.length ? '10px' : undefined }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon-wrap">
              <Bell size={22} />
            </div>
            <div className="empty-state-title">You&apos;re all caught up</div>
            <p className="empty-state-desc">
              Whenever a client submits a new inquiry brief, sends a review for approval, or updates live website records, alerts appear here instantly with sound and popup notifications.
            </p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onTestAlert('review')}
            >
              Preview Review Approval Alert
            </button>
          </div>
        ) : (
          <div className="notif-feed-list">
            {filtered.map((item) => {
              const Icon =
                item.kind === 'review' ? Star : item.kind === 'update' ? RefreshCw : Inbox;
              const badgeLabel =
                item.kind === 'review'
                  ? 'Review Approval'
                  : item.kind === 'update'
                    ? 'Website Update'
                    : 'New Inquiry';

              return (
                <article
                  key={item.id}
                  className={`notif-feed-item ${item.read ? 'is-read' : 'is-unread'}`}
                >
                  <div className={`notif-item-icon is-${item.kind}`}>
                    <Icon size={17} />
                  </div>
                  <div className="notif-item-body">
                    <div className="notif-item-meta-row">
                      <span className={`notif-kind-chip is-${item.kind}`}>{badgeLabel}</span>
                      {!item.read && <span className="notif-unread-dot" aria-label="Unread" />}
                      <span className="notif-item-time">{formatRelativeTime(item.timestamp)}</span>
                    </div>
                    <h3 className="notif-item-title">{item.title}</h3>
                    {item.body && <p className="notif-item-desc">{item.body}</p>}
                  </div>
                  <div className="notif-item-action">
                    <button
                      type="button"
                      className="btn btn-navy btn-sm"
                      onClick={() => onOpenNotification(item)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', whiteSpace: 'nowrap' }}
                    >
                      <span>{item.actionLabel || 'Open'}</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
