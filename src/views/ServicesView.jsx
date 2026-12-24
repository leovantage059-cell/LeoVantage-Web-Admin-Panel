import React, { useState } from 'react';
import {
  Layers,
  Tag,
  Plus,
  Upload,
  RefreshCw,
  Image as ImageIcon,
  Star,
  Trash2
} from 'lucide-react';
import Modal from '../components/Modal';
import {
  saveService,
  deleteService,
  savePricingPackage,
  deletePricingPackage,
  syncDefaultServicesToFirestore,
  syncDefaultPricingToFirestore
} from '../services/firestoreService';
import { uploadImageToCloudinary } from '../services/cloudinaryService';
import { DEFAULT_SERVICES, DEFAULT_PRICING_PACKAGES } from '../data/defaultServices';

export default function ServicesView({ services = [], pricingPackages = [], showToast }) {
  const [activeTab, setActiveTab] = useState('services');
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [pricingModalOpen, setPricingModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [editingPricing, setEditingPricing] = useState(null);

  const [serviceForm, setServiceForm] = useState(getInitialServiceForm());
  const [pricingForm, setPricingForm] = useState(getInitialPricingForm());
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);

  const existingServiceIds = new Set(services.map((s) => String(s.id)));
  const missingServicesCount = DEFAULT_SERVICES.filter(
    (s) => !existingServiceIds.has(String(s.id))
  ).length;

  const existingPkgIds = new Set(pricingPackages.map((p) => String(p.id)));
  const missingPricingCount = DEFAULT_PRICING_PACKAGES.filter(
    (p) => !existingPkgIds.has(String(p.id))
  ).length;

  function getInitialServiceForm() {
    const nextIdx = services.length + 1;
    return {
      id: '',
      order: nextIdx,
      number: String(nextIdx).padStart(2, '0'),
      title: '',
      image: '',
      desc: '',
      timeline: '3–6 Weeks',
      deliverablesInput:
        'Custom frontend built with modern React\nFast loading speeds and smooth page transitions\nSecure API connections and clean database setups',
      featured: true,
      visibility: true,
      status: 'Published'
    };
  }

  function getInitialPricingForm() {
    return {
      id: '',
      order: pricingPackages.length + 1,
      name: '',
      subtitle: '',
      price: '₹18,000',
      unit: '/ project',
      badge: '',
      featuresInput:
        'Custom Responsive Website\nModern UI Design & Layout\nContact Form with WhatsApp Alerts\n30 Days Post-Launch Support',
      btnText: 'GET STARTED',
      btnClass: 'btn-pill-dark',
      featured: false,
      status: 'Published'
    };
  }

  const handleSyncDefaults = async () => {
    setSyncing(true);
    try {
      if (activeTab === 'services') {
        const count = await syncDefaultServicesToFirestore(DEFAULT_SERVICES, services, false);
        showToast(
          count > 0
            ? `Synced ${count} default services into Firebase Firestore!`
            : 'All default studio services are already in Firestore.',
          count > 0 ? 'success' : 'info'
        );
      } else {
        const count = await syncDefaultPricingToFirestore(
          DEFAULT_PRICING_PACKAGES,
          pricingPackages,
          false
        );
        showToast(
          count > 0
            ? `Synced ${count} default pricing packages into Firebase Firestore!`
            : 'All default pricing packages are already in Firestore.',
          count > 0 ? 'success' : 'info'
        );
      }
    } catch (err) {
      showToast(err.message || 'Failed to sync defaults to Firestore.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleOpenEditService = (srv) => {
    setEditingService(srv);
    setServiceForm({
      id: srv.id || '',
      order: typeof srv.order === 'number' ? srv.order : parseInt(srv.number, 10) || 0,
      number: srv.number || '01',
      title: srv.title || '',
      image: srv.image || '',
      desc: srv.desc || '',
      timeline: srv.timeline || '',
      deliverablesInput: Array.isArray(srv.deliverables) ? srv.deliverables.join('\n') : '',
      featured: !!srv.featured,
      visibility: srv.visibility !== false,
      status: srv.status || 'Published'
    });
    setServiceModalOpen(true);
  };

  const handleServiceThumbUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    try {
      const slug = serviceForm.id || serviceForm.title || 'service';
      const { url } = await uploadImageToCloudinary(file, `services/${slug}`);
      setServiceForm((prev) => ({ ...prev, image: url }));
      showToast('Service card thumbnail uploaded to Cloudinary!', 'success');
    } catch (err) {
      showToast(err.message || 'Cloudinary upload failed.', 'error');
    } finally {
      setUploadingThumb(false);
      e.target.value = '';
    }
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    if (!serviceForm.title.trim()) {
      showToast('Service title is required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const deliverables = serviceForm.deliverablesInput
        ? serviceForm.deliverablesInput
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      await saveService({
        id: serviceForm.id || undefined,
        order: Number.isFinite(Number(serviceForm.order)) ? parseInt(serviceForm.order, 10) : 0,
        number: serviceForm.number.trim() || '01',
        title: serviceForm.title.trim(),
        image: serviceForm.image.trim(),
        desc: serviceForm.desc.trim(),
        timeline: serviceForm.timeline.trim(),
        deliverables,
        featured: !!serviceForm.featured,
        visibility: serviceForm.visibility !== false,
        status: serviceForm.status
      });

      showToast(`Service "${serviceForm.title}" saved to Firestore.`, 'success');
      setServiceModalOpen(false);
    } catch (err) {
      showToast(err.message || 'Failed to save service.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (srv) => {
    if (!window.confirm(`Delete service "${srv.title}"?`)) return;
    try {
      await deleteService(srv.id);
      showToast('Service deleted.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to delete service.', 'error');
    }
  };

  const handleOpenEditPricing = (pkg) => {
    setEditingPricing(pkg);
    setPricingForm({
      id: pkg.id || '',
      order: typeof pkg.order === 'number' ? pkg.order : 0,
      name: pkg.name || '',
      subtitle: pkg.subtitle || '',
      price: pkg.price || '',
      unit: pkg.unit || '/ project',
      badge: pkg.badge || '',
      featuresInput: Array.isArray(pkg.features) ? pkg.features.join('\n') : '',
      btnText: pkg.btnText || 'GET STARTED',
      btnClass: pkg.btnClass || (pkg.featured ? 'btn-pill-mint' : 'btn-pill-dark'),
      featured: !!pkg.featured,
      status: pkg.status || 'Published'
    });
    setPricingModalOpen(true);
  };

  const handleSavePricing = async (e) => {
    e.preventDefault();
    if (!pricingForm.name.trim() || !pricingForm.price.trim()) {
      showToast('Package name and price are required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const features = pricingForm.featuresInput
        ? pricingForm.featuresInput
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

      await savePricingPackage({
        id: pricingForm.id || undefined,
        order: Number.isFinite(Number(pricingForm.order)) ? parseInt(pricingForm.order, 10) : 0,
        name: pricingForm.name.trim(),
        subtitle: pricingForm.subtitle.trim(),
        price: pricingForm.price.trim(),
        unit: pricingForm.unit.trim(),
        badge: pricingForm.badge.trim() || null,
        features,
        btnText: pricingForm.btnText.trim() || 'GET STARTED',
        btnClass: pricingForm.featured ? 'btn-pill-mint' : pricingForm.btnClass || 'btn-pill-dark',
        featured: !!pricingForm.featured,
        status: pricingForm.status
      });

      showToast(`Package "${pricingForm.name}" saved.`, 'success');
      setPricingModalOpen(false);
    } catch (err) {
      showToast(err.message || 'Failed to save package.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePricing = async (pkg) => {
    if (!window.confirm(`Delete package "${pkg.name}"?`)) return;
    try {
      await deletePricingPackage(pkg.id);
      showToast('Package deleted.', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to delete package.', 'error');
    }
  };

  return (
    <div className="view-section">
      <div className="page-header">
        <div>
          <h1 className="page-header-title">Services &amp; Pricing Packages</h1>
          <p className="page-header-subtitle">
            Manage service card thumbnails (Cloudinary), deliverables, visibility, and live website pricing tiers
          </p>
        </div>
        <div className="page-header-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {activeTab === 'services' && missingServicesCount > 0 && (
            <button
              className="btn btn-navy btn-sm"
              onClick={handleSyncDefaults}
              disabled={syncing}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <RefreshCw size={14} />
              <span>{syncing ? 'Syncing...' : `Sync ${missingServicesCount} Default Services`}</span>
            </button>
          )}
          {activeTab === 'pricing' && missingPricingCount > 0 && (
            <button
              className="btn btn-navy btn-sm"
              onClick={handleSyncDefaults}
              disabled={syncing}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <RefreshCw size={14} />
              <span>{syncing ? 'Syncing...' : `Sync ${missingPricingCount} Default Tiers`}</span>
            </button>
          )}

          {activeTab === 'services' ? (
            <button
              className="btn btn-lime btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              onClick={() => {
                setEditingService(null);
                setServiceForm(getInitialServiceForm());
                setServiceModalOpen(true);
              }}
            >
              <Plus size={14} />
              <span>Add Service</span>
            </button>
          ) : (
            <button
              className="btn btn-lime btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              onClick={() => {
                setEditingPricing(null);
                setPricingForm(getInitialPricingForm());
                setPricingModalOpen(true);
              }}
            >
              <Plus size={14} />
              <span>Add Pricing Package</span>
            </button>
          )}
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-tabs">
          <button
            className={`filter-tab ${activeTab === 'services' ? 'active' : ''}`}
            onClick={() => setActiveTab('services')}
          >
            Studio Services ({services.length})
          </button>
          <button
            className={`filter-tab ${activeTab === 'pricing' ? 'active' : ''}`}
            onClick={() => setActiveTab('pricing')}
          >
            Pricing Packages ({pricingPackages.length})
          </button>
        </div>
      </div>

      {activeTab === 'services' ? (
        <div className="card">
          {services.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon-wrap">
                <Layers size={22} />
              </div>
              <div className="empty-state-title">No services synced in Firestore yet</div>
              <p className="empty-state-desc">
                Import your 8 default LeoVantage services with 1 click, then upload custom Cloudinary card thumbnails or edit deliverables anytime.
              </p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  className="btn btn-navy btn-sm"
                  onClick={handleSyncDefaults}
                  disabled={syncing}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <RefreshCw size={14} />
                  <span>{syncing ? 'Syncing...' : `Sync ${DEFAULT_SERVICES.length} Default Services`}</span>
                </button>
                <button
                  className="btn btn-lime btn-sm"
                  onClick={() => {
                    setEditingService(null);
                    setServiceForm(getInitialServiceForm());
                    setServiceModalOpen(true);
                  }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Plus size={14} />
                  <span>Add Custom Service</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="table-container" style={{ border: 'none' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Thumbnail &amp; Service Name</th>
                    <th>Timeline</th>
                    <th>Homepage</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((srv) => (
                    <tr key={srv.id}>
                      <td style={{ color: 'var(--brand-lime)', fontWeight: 700 }}>{srv.number || '01'}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {srv.image ? (
                            <img
                              src={srv.image}
                              alt={srv.title}
                              style={{
                                width: '56px',
                                height: '38px',
                                objectFit: 'cover',
                                borderRadius: '6px',
                                border: '1px solid var(--border-subtle)',
                                flexShrink: 0
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '56px',
                                height: '38px',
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
                            <div className="td-primary">{srv.title}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                              {(srv.desc || '').slice(0, 72)}
                              {(srv.desc || '').length > 72 ? '...' : ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{srv.timeline || '3–6 Weeks'}</td>
                      <td>
                        {srv.featured ? (
                          <span
                            className="badge badge-published"
                            style={{ fontSize: '0.68rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Star size={11} fill="currentColor" /> Featured
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>Services Page</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge badge-${(srv.status || 'published').toLowerCase()}`}>
                          {srv.visibility === false ? 'Hidden' : srv.status || 'Published'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            className="btn btn-navy btn-sm"
                            style={{ padding: '4px 8px', fontSize: '0.74rem' }}
                            onClick={() => handleOpenEditService(srv)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger-outline btn-sm"
                            style={{ padding: '4px 8px', fontSize: '0.74rem' }}
                            onClick={() => handleDeleteService(srv)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="card">
          {pricingPackages.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon-wrap">
                <Tag size={22} />
              </div>
              <div className="empty-state-title">No pricing tiers in Firestore yet</div>
              <p className="empty-state-desc">
                Sync Starter, Growth / App, and Enterprise ERP packages into Firestore with one click.
              </p>
              <button
                className="btn btn-navy btn-sm"
                onClick={handleSyncDefaults}
                disabled={syncing}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <RefreshCw size={14} />
                <span>{syncing ? 'Syncing...' : `Sync ${DEFAULT_PRICING_PACKAGES.length} Default Packages`}</span>
              </button>
            </div>
          ) : (
            <div className="table-container" style={{ border: 'none' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Package Name</th>
                    <th>Price</th>
                    <th>Badge</th>
                    <th>Features</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pricingPackages.map((pkg) => (
                    <tr key={pkg.id}>
                      <td style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>#{pkg.order ?? 0}</td>
                      <td>
                        <div className="td-primary">{pkg.name}</div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{pkg.subtitle}</div>
                      </td>
                      <td style={{ color: 'var(--brand-lime)', fontWeight: 700, fontSize: '0.95rem' }}>
                        {pkg.price}{' '}
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{pkg.unit}</span>
                      </td>
                      <td>
                        {pkg.badge ? (
                          <span className="badge badge-published">{pkg.badge}</span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>—</span>
                        )}
                      </td>
                      <td>{(pkg.features || []).length} Included</td>
                      <td>
                        <span className={`badge badge-${(pkg.status || 'published').toLowerCase()}`}>
                          {pkg.status || 'Published'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            className="btn btn-navy btn-sm"
                            style={{ padding: '4px 8px', fontSize: '0.74rem' }}
                            onClick={() => handleOpenEditPricing(pkg)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger-outline btn-sm"
                            style={{ padding: '4px 8px', fontSize: '0.74rem' }}
                            onClick={() => handleDeletePricing(pkg)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Service Modal with Cloudinary Thumbnail Upload */}
      <Modal
        isOpen={serviceModalOpen}
        onClose={() => setServiceModalOpen(false)}
        title={editingService ? `Edit Service: ${editingService.title}` : 'Add New Studio Service'}
        maxWidth="680px"
        footer={
          <>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setServiceModalOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn-lime btn-sm" onClick={handleSaveService} disabled={saving || uploadingThumb}>
              <span>{saving ? 'Saving...' : 'Save Service'}</span>
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveService}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="srvOrder">Sort Order</label>
              <input
                type="number"
                id="srvOrder"
                className="form-control"
                value={serviceForm.order}
                onChange={(e) => setServiceForm({ ...serviceForm, order: e.target.value })}
                min={0}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="srvNum">Card Index #</label>
              <input
                type="text"
                id="srvNum"
                className="form-control"
                value={serviceForm.number}
                onChange={(e) => setServiceForm({ ...serviceForm, number: e.target.value })}
                placeholder="01"
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="srvId">Slug ID</label>
              <input
                type="text"
                id="srvId"
                className="form-control"
                value={serviceForm.id}
                onChange={(e) => setServiceForm({ ...serviceForm, id: e.target.value })}
                placeholder="auto-from-title"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="srvTitle">Service Title *</label>
            <input
              type="text"
              id="srvTitle"
              className="form-control"
              value={serviceForm.title}
              onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
              placeholder="e.g. Custom Web Development"
              required
            />
          </div>

          {/* Cloudinary Service Card Thumbnail Upload */}
          <div className="form-group">
            <label className="form-label" htmlFor="srvImage">
              Service Card Thumbnail (Cloudinary Upload or Direct URL)
            </label>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                type="text"
                id="srvImage"
                className="form-control"
                value={serviceForm.image}
                onChange={(e) => setServiceForm({ ...serviceForm, image: e.target.value })}
                placeholder="https://res.cloudinary.com/.../service-thumb.jpg"
              />
              <label
                className="btn btn-navy btn-sm"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  whiteSpace: 'nowrap',
                  cursor: uploadingThumb ? 'wait' : 'pointer'
                }}
              >
                <Upload size={14} />
                <span>{uploadingThumb ? 'Uploading...' : 'Cloudinary'}</span>
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleServiceThumbUpload}
                  disabled={uploadingThumb}
                />
              </label>
              {serviceForm.image && (
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  onClick={() => setServiceForm({ ...serviceForm, image: '' })}
                  title="Remove thumbnail"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
            {serviceForm.image && (
              <img
                src={serviceForm.image}
                alt="Service thumbnail preview"
                style={{
                  marginTop: '10px',
                  width: '100%',
                  maxHeight: '180px',
                  objectFit: 'cover',
                  borderRadius: '10px',
                  border: '1px solid var(--border-subtle)'
                }}
              />
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="srvDesc">Description</label>
            <textarea
              id="srvDesc"
              className="form-control"
              rows="3"
              value={serviceForm.desc}
              onChange={(e) => setServiceForm({ ...serviceForm, desc: e.target.value })}
              placeholder="Brief description shown on cards and services directory..."
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="srvTimeline">Typical Sprint Timeline</label>
            <input
              type="text"
              id="srvTimeline"
              className="form-control"
              value={serviceForm.timeline}
              onChange={(e) => setServiceForm({ ...serviceForm, timeline: e.target.value })}
              placeholder="e.g. 3–6 Weeks"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="srvDeliverables">Deliverables List (One per line)</label>
            <textarea
              id="srvDeliverables"
              className="form-control"
              rows="4"
              value={serviceForm.deliverablesInput}
              onChange={(e) => setServiceForm({ ...serviceForm, deliverablesInput: e.target.value })}
              placeholder="Sub-second page speeds&#10;Bespoke Architecture&#10;REST/GraphQL APIs"
            />
          </div>

          <div className="form-row" style={{ alignItems: 'center', marginTop: '10px', gap: '16px', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={serviceForm.featured}
                onChange={(e) => setServiceForm({ ...serviceForm, featured: e.target.checked })}
                style={{ width: '16px', height: '16px' }}
              />
              <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Feature on Homepage</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={serviceForm.visibility}
                onChange={(e) => setServiceForm({ ...serviceForm, visibility: e.target.checked })}
                style={{ width: '16px', height: '16px' }}
              />
              <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Visible on Website</span>
            </label>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label htmlFor="srvStatus" className="form-label" style={{ marginBottom: 0 }}>Status:</label>
              <select
                id="srvStatus"
                className="form-control"
                style={{ width: '130px' }}
                value={serviceForm.status}
                onChange={(e) => setServiceForm({ ...serviceForm, status: e.target.value })}
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

      {/* Pricing Modal */}
      <Modal
        isOpen={pricingModalOpen}
        onClose={() => setPricingModalOpen(false)}
        title={editingPricing ? `Edit Package: ${editingPricing.name}` : 'Add Pricing Package'}
        maxWidth="620px"
        footer={
          <>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setPricingModalOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn-lime btn-sm" onClick={handleSavePricing} disabled={saving}>
              <span>{saving ? 'Saving...' : 'Save Package'}</span>
            </button>
          </>
        }
      >
        <form onSubmit={handleSavePricing}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="pkgOrder">Display Order</label>
              <input
                type="number"
                id="pkgOrder"
                className="form-control"
                value={pricingForm.order}
                onChange={(e) => setPricingForm({ ...pricingForm, order: e.target.value })}
                min={0}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="pkgName">Package Name *</label>
              <input
                type="text"
                id="pkgName"
                className="form-control"
                value={pricingForm.name}
                onChange={(e) => setPricingForm({ ...pricingForm, name: e.target.value })}
                placeholder="e.g. Growth / App"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="pkgPrice">Price in INR *</label>
              <input
                type="text"
                id="pkgPrice"
                className="form-control"
                value={pricingForm.price}
                onChange={(e) => setPricingForm({ ...pricingForm, price: e.target.value })}
                placeholder="e.g. ₹18,000"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pkgSubtitle">Subtitle / Target Audience</label>
            <input
              type="text"
              id="pkgSubtitle"
              className="form-control"
              value={pricingForm.subtitle}
              onChange={(e) => setPricingForm({ ...pricingForm, subtitle: e.target.value })}
              placeholder="For scaling brands needing bespoke web or mobile apps."
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="pkgBadge">Highlight Badge (Optional)</label>
              <input
                type="text"
                id="pkgBadge"
                className="form-control"
                value={pricingForm.badge}
                onChange={(e) => setPricingForm({ ...pricingForm, badge: e.target.value })}
                placeholder="e.g. MOST POPULAR"
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="pkgUnit">Billing Unit</label>
              <input
                type="text"
                id="pkgUnit"
                className="form-control"
                value={pricingForm.unit}
                onChange={(e) => setPricingForm({ ...pricingForm, unit: e.target.value })}
                placeholder="/ project"
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="pkgBtnText">CTA Button Text</label>
              <input
                type="text"
                id="pkgBtnText"
                className="form-control"
                value={pricingForm.btnText}
                onChange={(e) => setPricingForm({ ...pricingForm, btnText: e.target.value })}
                placeholder="CHOOSE GROWTH"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pkgFeatures">Features (One per line)</label>
            <textarea
              id="pkgFeatures"
              className="form-control"
              rows="4"
              value={pricingForm.featuresInput}
              onChange={(e) => setPricingForm({ ...pricingForm, featuresInput: e.target.value })}
              placeholder="Custom Web App&#10;Complete Design System&#10;Payment Gateway & Admin"
            />
          </div>

          <div className="form-row" style={{ alignItems: 'center', marginTop: '10px', gap: '16px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={pricingForm.featured}
                onChange={(e) => setPricingForm({ ...pricingForm, featured: e.target.checked })}
                style={{ width: '16px', height: '16px' }}
              />
              <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Highlight as Popular Card</span>
            </label>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label htmlFor="pkgStatus" className="form-label" style={{ marginBottom: 0 }}>Status:</label>
              <select
                id="pkgStatus"
                className="form-control"
                style={{ width: '130px' }}
                value={pricingForm.status}
                onChange={(e) => setPricingForm({ ...pricingForm, status: e.target.value })}
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
