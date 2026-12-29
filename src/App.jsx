import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Components
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import ToastContainer from './components/ToastContainer';
import LiveAlertPopup from './components/LiveAlertPopup';
import MobileBottomNav from './components/MobileBottomNav';

// Views
import DashboardView from './views/DashboardView';
import NotificationsView from './views/NotificationsView';
import HeroEditorView from './views/HeroEditorView';
import ProjectsView from './views/ProjectsView';
import PrototypesView from './views/PrototypesView';
import ServicesView from './views/ServicesView';
import TeamView from './views/TeamView';
import ReviewsView from './views/ReviewsView';
import FaqsView from './views/FaqsView';
import InquiriesView from './views/InquiriesView';
import ClientsView from './views/ClientsView';
import DeliveryView from './views/DeliveryView';
import TasksView from './views/TasksView';
import FinanceView from './views/FinanceView';
import DocumentsView from './views/DocumentsView';
import NotesCallsView from './views/NotesCallsView';
import ReportsView from './views/ReportsView';
import SettingsView from './views/SettingsView';
import LoginView from './views/LoginView';

// Notification Engine
import {
  primeNotificationAudio,
  playStudioNotificationSound,
  getBrowserNotificationPermission,
  requestBrowserNotificationPermission,
  dispatchSystemPopupNotification,
  getServiceWorkerReadyStatus,
  isWebPushSupported,
  getExistingWebPushSubscription,
  subscribeDeviceToWebPush,
  readServiceWorkerPushedIds,
  fetchPushServerConfig,
  dispatchServerBackgroundPush,
  loadNotificationPrefs,
  saveNotificationPrefs,
  loadReadNotificationIds,
  saveReadNotificationIds,
  loadDeviceNotifiedState,
  saveDeviceNotifiedIds
} from './utils/notificationEngine';

// Real-time Firestore subscriptions
import {
  subscribeProjects,
  subscribeServices,
  subscribePricingPackages,
  subscribeTeamMembers,
  subscribeReviews,
  subscribeFaqs,
  subscribeProcessSteps,
  subscribeInquiries,
  subscribeClients,
  subscribeDeliveryProjects,
  subscribeTasks,
  subscribeInvoices,
  subscribeExpenses,
  subscribeDocuments,
  subscribeNotes,
  subscribeCallRecords,
  subscribeAdminNotificationState,
  pushSyncedAdminNotification,
  markSyncedNotificationsRead,
  clearSyncedTestNotifications,
  subscribeAdminPushDevices,
  saveAdminPushSubscription
} from './services/firestoreService';

function getInitialViewFromQuery() {
  if (typeof window === 'undefined') return 'dashboard';
  try {
    const view = new URLSearchParams(window.location.search).get('view');
    const validViews = new Set([
      'dashboard', 'notifications', 'hero', 'projects', 'prototypes',
      'services', 'team', 'reviews', 'faqs', 'inquiries', 'clients',
      'delivery', 'tasks', 'finance', 'documents', 'notes_calls', 'reports', 'settings'
    ]);
    if (view && validViews.has(view)) return view;
  } catch {
    // Ignore invalid URL query
  }
  return 'dashboard';
}

