import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { formatRelativeTime } from '../utils/notificationEngine';
import {
  Menu,
  Search,
  X,
  Sun,
  Moon,
  ExternalLink,
  Plus,
  Briefcase,
  FlaskConical,
  Building2,
  Receipt,
  CheckSquare,
  Bell,
  Volume2,
  VolumeX,
  Inbox,
  Star,
  RefreshCw,
  CheckCheck
} from 'lucide-react';

export default function Topbar({
  currentView,
  setCurrentView,
  searchTerm,
  setSearchTerm,
  setMobileOpen,
  onQuickAdd,
  notifications = [],
  unreadCount = 0,
  soundEnabled = true,
  onToggleSound,
  onOpenNotification,
  onMarkAllRead
}) {
  const { toggleTheme, isDark } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const viewTitles = {
    dashboard: 'Studio Overview',
    notifications: 'Notifications',
    tasks: 'Sprint Tasks',
    calendar: 'Delivery Calendar',
    hero: 'Website Hero',
    projects: 'Projects & Case Studies',
    prototypes: 'Prototype Projects',
    services: 'Services & Pricing',
    team: 'Founders & Team',
    reviews: 'Client Reviews',
    faqs: 'FAQs & Process',
    settings: 'Site Settings',
    inquiries: 'Inquiries CRM',
    clients: 'Clients Directory',
    delivery: 'Delivery Milestones',
    documents: 'Document Vault',
    notes_calls: 'Notes & Logs',
    finance: 'Invoices & Finance',
    reports: 'Analytics Reports'
  };

  const currentTitle = viewTitles[currentView] || 'Console';
  const recentNotifs = notifications.slice(0, 6);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          <Menu size={18} />
        </button>

        <div className="breadcrumbs">
          <span className="breadcrumbs-brand" style={{ fontWeight: 500 }}>LeoVantage</span>
          <span className="breadcrumbs-sep">/</span>
          <span className="breadcrumbs-current">{currentTitle}</span>
        </div>
      </div>

      <div className="topbar-search-wrap">
        <Search className="search-icon-left" />
        <input
          type="text"
          className="topbar-search-input"
          placeholder="Search projects, clients, inquiries..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => setSearchTerm('')}
            aria-label="Clear search"
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div className="topbar-right">
        {/* Notification Bell Dropdown */}
        <div style={{ position: 'relative' }} ref={notifRef}>
          <button
            type="button"
            className={`theme-toggle-btn topbar-notif-btn ${unreadCount > 0 ? 'has-unread' : ''}`}
            onClick={() => {
              setDropdownOpen(false);
              setNotifOpen((prev) => !prev);
            }}
            aria-label={`Notifications (${unreadCount} unread)`}
            aria-expanded={notifOpen}
            title="Notifications & Website Alerts"
          >
            <Bell size={17} />
            {unreadCount > 0 && (
              <span className="topbar-notif-badge">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="notif-popover" role="dialog" aria-label="Recent notifications">
              <div className="notif-popover-head">
                <div>
                  <div className="notif-popover-title">Notifications</div>
                  <div className="notif-popover-sub">
                    {unreadCount > 0 ? `${unreadCount} unread alert${unreadCount === 1 ? '' : 's'}` : 'All caught up'}
                  </div>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: '30px', height: '30px' }}
                    onClick={onToggleSound}
                    title={soundEnabled ? 'Mute alert sound' : 'Unmute alert sound'}
                    aria-label={soundEnabled ? 'Mute alert sound' : 'Unmute alert sound'}
                  >
                    {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                  </button>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: '30px', height: '30px' }}
                      onClick={onMarkAllRead}
                      title="Mark all read"
                      aria-label="Mark all notifications as read"
                    >
                      <CheckCheck size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div className="notif-popover-list">
                {recentNotifs.length === 0 ? (
                  <div className="notif-popover-empty">
                    No alerts yet — new website inquiries &amp; reviews will appear here with sound.
                  </div>
                ) : (
                  recentNotifs.map((item) => {
                    const Icon =
                      item.kind === 'review' ? Star : item.kind === 'update' ? RefreshCw : Inbox;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`notif-popover-item ${item.read ? '' : 'is-unread'}`}
                        onClick={() => {
                          setNotifOpen(false);
                          onOpenNotification(item);
                        }}
                      >
                        <span className={`notif-mini-icon is-${item.kind}`}>
                          <Icon size={14} />
                        </span>
                        <span className="notif-popover-item-text">
                          <span className="notif-popover-item-title">{item.title}</span>
                          {item.body && (
                            <span className="notif-popover-item-body">{item.body}</span>
                          )}
                          <span className="notif-popover-item-time">
                            {formatRelativeTime(item.timestamp)}
                          </span>
                        </span>
                        {!item.read && <span className="notif-unread-dot" />}
                      </button>
                    );
                  })
                )}
              </div>

              <div className="notif-popover-foot">
                <button
                  type="button"
                  className="btn btn-navy btn-sm"
                  style={{ width: '100%' }}
                  onClick={() => {
                    setNotifOpen(false);
                    setCurrentView('notifications');
                  }}
                >
                  Open Notification Center &amp; Sound Settings
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Light / Dark Mode Toggle */}
        <button
          type="button"
          className="theme-toggle-btn"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {isDark ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Public Website Link */}
        <a
          href={
            /^https?:\/\//i.test(import.meta.env.VITE_PUBLIC_SITE_URL || '')
              ? import.meta.env.VITE_PUBLIC_SITE_URL
              : 'https://www.leovantagewebstudio.com'
          }
          target="_blank"
          rel="noopener noreferrer"
          className="btn-site-shortcut"
          title="Open live website in a new tab"
        >
          <span>View Live Site</span>
          <ExternalLink size={13} />
        </a>

        {/* Quick Add Dropdown */}
        <div style={{ position: 'relative' }} ref={dropdownRef}>
          <button
            type="button"
            className="quick-add-btn"
            title="Create new record"
            onClick={() => {
              setNotifOpen(false);
              setDropdownOpen((prev) => !prev);
            }}
            aria-expanded={dropdownOpen}
            aria-label="Quick create record"
          >
            <Plus size={18} />
          </button>

          {dropdownOpen && (
            <div className="dropdown-menu active">
              <div
                className="dropdown-item"
                onClick={() => {
                  setDropdownOpen(false);
                  onQuickAdd('project');
                }}
              >
                <Briefcase size={15} color="var(--brand-lime)" />
                <span>New Case Study Project</span>
              </div>
              <div
                className="dropdown-item"
                onClick={() => {
                  setDropdownOpen(false);
                  onQuickAdd('prototype');
                }}
              >
                <FlaskConical size={15} color="var(--brand-lime)" />
                <span>New Prototype Project</span>
              </div>
              <div
                className="dropdown-item"
                onClick={() => {
                  setDropdownOpen(false);
                  onQuickAdd('client');
                }}
              >
                <Building2 size={15} color="var(--status-blue)" />
                <span>New Studio Client</span>
              </div>
              <div
                className="dropdown-item"
                onClick={() => {
                  setDropdownOpen(false);
                  onQuickAdd('invoice');
                }}
              >
                <Receipt size={15} color="var(--status-amber)" />
                <span>New Client Invoice (GST 18%)</span>
              </div>
              <div
                className="dropdown-item"
                onClick={() => {
                  setDropdownOpen(false);
                  onQuickAdd('task');
                }}
              >
                <CheckSquare size={15} color="var(--status-green)" />
                <span>New Sprint Task</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
