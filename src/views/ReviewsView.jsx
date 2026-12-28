import React, { useState } from 'react';
import { Star, Plus, RefreshCw } from 'lucide-react';
import Modal from '../components/Modal';
import {
  saveReview,
  updateReviewStatus,
  deleteReview,
  syncDefaultReviewsToFirestore,
  isLegacyPrototypeReview
} from '../services/firestoreService';
import { DEFAULT_WEBSITE_REVIEWS } from '../data/defaultReviews';

/* Custom geometric SVG action icons (no emojis) */
function ApproveActionIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M5.25 8.2L7.1 10.05L10.85 6.1"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RejectActionIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M5.8 5.8L10.2 10.2M10.2 5.8L5.8 10.2"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  );
}

function EditActionIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M9.8 2.9L13.1 6.2M2.75 13.25L3.4 10.1L10.8 2.7C11.2 2.3 11.85 2.3 12.25 2.7L13.3 3.75C13.7 4.15 13.7 4.8 13.3 5.2L5.9 12.6L2.75 13.25Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DeleteActionIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2.75 4.25H13.25M6 4.25V2.8C6 2.52 6.22 2.3 6.5 2.3H9.5C9.78 2.3 10 2.52 10 2.8V4.25M4.4 4.25L5.05 12.7C5.1 13.25 5.56 13.68 6.12 13.68H9.88C10.44 13.68 10.9 13.25 10.95 12.7L11.6 4.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.8 6.9V11M9.2 6.9V11"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function ReviewsView({ reviews = [], showToast }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [formData, setFormData] = useState(getInitialForm());
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');

  function getInitialForm() {
    return {
      id: '',
      name: '',
      role: '',
      initials: '',
      project: '',
      stars: 5,
      quote: '',
      order: 1,
      status: 'Published'
    };
  }

  const pendingReviews = reviews.filter((r) => (r.status || 'Published') === 'Pending');
  const publishedReviews = reviews.filter((r) => (r.status || 'Published') === 'Published');
  const otherReviews = reviews.filter((r) => {
    const st = r.status || 'Published';
    return st === 'Draft' || st === 'Rejected';
  });

  const legacyCount = reviews.filter((r) => isLegacyPrototypeReview(r)).length;
  const existingIds = new Set(reviews.map((r) => String(r.id)));
  const existingNames = new Set(reviews.map((r) => String(r.name || '').trim().toLowerCase()));
  const missingDefaultCount = DEFAULT_WEBSITE_REVIEWS.filter(
    (r) =>
      !existingIds.has(String(r.docId)) &&
      !existingNames.has(String(r.name || '').trim().toLowerCase())
  ).length;
  const needsRealFounderSync = legacyCount > 0 || missingDefaultCount > 0;

  const filteredReviews = reviews.filter((r) => {
    const st = r.status || 'Published';
    if (statusFilter === 'Pending') return st === 'Pending';
    if (statusFilter === 'Published') return st === 'Published';
    if (statusFilter === 'Other') return st === 'Draft' || st === 'Rejected';
    return true;
  });

  const handleOpenCreate = () => {
    setEditingReview(null);
    setFormData({
      ...getInitialForm(),
      order: reviews.length + 1
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (r) => {
    setEditingReview(r);
    setFormData({
      id: r.id || '',
      name: r.name || '',
      role: r.role || '',
      initials: r.initials || '',
      project: r.project || '',
      stars: r.stars || 5,
      quote: r.quote || '',
      order: typeof r.order === 'number' ? r.order : reviews.length + 1,
      status: r.status || 'Published'
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.quote.trim()) {
      showToast('Client name and review description are required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const words = formData.name.trim().split(/\s+/).filter(Boolean);
      const autoInitials =
        words.length >= 2
          ? `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase()
          : formData.name.trim().slice(0, 2).toUpperCase();

      await saveReview({
        id: formData.id || undefined,
        name: formData.name.trim(),
        role: formData.role.trim(),
        initials: (formData.initials || autoInitials).trim().toUpperCase().slice(0, 6),
        project: formData.project.trim().toUpperCase(),
        stars: Math.min(5, Math.max(1, parseInt(formData.stars, 10) || 5)),
        quote: formData.quote.trim(),
        order: Number.isFinite(Number(formData.order)) ? parseInt(formData.order, 10) : 1,
        status: formData.status
      });

      showToast(`Review from "${formData.name}" saved.`, 'success');
      setModalOpen(false);
    } catch (err) {
      showToast(err.message || 'Failed to save review.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async (r) => {
    try {
      const nextOrder = typeof r.order === 'number' ? r.order : 0;
      await updateReviewStatus(r.id, 'Published', { order: nextOrder });
      showToast(`Approved & published review from "${r.name}" to website.`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to approve review.', 'error');
    }
  };

  const handleReject = async (r) => {
    try {
      await updateReviewStatus(r.id, 'Rejected');
      showToast(`Moved review from "${r.name}" to Rejected.`, 'info');
    } catch (err) {
      showToast(err.message || 'Failed to reject review.', 'error');
    }
  };

  const handleSyncDefaultReviews = async (cleanLegacy = true) => {
    if (
      cleanLegacy &&
      legacyCount > 0 &&
      !window.confirm(
        `Remove ${legacyCount} old prototype review(s) (e.g. Anand Kapoor) and sync all ${DEFAULT_WEBSITE_REVIEWS.length} real founder reviews into Firebase Firestore?`
      )
    ) {
      return;
    }
    setSyncing(true);
    try {
      const { createdCount, removedCount } = await syncDefaultReviewsToFirestore(
        DEFAULT_WEBSITE_REVIEWS,
        reviews,
        cleanLegacy
      );
      if (removedCount > 0 || createdCount > 0) {
        showToast(
          `Synced ${createdCount} real founder reviews${removedCount > 0 ? ` & removed ${removedCount} old prototype review(s)` : ''}!`,
          'success'
        );
      } else {
        showToast('All real founder reviews are already synced cleanly in Firebase.', 'info');
      }
    } catch (err) {
      showToast(err.message || 'Failed to sync reviews.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleDelete = async (r) => {
    if (!window.confirm(`Delete review from "${r.name}"?`)) return;
    try {
      await deleteReview(r.id);
      showToast('Review deleted.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to delete review.', 'error');
    }
  };

  return (
    <div className="view-section">
      <div className="page-header">
        <div>
          <h1 className="page-header-title">Client Reviews &amp; Moderation</h1>
          <p className="page-header-subtitle">
            Approve client submissions, edit ratings &amp; quotes, and manage live website testimonials from Firebase
          </p>
        </div>
        <div className="page-header-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {needsRealFounderSync && (
            <button
              className="btn btn-navy btn-sm"
              onClick={() => handleSyncDefaultReviews(true)}
              disabled={syncing}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <RefreshCw size={14} />
              <span>
                {syncing
                  ? 'Syncing...'
                  : legacyCount > 0
                    ? `Clean ${legacyCount} Prototype & Sync ${DEFAULT_WEBSITE_REVIEWS.length} Real Reviews`
                    : `Sync ${missingDefaultCount} Real Founder Reviews`}
              </span>
            </button>
          )}
          <button
            className="btn btn-lime btn-sm"
            onClick={handleOpenCreate}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Plus size={14} />
            <span>Add Client Review</span>
          </button>
        </div>
      </div>

      {/* Legacy Prototype Reviews Cleanup Banner */}
      {legacyCount > 0 && (
        <div
          className="card"
          style={{
            marginBottom: '16px',
            padding: '14px 18px',
            borderColor: 'var(--status-amber)',
            background: 'var(--status-amber-bg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ fontSize: '0.84rem', color: 'var(--text-main)' }}>
            <strong>{legacyCount} Old Prototype Review(s) Found in Firebase:</strong>{' '}
            Click to permanently remove demo entries (Anand Kapoor, Vikram Joshi, Hisaab, etc.) and sync your{' '}
            <strong>{DEFAULT_WEBSITE_REVIEWS.length} real founder reviews</strong> (4.8★ genuine mix) live to the website &amp; homepage marquee.
          </div>
          <button
            className="btn btn-navy btn-sm"
            onClick={() => handleSyncDefaultReviews(true)}
            disabled={syncing}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}
          >
            <RefreshCw size={14} />
            <span>
              {syncing
                ? 'Cleaning & Syncing...'
                : `Replace ${legacyCount} Old with ${DEFAULT_WEBSITE_REVIEWS.length} Real Reviews`}
            </span>
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        <button
          type="button"
          className={`btn btn-sm ${statusFilter === 'All' ? 'btn-navy' : 'btn-outline'}`}
          onClick={() => setStatusFilter('All')}
        >
          All Reviews ({reviews.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${statusFilter === 'Pending' ? 'btn-navy' : 'btn-outline'}`}
          onClick={() => setStatusFilter('Pending')}
          style={
            pendingReviews.length > 0 && statusFilter !== 'Pending'
              ? { borderColor: 'var(--status-amber)', color: 'var(--status-amber)' }
              : undefined
          }
        >
          Pending Approval ({pendingReviews.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${statusFilter === 'Published' ? 'btn-navy' : 'btn-outline'}`}
          onClick={() => setStatusFilter('Published')}
        >
          Published ({publishedReviews.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${statusFilter === 'Other' ? 'btn-navy' : 'btn-outline'}`}
          onClick={() => setStatusFilter('Other')}
        >
          Draft / Rejected ({otherReviews.length})
        </button>
      </div>

      <div className={filteredReviews.length === 0 ? 'card' : 'card reviews-table-card'}>
        {filteredReviews.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon-wrap">
              <Star size={22} />
            </div>
            <div className="empty-state-title">
              {reviews.length === 0
                ? 'No reviews in Firebase yet'
                : `No reviews in "${statusFilter}" filter`}
            </div>
            <p className="empty-state-desc">
              {reviews.length === 0
                ? 'Add verified feedback from real clients here or share your /reviews#write-review link.'
                : 'Try switching tabs or wait for new client submissions.'}
            </p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {missingDefaultCount > 0 && (
                <button
                  className="btn btn-navy btn-sm"
                  onClick={handleSyncDefaultReviews}
                  disabled={syncing}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <RefreshCw size={14} />
                  <span>{syncing ? 'Importing...' : `Import ${missingDefaultCount} Existing Reviews`}</span>
                </button>
              )}
              <button
                className="btn btn-lime btn-sm"
                onClick={handleOpenCreate}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Plus size={14} />
                <span>Add Client Review</span>
              </button>
            </div>
          </div>
        ) : (
          <>
          <div className="reviews-table-wrap desktop-table-only">
            <table className="data-table reviews-table">
              <colgroup>
                <col className="col-review-client" />
                <col className="col-review-role" />
                <col className="col-review-project" />
                <col className="col-review-rating" />
                <col className="col-review-quote" />
                <col className="col-review-status" />
                <col className="col-review-actions" />
              </colgroup>
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Role / Business</th>
                  <th>Project</th>
                  <th>Rating</th>
                  <th>Review Description</th>
                  <th>Status</th>
                  <th className="reviews-actions-th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredReviews.map((r) => {
                  const status = r.status || 'Published';
                  return (
                    <tr key={r.id}>
                      <td data-label="Client">
                        <div className="td-primary review-client-cell">
                          <div className="admin-avatar review-client-avatar">
                            {r.initials || 'C'}
                          </div>
                          <div className="review-client-meta">
                            <div className="review-client-name">{r.name}</div>
                            {r.source === 'Website Review Form' && (
                              <span className="review-client-sub">Client Submission</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td data-label="Role / Business">
                        <div className="review-cell-text">{r.role}</div>
                      </td>
                      <td data-label="Project">
                        <div className="review-project-text">{r.project}</div>
                      </td>
                      <td data-label="Rating">
                        <div className="review-rating-cell">
                          <div className="review-stars-row">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                size={11}
                                fill={i < (r.stars || 5) ? 'var(--status-amber)' : 'none'}
                                color={i < (r.stars || 5) ? 'var(--status-amber)' : 'var(--text-muted)'}
                                strokeWidth={1.5}
                              />
                            ))}
                          </div>
                          <span className="review-rating-num">{r.stars || 5}.0</span>
                        </div>
                      </td>
                      <td data-label="Review Description">
                        <div className="review-quote-snippet" title={r.quote || ''}>
                          {r.quote || ''}
                        </div>
                      </td>
                      <td data-label="Status">
                        <span className={`badge badge-${status.toLowerCase()}`}>
                          {status}
                        </span>
                      </td>
                      <td data-label="Actions" className="review-actions-cell">
                        <div className="review-actions-group">
                          {status !== 'Published' && (
                            <button
                              type="button"
                              className="review-icon-btn review-icon-btn-approve"
                              onClick={() => handleApprove(r)}
                              title="Approve & Publish"
                              aria-label={`Approve review from ${r.name}`}
                            >
                              <ApproveActionIcon />
                            </button>
                          )}
                          {status === 'Pending' && (
                            <button
                              type="button"
                              className="review-icon-btn review-icon-btn-reject"
                              onClick={() => handleReject(r)}
                              title="Reject Submission"
                              aria-label={`Reject review from ${r.name}`}
                            >
                              <RejectActionIcon />
                            </button>
                          )}
                          <button
                            type="button"
                            className="review-icon-btn review-icon-btn-edit"
                            onClick={() => handleOpenEdit(r)}
                            title="Edit Review"
                            aria-label={`Edit review from ${r.name}`}
                          >
                            <EditActionIcon />
                          </button>
                          <button
                            type="button"
                            className="review-icon-btn review-icon-btn-delete"
                            onClick={() => handleDelete(r)}
                            title="Delete Review"
                            aria-label={`Delete review from ${r.name}`}
                          >
                            <DeleteActionIcon />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Dedicated Mobile Phone Review Moderation Cards */}
          <div className="mobile-record-list mobile-cards-only">
            {filteredReviews.map((r) => {
              const status = r.status || 'Published';
              return (
                <article key={r.id} className="mobile-record-card is-padded">
                  <div className="mobile-record-head">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                      <div className="admin-avatar review-client-avatar" style={{ flexShrink: 0 }}>
                        {r.initials || 'C'}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <h3 className="mobile-record-title">{r.name}</h3>
                        <div className="mobile-record-sub">{r.role || 'Verified Client'}</div>
                      </div>
                    </div>
                    <span className={`badge badge-${status.toLowerCase()}`} style={{ flexShrink: 0 }}>
                      {status}
                    </span>
                  </div>

                  <div className="mobile-record-chips">
                    <span className="mobile-meta-chip is-stars">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={11}
                          fill={i < (r.stars || 5) ? 'var(--status-amber)' : 'none'}
                          color={i < (r.stars || 5) ? 'var(--status-amber)' : 'var(--text-muted)'}
                          strokeWidth={1.6}
                        />
                      ))}
                      <strong>{r.stars || 5}.0</strong>
                    </span>
                    {r.project && <span className="mobile-meta-chip">{r.project}</span>}
                    {r.source === 'Website Review Form' && (
                      <span className="mobile-meta-chip is-highlight">Website Submission</span>
                    )}
                  </div>

                  <blockquote className="mobile-review-quote">
                    {r.quote || ''}
                  </blockquote>

                  <div className="mobile-record-actions">
                    {status !== 'Published' && (
                      <button
                        type="button"
                        className="btn btn-lime btn-sm"
                        style={{ flex: '1 1 120px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}
                        onClick={() => handleApprove(r)}
                      >
                        <ApproveActionIcon />
                        <span>Approve</span>
                      </button>
                    )}
                    {status === 'Pending' && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                        onClick={() => handleReject(r)}
                      >
                        <RejectActionIcon />
                        <span>Reject</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-navy btn-sm"
                      style={{ flex: status === 'Published' ? 1 : undefined, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}
                      onClick={() => handleOpenEdit(r)}
                    >
                      <EditActionIcon />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => handleDelete(r)}
                      aria-label={`Delete review from ${r.name}`}
                    >
                      <DeleteActionIcon />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          </>
        )}
      </div>

      {/* Review Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingReview ? `Edit Review: ${editingReview.name}` : 'Add Client Review'}
        maxWidth="620px"
        footer={
          <>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn-lime btn-sm" onClick={handleSave} disabled={saving}>
              <span>{saving ? 'Saving...' : 'Save Review'}</span>
            </button>
          </>
        }
      >
        <form onSubmit={handleSave}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="revName">Client Contact Name *</label>
              <input
                type="text"
                id="revName"
                className="form-control"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Verified Client Name"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="revRole">Role &amp; Business / Organization</label>
              <input
                type="text"
                id="revRole"
                className="form-control"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                placeholder="e.g. Director, Patel Institute Dongargaon"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="revProject">Associated Project Name</label>
              <input
                type="text"
                id="revProject"
                className="form-control"
                value={formData.project}
                onChange={(e) => setFormData({ ...formData, project: e.target.value })}
                placeholder="e.g. pid-education or PATEL INSTITUTE"
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="revStars">Star Rating (1–5)</label>
              <select
                id="revStars"
                className="form-control"
                value={formData.stars}
                onChange={(e) => setFormData({ ...formData, stars: e.target.value })}
              >
                <option value="5">5 Stars (Exceptional)</option>
                <option value="4">4 Stars (Very Good)</option>
                <option value="3">3 Stars (Good)</option>
                <option value="2">2 Stars (Fair)</option>
                <option value="1">1 Star (Needs Work)</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="revInitials">Avatar Initials</label>
              <input
                type="text"
                id="revInitials"
                className="form-control"
                value={formData.initials}
                onChange={(e) => setFormData({ ...formData, initials: e.target.value })}
                placeholder="Auto from name if blank"
                maxLength={6}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="revOrder">Display Order</label>
              <input
                type="number"
                id="revOrder"
                className="form-control"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                min={0}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="revQuote">Review Description *</label>
              <textarea
                id="revQuote"
                className="form-control"
                rows="4"
                value={formData.quote}
                onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                placeholder='"Enter genuine feedback from the client..."'
                required
              />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="revStatus">Publication Status</label>
            <select
              id="revStatus"
              className="form-control"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="Pending">Pending (Awaiting Approval)</option>
              <option value="Published">Published (Visible on Website)</option>
              <option value="Draft">Draft (Hidden)</option>
              <option value="Rejected">Rejected (Hidden)</option>
            </select>
          </div>
        </form>
      </Modal>
    </div>
  );
}