function getDocTimestampMs(docObj) {
  if (docObj?.createdAt?.seconds) return docObj.createdAt.seconds * 1000;
  if (docObj?.updatedAt?.seconds) return docObj.updatedAt.seconds * 1000;
  if (docObj?.submittedAt) {
    const parsed = Date.parse(docObj.submittedAt);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return Date.now();
}

function AdminShell() {
  const { currentUser, isAdmin, loading: authLoading } = useAuth();
  const [currentView, setCurrentView] = useState(getInitialViewFromQuery);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Standalone PWA install prompt state
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);

  // Toast Notification System
  const [toasts, setToasts] = useState([]);
  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);
  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Real-Time Notification Center State (Synced PC <-> Phone via Firestore + Background Web Push)
  const [notifPrefs, setNotifPrefs] = useState(loadNotificationPrefs);
  const [notifPermission, setNotifPermission] = useState(getBrowserNotificationPermission);
  const [swStatus, setSwStatus] = useState('checking');
  const [pushDevices, setPushDevices] = useState([]);
  const [currentPushEndpoint, setCurrentPushEndpoint] = useState('');
  const [pushServerInfo, setPushServerInfo] = useState({
    loading: true,
    configured: false,
    vapidPublicKey: '',
    hasServiceAccount: false
  });
  const [pushSyncState, setPushSyncState] = useState('idle'); // idle | syncing | active | error
  const [pushTestCountdown, setPushTestCountdown] = useState(0);
  const [readNotifIds, setReadNotifIds] = useState(loadReadNotificationIds);
  const [syncedReadIds, setSyncedReadIds] = useState([]);
  const [syncedEvents, setSyncedEvents] = useState([]);
  const [liveEvents, setLiveEvents] = useState([]);
  const [activePopups, setActivePopups] = useState([]);
  const [alertsHydrated, setAlertsHydrated] = useState({
    inquiries: false,
    reviews: false,
    synced: false
  });

  const notifPrefsRef = useRef(notifPrefs);
  useEffect(() => {
    notifPrefsRef.current = notifPrefs;
  }, [notifPrefs]);

  // Persistent per-device set of alert IDs already popped on THIS device
  const deviceNotifiedRef = useRef(loadDeviceNotifiedState());
  const seenProjectUpdatedRef = useRef(null);

  // Real-time Data Stores
  const [projects, setProjects] = useState([]);
  const [services, setServices] = useState([]);
  const [pricingPackages, setPricingPackages] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [processSteps, setProcessSteps] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [clients, setClients] = useState([]);
  const [deliveryProjects, setDeliveryProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [notes, setNotes] = useState([]);
  const [callRecords, setCallRecords] = useState([]);

  // Modal Triggers for Quick Add
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [prototypeModalOpen, setPrototypeModalOpen] = useState(false);
  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  // Unlock Web Audio on first user interaction + listen for PWA install prompt & SW push/click messages
  useEffect(() => {
    const stopAudioPrime = primeNotificationAudio();
    getServiceWorkerReadyStatus().then((status) => setSwStatus(status)).catch(() => setSwStatus('inactive'));
    getExistingWebPushSubscription()
      .then((sub) => {
        if (sub?.endpoint) setCurrentPushEndpoint(sub.endpoint);
      })
      .catch(() => {});

    // Absorb any alert IDs already popped by sw.js while app was closed/locked (prevents duplicate sound on reopen)
    const syncSwPushedIds = () => {
      readServiceWorkerPushedIds()
        .then((pushedIds) => {
          if (!pushedIds.length) return;
          let changed = false;
          pushedIds.forEach((id) => {
            if (!deviceNotifiedRef.current.ids.has(id)) {
              deviceNotifiedRef.current.ids.add(id);
              changed = true;
            }
          });
          if (changed) {
            saveDeviceNotifiedIds(deviceNotifiedRef.current.ids);
          }
        })
        .catch(() => {});
    };
    syncSwPushedIds();

    const handleInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const handleAppInstalled = () => {
      setDeferredInstallPrompt(null);
      showToast('LeoVantage Admin OS installed as a standalone app!', 'success');
    };
    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    const handleSwMessage = (event) => {
      if (event.data?.type === 'LV_NOTIFICATION_CLICK' && event.data.view) {
        setCurrentView(event.data.view);
      } else if (event.data?.type === 'LV_PUSH_RECEIVED' && event.data.payload) {
        const p = event.data.payload;
        if (p.id) {
          deviceNotifiedRef.current.initialized = true;
          deviceNotifiedRef.current.ids.add(String(p.id));
          saveDeviceNotifiedIds(deviceNotifiedRef.current.ids);
        }
        if (notifPrefsRef.current.soundEnabled) {
          playStudioNotificationSound(p.kind || 'inquiry');
        }
      }
    };
    const handleVisibilityResume = () => {
      if (document.visibilityState === 'visible') {
        syncSwPushedIds();
        getServiceWorkerReadyStatus().then((status) => setSwStatus(status)).catch(() => {});
        setNotifPermission(getBrowserNotificationPermission());
      }
    };
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleSwMessage);
    }
    document.addEventListener('visibilitychange', handleVisibilityResume);

    return () => {
      stopAudioPrime();
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      document.removeEventListener('visibilitychange', handleVisibilityResume);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleSwMessage);
      }
    };
  }, [showToast]);

  const handleInstallPwa = async () => {
    if (!deferredInstallPrompt) return;
    try {
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice;
      if (choice?.outcome === 'accepted') {
        setDeferredInstallPrompt(null);
      }
    } catch {
      // Ignore install prompt cancellation
    }
  };

  const triggerLiveNotification = useCallback((eventItem, { persistToCloud = false } = {}) => {
    const entry = {
      ...eventItem,
      timestamp: eventItem.timestamp || Date.now()
    };

    // Mark as already popped on THIS device so cloud echo never double-fires
    deviceNotifiedRef.current.initialized = true;
    deviceNotifiedRef.current.ids.add(entry.id);
    saveDeviceNotifiedIds(deviceNotifiedRef.current.ids);

    setLiveEvents((prev) => [entry, ...prev.filter((e) => e.id !== entry.id)].slice(0, 60));

    if (persistToCloud) {
      pushSyncedAdminNotification(entry).catch(() => {});
    }

    // In-app floating popup banner (auto-dismiss after 9s)
    setActivePopups((prev) => [entry, ...prev.filter((p) => p.id !== entry.id)].slice(0, 3));
    setTimeout(() => {
      setActivePopups((prev) => prev.filter((p) => p.id !== entry.id));
    }, 9000);

    const prefs = notifPrefsRef.current;
    if (prefs.soundEnabled) {
      playStudioNotificationSound(entry.kind);
    }
    if (prefs.popupEnabled) {
      return dispatchSystemPopupNotification({
        title: entry.title,
        body: entry.body,
        tag: entry.id,
        view: entry.view,
        itemId: entry.itemId,
        onClickFallback: (targetView) => {
          if (targetView) setCurrentView(targetView);
        }
      });
    }
    return Promise.resolve({ ok: false, method: 'paused', reason: 'System popups are paused.' });
  }, []);

  // Subscribe to collections only when authenticated as Admin
  useEffect(() => {
    if (!isAdmin) return;

    const unsubs = [
      subscribeAdminPushDevices(setPushDevices),
      subscribeAdminNotificationState(({ events, readIds }) => {
        setSyncedEvents(events);
        setSyncedReadIds(readIds);
        setAlertsHydrated((prev) => (prev.synced ? prev : { ...prev, synced: true }));
      }),
      subscribeProjects(
        (items) => {
          setProjects(items);
          if (seenProjectUpdatedRef.current === null) {
            const map = new Map();
            items.forEach((p) => map.set(p.id, p.updatedAt?.seconds || 0));
            seenProjectUpdatedRef.current = map;
          } else {
            const prevMap = seenProjectUpdatedRef.current;
            items.forEach((p) => {
              const nextTs = p.updatedAt?.seconds || 0;
              if (!prevMap.has(p.id)) {
                prevMap.set(p.id, nextTs);
                triggerLiveNotification(
                  {
                    id: `proj-add-${p.id}-${nextTs}`,
                    kind: 'update',
                    title:
                      p.projectType === 'prototype'
                        ? `Prototype Synced: ${p.title}`
                        : `Project Synced: ${p.title}`,
                    body: 'Live website portfolio feed updated in Firestore.',
                    view: p.projectType === 'prototype' ? 'prototypes' : 'projects',
                    itemId: p.id,
                    actionLabel: p.projectType === 'prototype' ? 'View Prototypes' : 'View Projects'
                  },
                  { persistToCloud: true }
                );
              } else {
                prevMap.set(p.id, nextTs);
              }
            });
          }
        },
        (err) => {
          showToast(`Failed to load projects from Firebase: ${err.message}`, 'error');
        }
      ),
      subscribeServices(setServices),
      subscribePricingPackages(setPricingPackages),
      subscribeTeamMembers(setTeamMembers),
      subscribeReviews((items) => {
        setReviews(items);
        setAlertsHydrated((prev) => (prev.reviews ? prev : { ...prev, reviews: true }));
      }),
      subscribeFaqs(setFaqs),
      subscribeProcessSteps(setProcessSteps),
      subscribeInquiries((items) => {
        setInquiries(items);
        setAlertsHydrated((prev) => (prev.inquiries ? prev : { ...prev, inquiries: true }));
      }),
      subscribeClients(setClients),
      subscribeDeliveryProjects(setDeliveryProjects),
      subscribeTasks(setTasks),
      subscribeInvoices(setInvoices),
      subscribeExpenses(setExpenses),
      subscribeDocuments(setDocuments),
      subscribeNotes(setNotes),
      subscribeCallRecords(setCallRecords)
    ];

    return () => {
      unsubs.forEach((unsub) => {
        if (typeof unsub === 'function') unsub();
      });
    };
  }, [isAdmin, showToast, triggerLiveNotification]);

  // Resolve VAPID Public Key from build env or authenticated /api/push-send server config
  const resolvedVapidPublicKey = useMemo(
    () => String(import.meta.env.VITE_VAPID_PUBLIC_KEY || pushServerInfo.vapidPublicKey || '').trim(),
    [pushServerInfo.vapidPublicKey]
  );

  // Check server Web Push readiness once Admin authenticates
  useEffect(() => {
    if (!isAdmin || !currentUser) return;
    let active = true;
    currentUser
      .getIdToken()
      .then((token) => fetchPushServerConfig(token))
      .then((info) => {
        if (!active) return;
        setPushServerInfo({
          loading: false,
          configured: Boolean(info?.configured),
          vapidPublicKey: String(info?.vapidPublicKey || ''),
          hasServiceAccount: Boolean(info?.hasServiceAccount)
        });
      })
      .catch(() => {
        if (active) {
          setPushServerInfo({
            loading: false,
            configured: false,
            vapidPublicKey: '',
            hasServiceAccount: false
          });
        }
      });
    return () => {
      active = false;
    };
  }, [isAdmin, currentUser]);

  // Register this phone/PC device for true closed-app / lock-screen Web Push
  const syncThisDeviceWebPush = useCallback(
    async ({ silent = true } = {}) => {
      if (!isAdmin || !currentUser || !isWebPushSupported()) return { ok: false, reason: 'Web Push unsupported' };
      if (!resolvedVapidPublicKey) {
        return { ok: false, reason: 'VAPID keys not configured on Vercel yet.' };
      }
      if (Notification.permission !== 'granted') {
        return { ok: false, reason: 'Notification permission not granted yet.' };
      }

      setPushSyncState('syncing');
      const res = await subscribeDeviceToWebPush(resolvedVapidPublicKey);
      if (!res.ok) {
        setPushSyncState('error');
        if (!silent) showToast(`Background Push setup failed: ${res.reason}`, 'error');
        return res;
      }

      try {
        await saveAdminPushSubscription(res.subscription, {
          ...res.device,
          email: currentUser.email || ''
        });
        setCurrentPushEndpoint(res.subscription.endpoint);
        setPushSyncState('active');
        if (!silent) {
          showToast(`Background Lock-Screen Push linked for ${res.device.label}!`, 'success');
        }
        return { ok: true, endpoint: res.subscription.endpoint, device: res.device };
      } catch (err) {
        setPushSyncState('error');
        if (!silent) showToast(`Unable to save device push key: ${err?.message || 'Firestore error'}`, 'error');
        return { ok: false, reason: err?.message || 'Firestore save failed' };
      }
    },
    [isAdmin, currentUser, resolvedVapidPublicKey, showToast]
  );

  // Auto-subscribe phone/PC as soon as notification permission + VAPID key are ready
  useEffect(() => {
    if (!isAdmin || !currentUser) return;
    if (notifPermission !== 'granted' || !resolvedVapidPublicKey) return;
    syncThisDeviceWebPush({ silent: true });
  }, [isAdmin, currentUser, notifPermission, resolvedVapidPublicKey, syncThisDeviceWebPush]);

  // Unified Read Set (Shared Firestore readIds + local optimistic readIds)
  const mergedReadIds = useMemo(() => {
    const set = new Set(readNotifIds);
    syncedReadIds.forEach((id) => set.add(String(id)));
    return set;
  }, [readNotifIds, syncedReadIds]);

  // Build unified Notification Center feed (synced Firestore events + pending reviews + new inquiries)
  const allNotifications = useMemo(() => {
    const byId = new Map();

    syncedEvents.forEach((ev) => {
      if (ev?.id) byId.set(ev.id, ev);
    });

    liveEvents.forEach((ev) => {
      if (ev?.id && !byId.has(ev.id)) byId.set(ev.id, ev);
    });

    inquiries
      .filter((i) => (i.status || 'New') === 'New')
      .forEach((inq) => {
        const id = `inq-${inq.id}`;
        if (!byId.has(id)) {
          byId.set(id, {
            id,
            kind: 'inquiry',
            title: `New Inquiry: ${inq.name || 'Website Lead'}`,
            body: `${inq.service || 'Project Brief'}${inq.budget ? ` • ${inq.budget}` : ''}${inq.message ? ` — ${String(inq.message).slice(0, 90)}` : ''}`,
            view: 'inquiries',
            itemId: inq.id,
            actionLabel: 'Open Brief',
            timestamp: getDocTimestampMs(inq)
          });
        }
      });

    reviews
      .filter((r) => (r.status || 'Published') === 'Pending')
      .forEach((rev) => {
        const id = `rev-${rev.id}`;
        if (!byId.has(id)) {
          byId.set(id, {
            id,
            kind: 'review',
            title: `Pending Review Approval: ${rev.name}`,
            body: `${rev.stars || 5}★ • ${rev.project || 'Website Review'} — ${String(rev.quote || '').slice(0, 90)}`,
            view: 'reviews',
            itemId: rev.id,
            actionLabel: 'Review & Approve',
            timestamp: getDocTimestampMs(rev)
          });
        }
      });

    return Array.from(byId.values())
      .map((item) => ({
        ...item,
        read: mergedReadIds.has(item.id)
      }))
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }, [syncedEvents, liveEvents, inquiries, reviews, mergedReadIds]);

  // Trigger Sound + OS Popup on THIS device for ANY brand-new unnotified notification
  // (works live AND immediately upon resuming/reopening the Phone PWA!)
  useEffect(() => {
    if (!isAdmin) return;
    if (!alertsHydrated.inquiries || !alertsHydrated.reviews || !alertsHydrated.synced) return;

    const tracker = deviceNotifiedRef.current;

    // First-ever launch on a brand new device: baseline existing items without spamming old ones
    if (!tracker.initialized) {
      tracker.initialized = true;
      allNotifications.forEach((n) => tracker.ids.add(n.id));
      saveDeviceNotifiedIds(tracker.ids);
      return;
    }

    const freshUnread = allNotifications.filter((n) => !n.read && !tracker.ids.has(n.id));
    if (freshUnread.length === 0) return;

    freshUnread.forEach((n) => tracker.ids.add(n.id));
    saveDeviceNotifiedIds(tracker.ids);

    // Fire live popup & acoustic chime for up to the 2 newest incoming alerts
    const toAlert = freshUnread.slice(0, 2);
    const prefs = notifPrefsRef.current;

    setActivePopups((prev) => {
      const existingIds = new Set(toAlert.map((a) => a.id));
      return [...toAlert, ...prev.filter((p) => !existingIds.has(p.id))].slice(0, 3);
    });
    toAlert.forEach((entry) => {
      setTimeout(() => {
        setActivePopups((prev) => prev.filter((p) => p.id !== entry.id));
      }, 9000);
    });

    if (prefs.soundEnabled) {
      playStudioNotificationSound(toAlert[0].kind);
    }
    if (prefs.popupEnabled) {
      toAlert.forEach((entry) => {
        dispatchSystemPopupNotification({
          title: entry.title,
          body: entry.body,
          tag: entry.id,
          view: entry.view,
          itemId: entry.itemId,
          onClickFallback: (targetView) => {
            if (targetView) setCurrentView(targetView);
          }
        });
      });
    }
  }, [isAdmin, alertsHydrated, allNotifications]);

  const unreadNotificationsCount = useMemo(
    () => allNotifications.filter((n) => !n.read).length,
    [allNotifications]
  );

  const markNotificationRead = useCallback((id) => {
    setReadNotifIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      saveReadNotificationIds(next);
      return next;
    });
    markSyncedNotificationsRead([id]).catch(() => {});
  }, []);

  const handleMarkAllNotificationsRead = useCallback(() => {
    const ids = allNotifications.map((n) => n.id);
    setReadNotifIds((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      saveReadNotificationIds(next);
      return next;
    });
    markSyncedNotificationsRead(ids).catch(() => {});
    showToast('All notifications marked as read across PC & Phone.', 'info');
  }, [allNotifications, showToast]);

  const handleClearTestNotifications = useCallback(async () => {
    setLiveEvents((prev) => prev.filter((e) => !e.isTest && !String(e.id || '').startsWith('test-')));
    setSyncedEvents((prev) => prev.filter((e) => !e.isTest && !String(e.id || '').startsWith('test-')));
    try {
      await clearSyncedTestNotifications();
      showToast('Test notifications cleared across PC & Phone.', 'info');
    } catch {
      // Ignore error
    }
  }, [showToast]);

  const handleOpenNotification = useCallback(
    (item) => {
      if (item?.id) markNotificationRead(item.id);
      setActivePopups((prev) => prev.filter((p) => p.id !== item.id));
      if (item?.view) setCurrentView(item.view);
    },
    [markNotificationRead]
  );

  const handleToggleSound = () => {
    setNotifPrefs((prev) => {
      const next = { ...prev, soundEnabled: !prev.soundEnabled };
      saveNotificationPrefs(next);
      if (next.soundEnabled) {
        playStudioNotificationSound('update');
      }
      return next;
    });
  };

  const handleTogglePopup = () => {
    setNotifPrefs((prev) => {
      const next = { ...prev, popupEnabled: !prev.popupEnabled };
      saveNotificationPrefs(next);
      return next;
    });
  };

  const handleRequestNotifPermission = async () => {
    const result = await requestBrowserNotificationPermission();
    setNotifPermission(result);
    if (result === 'granted') {
      const nextStatus = await getServiceWorkerReadyStatus();
      setSwStatus(nextStatus);
      playStudioNotificationSound('update');
      if (resolvedVapidPublicKey) {
        await syncThisDeviceWebPush({ silent: true });
      }
      const res = await dispatchSystemPopupNotification({
        title: 'LeoVantage Admin OS Alerts Enabled',
        body: 'You will now receive instant popups for new website inquiries and review approvals.',
        tag: `lvws-enabled-${Date.now()}`,
        view: 'notifications'
      });
      if (res?.ok) {
        showToast('Phone & PC popup notifications enabled!', 'success');
      } else {
        showToast(`Permission granted, but OS popup returned: ${res?.reason || 'Check Android notification settings'}`, 'error');
      }
    } else if (result === 'denied') {
      showToast('Notifications blocked in Chrome. Enable them in Site Settings to get OS popups.', 'error');
    }
  };

  const handleEnableBackgroundPush = async () => {
    let perm = notifPermission;
    if (perm !== 'granted') {
      perm = await requestBrowserNotificationPermission();
      setNotifPermission(perm);
    }
    if (perm !== 'granted') {
      showToast('Please allow Chrome Notifications first to enable Lock-Screen Push.', 'error');
      return;
    }
    if (!resolvedVapidPublicKey) {
      showToast('Add VAPID_PUBLIC_KEY & VAPID_PRIVATE_KEY in Vercel Environment Variables first.', 'error');
      return;
    }
    await syncThisDeviceWebPush({ silent: false });
  };

  const handleTestLockScreenPush = async (delaySeconds = 5) => {
    if (!currentUser) return;
    if (!pushServerInfo.configured) {
      showToast('Add VAPID_PUBLIC_KEY & VAPID_PRIVATE_KEY in Vercel to enable Lock-Screen Push.', 'error');
      return;
    }
    let perm = notifPermission;
    if (perm !== 'granted') {
      perm = await requestBrowserNotificationPermission();
      setNotifPermission(perm);
    }
    if (perm !== 'granted') {
      showToast('Notification permission is required for Lock-Screen Push.', 'error');
      return;
    }

    const linkRes = await syncThisDeviceWebPush({ silent: true });
    if (!linkRes.ok) {
      showToast(`Could not link this device: ${linkRes.reason}`, 'error');
      return;
    }

    setPushTestCountdown(delaySeconds);
    showToast(
      `Real push scheduled in ${delaySeconds}s! Close the app or lock your phone screen now to test.`,
      'info'
    );

    const countdownInterval = setInterval(() => {
      setPushTestCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    try {
      const idToken = await currentUser.getIdToken();
      const pushRes = await dispatchServerBackgroundPush(idToken, {
        mode: 'test',
        kind: 'inquiry',
        delaySeconds,
        title: 'LeoVantage: Lock-Screen Push Live!',
        body: 'Real-time background alert arrived even while LeoVantage Admin OS was closed.',
        view: 'inquiries'
      });
      clearInterval(countdownInterval);
      setPushTestCountdown(0);

      if (pushRes.ok && pushRes.sent > 0) {
        showToast(`Background Web Push delivered to ${pushRes.sent} device(s)!`, 'success');
      } else {
        showToast(pushRes.error || pushRes.message || 'Push sent to 0 devices.', 'error');
      }
    } catch (err) {
      clearInterval(countdownInterval);
      setPushTestCountdown(0);
      showToast(`Background push failed: ${err?.message || 'Network error'}`, 'error');
    }
  };

  const handleTestNotificationAlert = async (kind = 'inquiry') => {
    let perm = notifPermission;
    if (perm === 'default') {
      perm = await requestBrowserNotificationPermission();
      setNotifPermission(perm);
    }
    const nextStatus = await getServiceWorkerReadyStatus();
    setSwStatus(nextStatus);
    const alertId = `test-${Date.now()}`;
    const alertTitle =
      kind === 'review'
        ? 'Test Alert: New Client Review Pending'
        : 'Test Alert: New Website Inquiry';
    const alertBody =
      kind === 'review'
        ? '5★ review submitted from website — tap to open Review Moderation.'
        : 'New custom web app brief received from leovantagewebstudio.com — tap to view.';
    const alertView = kind === 'review' ? 'reviews' : 'inquiries';

    const res = await triggerLiveNotification(
      {
        id: alertId,
        kind,
        isTest: true,
        title: alertTitle,
        body: alertBody,
        view: alertView,
        actionLabel: kind === 'review' ? 'Review & Approve' : 'Open Brief'
      },
      { persistToCloud: true }
    );

    // Also broadcast a real background Web Push to other closed/locked devices (e.g. PC -> Phone)
    if (pushServerInfo.configured && currentUser) {
      currentUser
        .getIdToken()
        .then((idToken) =>
          dispatchServerBackgroundPush(idToken, {
            mode: 'broadcast',
            kind,
            id: alertId,
            title: alertTitle,
            body: alertBody,
            view: alertView,
            delaySeconds: 0
          })
        )
        .catch(() => {});
    }

    if (perm === 'granted' && notifPrefsRef.current.popupEnabled) {
      if (res?.ok) {
        showToast(`System popup dispatched (${res.method}). Check notification shade!`, 'success');
      } else if (res?.reason) {
        showToast(`OS popup blocked: ${res.reason}`, 'error');
      }
    }
  };

  const handleQuickAdd = (type) => {
    if (type === 'project') {
      setCurrentView('projects');
      setProjectModalOpen(true);
    } else if (type === 'prototype') {
      setCurrentView('prototypes');
      setPrototypeModalOpen(true);
    } else if (type === 'client') {
      setCurrentView('clients');
      setClientModalOpen(true);
    } else if (type === 'invoice') {
      setCurrentView('finance');
      setInvoiceModalOpen(true);
    } else if (type === 'task') {
      setCurrentView('tasks');
      setTaskModalOpen(true);
    }
  };

  // Auth Guard
  if (authLoading) {
    return (
      <div className="auth-page-wrap">
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ width: '32px', height: '32px' }} />
          <p style={{ marginTop: '16px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Initializing LeoVantage Admin OS Security &amp; Authorization...
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser || !isAdmin) {
    return <LoginView />;
  }

  // Split Case Studies and dedicated Prototype Tab projects cleanly
  const caseStudyProjects = projects.filter((p) => p.projectType !== 'prototype');
  const prototypeProjects = projects.filter((p) => p.projectType === 'prototype');

  // Filter lists based on global search if query present
  const term = searchTerm.trim().toLowerCase();
  const searchFilteredProjects = term
    ? caseStudyProjects.filter((p) => p.title?.toLowerCase().includes(term) || p.client?.toLowerCase().includes(term))
    : caseStudyProjects;
  const searchFilteredPrototypes = term
    ? prototypeProjects.filter(
        (p) =>
          p.title?.toLowerCase().includes(term) ||
          (p.description || p.tagline || '').toLowerCase().includes(term) ||
          (p.liveUrl || '').toLowerCase().includes(term)
      )
    : prototypeProjects;
  const searchFilteredInquiries = term
    ? inquiries.filter((i) => i.name?.toLowerCase().includes(term) || i.email?.toLowerCase().includes(term) || i.service?.toLowerCase().includes(term))
    : inquiries;
  const searchFilteredClients = term
    ? clients.filter((c) => c.name?.toLowerCase().includes(term) || c.company?.toLowerCase().includes(term) || c.email?.toLowerCase().includes(term))
    : clients;
  const searchFilteredInvoices = term
    ? invoices.filter((inv) => inv.clientName?.toLowerCase().includes(term) || inv.invoiceNumber?.toLowerCase().includes(term))
    : invoices;

  // Dynamic Sidebar & Mobile Nav Badge Counts
  const counts = {
    unreadNotifications: unreadNotificationsCount,
    newInquiries: inquiries.filter((i) => (i.status || 'New') === 'New').length,
    projects: caseStudyProjects.length,
    prototypes: prototypeProjects.length,
    services: services.length,
    reviews: reviews.length,
    pendingReviews: reviews.filter((r) => (r.status || 'Published') === 'Pending').length,
    clients: clients.length,
    activeProjects: deliveryProjects.filter((d) => d.stage !== 'Launched').length,
    tasks: tasks.filter((t) => t.status !== 'Done').length,
    documents: documents.length,
    pendingInvoices: invoices.filter((i) => i.status === 'Sent' || i.status === 'Draft').length
  };

  const renderActiveView = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <DashboardView
            inquiries={searchFilteredInquiries}
            clients={searchFilteredClients}
            projects={searchFilteredProjects}
            deliveryProjects={deliveryProjects}
            invoices={searchFilteredInvoices}
            tasks={tasks}
            setCurrentView={setCurrentView}
            onQuickAdd={handleQuickAdd}
          />
        );
      case 'notifications':
        return (
          <NotificationsView
            notifications={allNotifications}
            unreadCount={unreadNotificationsCount}
            prefs={notifPrefs}
            permissionStatus={notifPermission}
            swStatus={swStatus}
            pushServerInfo={pushServerInfo}
            pushDevices={pushDevices}
            currentPushEndpoint={currentPushEndpoint}
            pushSyncState={pushSyncState}
            pushTestCountdown={pushTestCountdown}
            onToggleSound={handleToggleSound}
            onTogglePopup={handleTogglePopup}
            onRequestPermission={handleRequestNotifPermission}
            onEnableBackgroundPush={handleEnableBackgroundPush}
            onTestLockScreenPush={handleTestLockScreenPush}
            onTestAlert={handleTestNotificationAlert}
            onOpenNotification={handleOpenNotification}
            onMarkAllRead={handleMarkAllNotificationsRead}
            onClearTests={handleClearTestNotifications}
          />
        );
      case 'hero':
        return <HeroEditorView showToast={showToast} />;
      case 'projects':
        return (
          <ProjectsView
            projects={searchFilteredProjects}
            reviews={reviews}
            showToast={showToast}
            modalOpen={projectModalOpen}
            setModalOpen={setProjectModalOpen}
          />
        );
      case 'prototypes':
        return (
          <PrototypesView
            prototypes={searchFilteredPrototypes}
            showToast={showToast}
            modalOpen={prototypeModalOpen}
            setModalOpen={setPrototypeModalOpen}
          />
        );
      case 'services':
        return (
          <ServicesView
            services={services}
            pricingPackages={pricingPackages}
            showToast={showToast}
          />
        );
      case 'team':
        return <TeamView teamMembers={teamMembers} showToast={showToast} />;
      case 'reviews':
        return <ReviewsView reviews={reviews} showToast={showToast} />;
      case 'faqs':
        return <FaqsView faqs={faqs} processSteps={processSteps} showToast={showToast} />;
      case 'inquiries':
        return (
          <InquiriesView
            inquiries={searchFilteredInquiries}
            showToast={showToast}
            setCurrentView={setCurrentView}
          />
        );
      case 'clients':
        return (
          <ClientsView
            clients={searchFilteredClients}
            showToast={showToast}
            modalOpen={clientModalOpen}
            setModalOpen={setClientModalOpen}
          />
        );
      case 'delivery':
        return (
          <DeliveryView
            deliveryProjects={deliveryProjects}
            clients={clients}
            showToast={showToast}
            modalOpen={false}
            setModalOpen={() => {}}
          />
        );
      case 'tasks':
        return (
          <TasksView
            tasks={tasks}
            clients={clients}
            showToast={showToast}
            modalOpen={taskModalOpen}
            setModalOpen={setTaskModalOpen}
          />
        );
      case 'finance':
        return (
          <FinanceView
            invoices={searchFilteredInvoices}
            expenses={expenses}
            clients={clients}
            showToast={showToast}
            modalOpen={invoiceModalOpen}
            setModalOpen={setInvoiceModalOpen}
          />
        );
      case 'documents':
        return (
          <DocumentsView
            documents={documents}
            clients={clients}
            showToast={showToast}
          />
        );
      case 'notes_calls':
        return (
          <NotesCallsView
            notes={notes}
            callRecords={callRecords}
            showToast={showToast}
          />
        );
      case 'reports':
        return (
          <ReportsView
            inquiries={inquiries}
            clients={clients}
            invoices={invoices}
            deliveryProjects={deliveryProjects}
            tasks={tasks}
          />
        );
      case 'settings':
        return <SettingsView showToast={showToast} />;
      case 'calendar':
        return (
          <DeliveryView
            deliveryProjects={deliveryProjects}
            clients={clients}
            showToast={showToast}
            modalOpen={false}
            setModalOpen={() => {}}
          />
        );
      default:
        return (
          <DashboardView
            inquiries={searchFilteredInquiries}
            clients={searchFilteredClients}
            projects={searchFilteredProjects}
            deliveryProjects={deliveryProjects}
            invoices={searchFilteredInvoices}
            tasks={tasks}
            setCurrentView={setCurrentView}
            onQuickAdd={handleQuickAdd}
          />
        );
    }
  };

  return (
    <div className="app-shell">
      {mobileOpen && (
        <div
          className="mobile-sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <Sidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        counts={counts}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        canInstallPwa={Boolean(deferredInstallPrompt)}
        onInstallPwa={handleInstallPwa}
      />

      <main className="main-wrapper">
        <Topbar
          currentView={currentView}
          setCurrentView={setCurrentView}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          setMobileOpen={setMobileOpen}
          onQuickAdd={handleQuickAdd}
          notifications={allNotifications}
          unreadCount={unreadNotificationsCount}
          soundEnabled={notifPrefs.soundEnabled}
          onToggleSound={handleToggleSound}
          onOpenNotification={handleOpenNotification}
          onMarkAllRead={handleMarkAllNotificationsRead}
        />

        <div className="view-container">
          {renderActiveView()}
        </div>
      </main>

      <MobileBottomNav
        currentView={currentView}
        setCurrentView={setCurrentView}
        counts={counts}
      />

      <LiveAlertPopup
        alerts={activePopups}
        onOpenAlert={handleOpenNotification}
        onDismissAlert={(id) => setActivePopups((prev) => prev.filter((p) => p.id !== id))}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AdminShell />
      </AuthProvider>
    </ThemeProvider>
  );
}
