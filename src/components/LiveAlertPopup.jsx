import React from 'react';
import { Inbox, Star, RefreshCw, X, ArrowRight } from 'lucide-react';

/**
 * Floating real-time in-app popup alert banner (works cleanly on both Phone & PC).
 */
export default function LiveAlertPopup({ alerts = [], onOpenAlert, onDismissAlert }) {
  if (!alerts.length) return null;

  return (
    <div className="live-alert-stack" role="region" aria-live="polite" aria-label="Live Studio Notifications">
      {alerts.map((alert) => {
        const Icon =
          alert.kind === 'review' ? Star : alert.kind === 'update' ? RefreshCw : Inbox;
        const toneClass =
          alert.kind === 'review'
            ? 'is-review'
            : alert.kind === 'update'
              ? 'is-update'
              : 'is-inquiry';

        return (
          <div key={alert.id} className={`live-alert-card ${toneClass}`}>
            <div className="live-alert-icon">
              <Icon size={16} />
            </div>
            <div className="live-alert-content">
              <div className="live-alert-top">
                <span className="live-alert-kicker">
                  {alert.kind === 'review'
                    ? 'New Review Pending'
                    : alert.kind === 'update'
                      ? 'Website Sync Update'
                      : 'New Website Inquiry'}
                </span>
                <button
                  type="button"
                  className="live-alert-close"
                  onClick={() => onDismissAlert(alert.id)}
                  aria-label="Dismiss alert"
                >
                  <X size={14} />
                </button>
              </div>
              <div className="live-alert-title">{alert.title}</div>
              {alert.body && <div className="live-alert-body">{alert.body}</div>}
              <div className="live-alert-actions">
                <button
                  type="button"
                  className="live-alert-cta"
                  onClick={() => onOpenAlert(alert)}
                >
                  <span>{alert.actionLabel || 'Open Section'}</span>
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
