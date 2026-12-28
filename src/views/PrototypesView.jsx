import React, { useState, useEffect } from 'react';
import {
  FlaskConical,
  Plus,
  ExternalLink,
  Upload,
  Image as ImageIcon,
  SlidersHorizontal,
  RefreshCw,
  Link2,
  Eye,
  Trash2,
  Edit3
} from 'lucide-react';
import Modal from '../components/Modal';
import {
  savePrototypeProject,
  deletePrototypeProject,
  getWorkSectionConfig,
  updateWorkSectionConfig
} from '../services/firestoreService';
import { uploadImageToCloudinary } from '../services/cloudinaryService';
import { DEFAULT_WORK_SECTION } from '../data/defaultWorkSection';

const WEBSITE_BASE = (import.meta.env.VITE_PUBLIC_SITE_URL || 'https://www.leovantagewebstudio.com').replace(
  /\/+$/,
  ''
);

export default function PrototypesView({
  prototypes = [],
  showToast,
  modalOpen,
  setModalOpen
}) {
  const [filter, setFilter] = useState('all');
  const [editingProto, setEditingProto] = useState(null);
  const [formData, setFormData] = useState(getInitialForm(prototypes.length));
  const [saving, setSaving] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);

  // Prototype Tab Global Settings (synced to site_settings/general -> workSection)
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sectionConfig, setSectionConfig] = useState(DEFAULT_WORK_SECTION);
  const [savingSettings, setSavingSettings] = useState(false);
  const [syncingSettings, setSyncingSettings] = useState(false);

  useEffect(() => {
    let active = true;
    getWorkSectionConfig(DEFAULT_WORK_SECTION)
      .then((cfg) => {
        if (active && cfg) setSectionConfig({ ...DEFAULT_WORK_SECTION, ...cfg });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  function getInitialForm(currentCount = 0) {
    return {
      id: '',
      title: '',
      description: '',
      coverImage: '',
      liveUrl: '',
      ctaLabel: '',
      order: currentCount + 1,
      status: 'Published'
    };
  }

  const handleOpenCreate = () => {
    setEditingProto(null);
    setFormData(getInitialForm(prototypes.length));
    setModalOpen(true);
  };

  const handleOpenEdit = (proto) => {
    setEditingProto(proto);
    setFormData({
      id: proto.id || '',
      title: proto.title || '',
      description: proto.description || proto.tagline || '',
      coverImage: proto.coverImage || proto.image || '',
      liveUrl: proto.liveUrl || '',
      ctaLabel: proto.ctaLabel || '',
      order: typeof proto.order === 'number' ? proto.order : 1,
      status: proto.status || 'Published'
    });
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleThumbnailUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    try {
      const slug = formData.id || formData.title || 'prototype';
      const { url } = await uploadImageToCloudinary(file, `prototypes/${slug}`);
      setFormData((prev) => ({ ...prev, coverImage: url }));
      showToast('Prototype thumbnail uploaded to Cloudinary!', 'success');
    } catch (err) {
      showToast(err.message || 'Cloudinary upload failed.', 'error');
    } finally {
      setUploadingThumb(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showToast('Prototype title is required.', 'error');
      return;
    }
    if (!formData.description.trim()) {
      showToast('Short description is required.', 'error');
      return;
    }
    if (formData.liveUrl.trim() && !/^https?:\/\//i.test(formData.liveUrl.trim())) {
      showToast('Live Website / App URL must start with https:// or http://', 'error');
      return;
    }

    setSaving(true);
    try {
      await savePrototypeProject({
        id: formData.id || undefined,
        preserveCreatedAt: !!editingProto,
        title: formData.title.trim(),
        description: formData.description.trim(),
        coverImage: formData.coverImage.trim(),
        liveUrl: formData.liveUrl.trim(),
        ctaLabel: formData.ctaLabel.trim(),
        order: Number.isFinite(Number(formData.order)) ? parseInt(formData.order, 10) : 1,
        status: formData.status
      });
      showToast(`Prototype "${formData.title.trim()}" saved & synced live to Firebase!`, 'success');
      setModalOpen(false);
    } catch (err) {
      console.error('Error saving prototype:', err);
      showToast(err.message || 'Failed to save prototype project.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (proto) => {
    try {
      const nextStatus = proto.status === 'Published' ? 'Draft' : 'Published';
      await savePrototypeProject({
        ...proto,
        preserveCreatedAt: true,
        status: nextStatus
      });
      showToast(`Prototype "${proto.title}" set to ${nextStatus}.`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update prototype status.', 'error');
    }
  };

  const handleDelete = async (proto) => {
    if (!window.confirm(`Permanently delete prototype "${proto.title}"?`)) return;
    try {
      await deletePrototypeProject(proto.id);
      showToast(`Prototype "${proto.title}" deleted.`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to delete prototype.', 'error');
    }
  };

  const handleSaveTabSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const latest = await getWorkSectionConfig(DEFAULT_WORK_SECTION);
      const merged = {
        ...DEFAULT_WORK_SECTION,
        ...latest,
        prototypeTabVisible: sectionConfig.prototypeTabVisible !== false,
        prototypeTabLabel: (sectionConfig.prototypeTabLabel || 'Prototypes').trim() || 'Prototypes',
        prototypeCtaLabel: (sectionConfig.prototypeCtaLabel || 'View Prototype').trim() || 'View Prototype',
        prototypeTabIntro: (sectionConfig.prototypeTabIntro || '').trim(),
        prototypeEmptyText: (sectionConfig.prototypeEmptyText || '').trim()
      };
      await updateWorkSectionConfig(merged);
      setSectionConfig(merged);
      showToast('Prototype Tab settings saved & synced live to Website!', 'success');
      setSettingsOpen(false);
    } catch (err) {
      showToast(err.message || 'Failed to save Prototype Tab settings.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleQuickSyncTabConfig = async () => {
    setSyncingSettings(true);
    try {
      const latest = await getWorkSectionConfig(DEFAULT_WORK_SECTION);
      const merged = {
        ...DEFAULT_WORK_SECTION,
        ...latest,
        prototypeTabVisible: sectionConfig.prototypeTabVisible !== false,
        prototypeTabLabel: (sectionConfig.prototypeTabLabel || 'Prototypes').trim() || 'Prototypes',
        prototypeCtaLabel: (sectionConfig.prototypeCtaLabel || 'View Prototype').trim() || 'View Prototype',
        prototypeTabIntro: (sectionConfig.prototypeTabIntro || '').trim(),
        prototypeEmptyText: (sectionConfig.prototypeEmptyText || '').trim()
      };
      await updateWorkSectionConfig(merged);
      setSectionConfig(merged);
      showToast('Prototype Tab settings & live Firebase feed synced!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to sync Prototype Tab settings.', 'error');
    } finally {
      setSyncingSettings(false);
    }
  };

  const filteredPrototypes = prototypes.filter((p) => {
    if (filter === 'published') return (p.status || 'Published') === 'Published';
    if (filter === 'draft') return p.status === 'Draft';
    return true;
  });

  const publishedCount = prototypes.filter((p) => (p.status || 'Published') === 'Published').length;
  const draftCount = prototypes.filter((p) => p.status === 'Draft').length;
  const previewBtnLabel =
    formData.ctaLabel.trim() || sectionConfig.prototypeCtaLabel || 'View Prototype';

  return (
    <div className="view-section">
      <div className="page-header">
        <div>
          <h1 className="page-header-title">Prototype Projects</h1>
          <p className="page-header-subtitle">
            Dedicated <strong>{sectionConfig.prototypeTabLabel || 'Prototypes'}</strong> tab on /work — strictly hidden from &quot;All Work&quot;. Each card shows only thumbnail, title, description &amp; live view button.
          </p>
        </div>

        <div className="page-header-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <a
            href={`${WEBSITE_BASE}/work?tab=prototypes`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <ExternalLink size={14} />
            <span>Open Live Tab</span>
          </a>

          <button
            className="btn btn-outline btn-sm"
            onClick={() => setSettingsOpen(true)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <SlidersHorizontal size={14} />
            <span>Tab Settings</span>
          </button>

          <button
            className="btn btn-navy btn-sm"
            onClick={handleQuickSyncTabConfig}
            disabled={syncingSettings}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            title="Sync Prototype Tab configuration to live Firebase site_settings"
          >
            <RefreshCw size={14} />
            <span>{syncingSettings ? 'Syncing...' : 'Sync Settings'}</span>
          </button>

          <button
            className="btn btn-lime btn-sm"
            onClick={handleOpenCreate}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Plus size={14} />
            <span>Add Prototype</span>
          </button>
        </div>
      </div>

      {/* Status Summary Strip */}
      <div
        className="card"
        style={{
          marginBottom: '16px',
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', fontSize: '0.84rem' }}>
          <span
            className={`badge ${sectionConfig.prototypeTabVisible !== false ? 'badge-published' : 'badge-draft'}`}
          >
            Tab {sectionConfig.prototypeTabVisible !== false ? 'Visible' : 'Hidden'} on /work
          </span>
          <span style={{ color: 'var(--text-secondary)' }}>
            Tab Name: <strong style={{ color: 'var(--text-main)' }}>{sectionConfig.prototypeTabLabel || 'Prototypes'}</strong>
          </span>
          <span style={{ color: 'var(--text-secondary)' }}>
            Default Button: <strong style={{ color: 'var(--text-main)' }}>{sectionConfig.prototypeCtaLabel || 'View Prototype'} ↗</strong>
          </span>
          <span style={{ color: 'var(--text-secondary)' }}>
            Isolation: <strong style={{ color: 'var(--text-main)' }}>Excluded from All Work ✓</strong>
          </span>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => setSettingsOpen(true)}
          style={{ fontSize: '0.76rem' }}
        >
          Configure Tab
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="filter-bar">
        <div className="filter-tabs">
          {[
            { id: 'all', label: `All (${prototypes.length})` },
            { id: 'published', label: `Published (${publishedCount})` },
            { id: 'draft', label: `Drafts (${draftCount})` }
          ].map((tab) => (
            <button
              key={tab.id}
              className={`filter-tab ${filter === tab.id ? 'active' : ''}`}
              onClick={() => setFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Prototypes Table */}
      <div className="card">
        {filteredPrototypes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon-wrap">
              <FlaskConical size={22} />
            </div>
            <div className="empty-state-title">
              {prototypes.length === 0 ? 'No prototype projects added yet' : 'No matching prototypes'}
            </div>
            <p className="empty-state-desc">
              {prototypes.length === 0
                ? 'Add your first prototype project with a thumbnail, title, description, and live website/app URL. It will sync directly into the Prototypes tab without appearing in All Work.'
                : 'Switch filter tabs or add a new prototype project.'}
            </p>
            <button
              className="btn btn-lime btn-sm"
              onClick={handleOpenCreate}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <Plus size={14} />
              <span>Add First Prototype</span>
            </button>
          </div>
        ) : (
          <>
          <div className="table-container desktop-table-only" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Thumbnail &amp; Title</th>
                  <th>Description</th>
                  <th>Preview Link &amp; CTA</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPrototypes.map((proto) => {
                  const thumb = proto.coverImage || proto.image || '';
                  const desc = proto.description || proto.tagline || '';
                  const btnText = proto.ctaLabel || sectionConfig.prototypeCtaLabel || 'View Prototype';

                  return (
                    <tr key={proto.id}>
                      <td style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>#{proto.order ?? 1}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {thumb ? (
                            <img
                              src={thumb}
                              alt=""
                              style={{
                                width: '64px',
                                height: '40px',
                                objectFit: 'cover',
                                borderRadius: '6px',
                                border: '1px solid var(--border-subtle)',
                                flexShrink: 0
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '64px',
                                height: '40px',
                                borderRadius: '6px',
                                background: 'var(--bg-card-muted)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'var(--text-muted)',
                                flexShrink: 0
                              }}
                            >
                              <ImageIcon size={15} />
                            </div>
                          )}
                          <div>
                            <div className="td-primary">{proto.title}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                              ID: {proto.id}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ maxWidth: '280px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        <div
                          style={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                          }}
                        >
                          {desc || '—'}
                        </div>
                      </td>
                      <td style={{ fontSize: '0.76rem' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '2px' }}>
                          Button: {btnText} ↗
                        </div>
                        {proto.liveUrl ? (
                          <a
                            href={proto.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: 'var(--status-blue)', textDecoration: 'underline', wordBreak: 'break-all' }}
                          >
                            {proto.liveUrl}
                          </a>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>No preview URL set</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge badge-${(proto.status || 'published').toLowerCase()}`}>
                          {proto.status || 'Published'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                          {proto.liveUrl && (
                            <a
                              href={proto.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-outline btn-sm"
                              style={{ padding: '4px 8px', fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                              title="Open prototype URL"
                            >
                              <ExternalLink size={12} />
                              <span>Open</span>
                            </a>
                          )}
                          <button
                            className="btn btn-outline btn-sm"
                            style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                            onClick={() => handleTogglePublish(proto)}
                          >
                            {proto.status === 'Published' ? 'Unpublish' : 'Publish'}
                          </button>
                          <button
                            className="btn btn-navy btn-sm"
                            style={{ padding: '4px 8px', fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                            onClick={() => handleOpenEdit(proto)}
                          >
                            <Edit3 size={12} />
                            <span>Edit</span>
                          </button>
                          <button
                            className="btn btn-danger-outline btn-sm"
                            style={{ padding: '4px 8px', fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                            onClick={() => handleDelete(proto)}
                          >
                            <Trash2 size={12} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Phone Prototype Cards */}
          <div className="mobile-record-list mobile-cards-only">
            {filteredPrototypes.map((proto) => {
              const thumb = proto.coverImage || proto.image || '';
              const desc = proto.description || proto.tagline || '';
              const btnText = proto.ctaLabel || sectionConfig.prototypeCtaLabel || 'View Prototype';
              return (
                <article key={proto.id} className="mobile-record-card">
                  <div className="mobile-record-media">
                    {thumb ? (
                      <img src={thumb} alt={proto.title} loading="lazy" />
                    ) : (
                      <div className="mobile-record-media-fallback">
                        <ImageIcon size={22} />
                      </div>
                    )}
                    <div className="mobile-record-media-badges">
                      <span className="mobile-media-pill">#{proto.order ?? 1} · Prototype</span>
                      <span className={`badge badge-${(proto.status || 'published').toLowerCase()}`}>
                        {proto.status || 'Published'}
                      </span>
                    </div>
                  </div>
                  <div className="mobile-record-body">
                    <h3 className="mobile-record-title">{proto.title}</h3>
                    {desc && <p className="mobile-record-desc">{desc}</p>}
                    <div className="mobile-record-chips">
                      <span className="mobile-meta-chip">Button: {btnText} ↗</span>
                      {proto.liveUrl && (
                        <a
                          href={proto.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mobile-meta-chip is-link"
                        >
                          Open Preview ↗
                        </a>
                      )}
                    </div>
                    <div className="mobile-record-actions">
                      <button
                        type="button"
                        className="btn btn-navy btn-sm"
                        style={{ flex: '1 1 100px' }}
                        onClick={() => handleOpenEdit(proto)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleTogglePublish(proto)}
                      >
                        {proto.status === 'Published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => handleDelete(proto)}
                        aria-label={`Delete ${proto.title}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          </>
        )}
      </div>

      {/* CREATE / EDIT PROTOTYPE MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProto ? `Edit Prototype: ${editingProto.title}` : 'Add Prototype Project'}
        subtitle="Shows ONLY inside the Prototypes tab on /work (never inside All Work)."
        maxWidth="780px"
        bodyClassName="modal-body-tinted"
        footer={
          <div className="editor-footer-bar">
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Real-time Firebase sync • Excluded from All Work
            </span>
            <div className="editor-footer-actions">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-lime btn-sm"
                onClick={handleSave}
                disabled={saving || uploadingThumb}
              >
                <span>{saving ? 'Saving Live...' : editingProto ? 'Update Prototype' : 'Save & Publish'}</span>
              </button>
            </div>
          </div>
        }
      >
        <form onSubmit={handleSave} className="editor-sections-stack">
          {/* Live Website Card Preview */}
          <div className="editor-section-card">
            <div className="editor-section-head">
              <div className="editor-section-head-left">
                <span className="editor-section-icon"><Eye size={15} /></span>
                <div>
                  <div className="editor-section-title">Live Website Card Preview</div>
                  <div className="editor-section-desc">Exact single-card layout visitors see inside the Prototypes tab</div>
                </div>
              </div>
            </div>

            <div
              style={{
                maxWidth: '330px',
                margin: '0 auto',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '14px',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  aspectRatio: '16 / 10',
                  background: '#0F172A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  borderBottom: '1px solid var(--border-subtle)'
                }}
              >
                {formData.coverImage ? (
                  <img
                    src={formData.coverImage}
                    alt="Prototype preview"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <div style={{ textAlign: 'center', color: '#94A3B8', fontSize: '0.78rem' }}>
                    <ImageIcon size={22} style={{ margin: '0 auto 6px', opacity: 0.7 }} />
                    <div>16:10 Thumbnail Preview</div>
                  </div>
                )}
              </div>
              <div style={{ padding: '14px 16px 16px' }}>
                <div style={{ fontWeight: 800, fontSize: '0.96rem', color: 'var(--text-main)', marginBottom: '6px' }}>
                  {formData.title.trim() || 'Prototype Project Title'}
                </div>
                <div
                  style={{
                    fontSize: '0.78rem',
                    lineHeight: 1.5,
                    color: 'var(--text-secondary)',
                    marginBottom: '14px',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}
                >
                  {formData.description.trim() || 'Short clear description explaining what visitors can preview in this prototype.'}
                </div>
                <div
                  style={{
                    width: '100%',
                    padding: '9px 14px',
                    borderRadius: '999px',
                    background: '#0F172A',
                    color: '#FFFFFF',
                    textAlign: 'center',
                    fontSize: '0.76rem',
                    fontWeight: 700
                  }}
                >
                  {previewBtnLabel} ↗
                </div>
              </div>
            </div>
          </div>

          {/* Thumbnail Upload + URL */}
          <div className="editor-section-card">
            <div className="editor-section-head">
              <div className="editor-section-head-left">
                <span className="editor-section-icon"><ImageIcon size={15} /></span>
                <div>
                  <div className="editor-section-title">Thumbnail Image</div>
                  <div className="editor-section-desc">Upload directly to Cloudinary (16:10 recommended) or paste an image URL</div>
                </div>
              </div>
              <label
                className="btn btn-navy btn-sm"
                style={{ cursor: uploadingThumb ? 'wait' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Upload size={13} />
                <span>{uploadingThumb ? 'Uploading...' : 'Upload to Cloudinary'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailUpload}
                  disabled={uploadingThumb}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="protoCoverImage">Thumbnail URL</label>
              <input
                id="protoCoverImage"
                name="coverImage"
                type="text"
                className="form-control"
                value={formData.coverImage}
                onChange={handleChange}
                placeholder="https://res.cloudinary.com/... or /images/..."
              />
            </div>
          </div>

          {/* Core Prototype Details */}
          <div className="editor-section-card">
            <div className="editor-section-head">
              <div className="editor-section-head-left">
                <span className="editor-section-icon"><Link2 size={15} /></span>
                <div>
                  <div className="editor-section-title">Title, Description &amp; View Link</div>
                  <div className="editor-section-desc">Displayed directly on the prototype card with one button to open the live demo</div>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="protoTitle">Project Title *</label>
              <input
                id="protoTitle"
                name="title"
                type="text"
                required
                className="form-control"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. FinTrack AI SaaS Dashboard Prototype"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="protoDesc">Description *</label>
              <textarea
                id="protoDesc"
                name="description"
                rows="3"
                required
                className="form-control"
                value={formData.description}
                onChange={handleChange}
                placeholder="Write 1–3 concise lines about this website or app prototype..."
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="protoLiveUrl">Prototype Website / App View URL *</label>
              <input
                id="protoLiveUrl"
                name="liveUrl"
                type="url"
                className="form-control"
                value={formData.liveUrl}
                onChange={handleChange}
                placeholder="https://your-prototype-demo.vercel.app"
              />
            </div>

            <div className="form-row-3">
              <div className="form-group">
                <label className="form-label" htmlFor="protoCtaLabel">Button Label (Optional)</label>
                <input
                  id="protoCtaLabel"
                  name="ctaLabel"
                  type="text"
                  className="form-control"
                  value={formData.ctaLabel}
                  onChange={handleChange}
                  placeholder={sectionConfig.prototypeCtaLabel || 'View Prototype'}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="protoOrder">Display Order</label>
                <input
                  id="protoOrder"
                  name="order"
                  type="number"
                  min={1}
                  className="form-control"
                  value={formData.order}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="protoStatus">Visibility Status</label>
                <select
                  id="protoStatus"
                  name="status"
                  className="form-control"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Published">Published (Live on Website)</option>
                  <option value="Draft">Draft (Hidden)</option>
                </select>
              </div>
            </div>
          </div>
        </form>
      </Modal>

      {/* PROTOTYPE TAB SETTINGS MODAL */}
      <Modal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        title="Prototype Tab Settings"
        subtitle="Saved live to Firestore (site_settings/general) — controls how the Prototypes tab appears on /work."
        maxWidth="660px"
        bodyClassName="modal-body-tinted"
        footer={
          <div className="editor-footer-bar">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() =>
                setSectionConfig((prev) => ({
                  ...prev,
                  prototypeTabVisible: DEFAULT_WORK_SECTION.prototypeTabVisible,
                  prototypeTabLabel: DEFAULT_WORK_SECTION.prototypeTabLabel,
                  prototypeCtaLabel: DEFAULT_WORK_SECTION.prototypeCtaLabel,
                  prototypeTabIntro: DEFAULT_WORK_SECTION.prototypeTabIntro,
                  prototypeEmptyText: DEFAULT_WORK_SECTION.prototypeEmptyText
                }))
              }
            >
              Reset Defaults
            </button>
            <div className="editor-footer-actions">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setSettingsOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-lime btn-sm"
                onClick={handleSaveTabSettings}
                disabled={savingSettings}
              >
                <span>{savingSettings ? 'Saving...' : 'Save & Sync Settings'}</span>
              </button>
            </div>
          </div>
        }
      >
        <form onSubmit={handleSaveTabSettings} className="editor-sections-stack">
          <div className="editor-section-card">
            <div
              role="switch"
              tabIndex={0}
              aria-checked={sectionConfig.prototypeTabVisible !== false}
              className={`editor-switch-card ${sectionConfig.prototypeTabVisible !== false ? 'is-on' : ''}`}
              style={{ marginBottom: '14px' }}
              onClick={() =>
                setSectionConfig((prev) => ({
                  ...prev,
                  prototypeTabVisible: prev.prototypeTabVisible === false
                }))
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSectionConfig((prev) => ({
                    ...prev,
                    prototypeTabVisible: prev.prototypeTabVisible === false
                  }));
                }
              }}
            >
              <div>
                <div className="editor-switch-label">Show Prototypes Tab on Website (/work)</div>
                <div className="editor-switch-sub">
                  Displays the separate Prototypes tab in the project filter bar (always excluded from All Work)
                </div>
              </div>
              <span className="editor-toggle-pill" aria-hidden="true" />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="ptTabLabel">Tab Label</label>
                <input
                  id="ptTabLabel"
                  type="text"
                  className="form-control"
                  value={sectionConfig.prototypeTabLabel || ''}
                  onChange={(e) =>
                    setSectionConfig({ ...sectionConfig, prototypeTabLabel: e.target.value })
                  }
                  placeholder="Prototypes"
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="ptCtaLabel">Default Card Button Text</label>
                <input
                  id="ptCtaLabel"
                  type="text"
                  className="form-control"
                  value={sectionConfig.prototypeCtaLabel || ''}
                  onChange={(e) =>
                    setSectionConfig({ ...sectionConfig, prototypeCtaLabel: e.target.value })
                  }
                  placeholder="View Prototype"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ptIntro">Tab Intro Strip (Optional)</label>
              <textarea
                id="ptIntro"
                rows="2"
                className="form-control"
                value={sectionConfig.prototypeTabIntro || ''}
                onChange={(e) =>
                  setSectionConfig({ ...sectionConfig, prototypeTabIntro: e.target.value })
                }
                placeholder="Shown above the prototype cards when visitors open the Prototypes tab..."
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ptEmpty">Empty State Message</label>
              <textarea
                id="ptEmpty"
                rows="2"
                className="form-control"
                value={sectionConfig.prototypeEmptyText || ''}
                onChange={(e) =>
                  setSectionConfig({ ...sectionConfig, prototypeEmptyText: e.target.value })
                }
                placeholder="Shown when no prototype projects are published yet..."
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
