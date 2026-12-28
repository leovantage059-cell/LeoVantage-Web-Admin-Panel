import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  FlaskConical,
  Star,
  Plus,
  ExternalLink,
  Upload,
  Trash2,
  Image as ImageIcon,
  RefreshCw,
  SlidersHorizontal,
  ArrowUp,
  ArrowDown,
  Images,
  LayoutGrid,
  FileText,
  Award,
  Building2,
  Link2,
  Sparkles,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Video,
  MessageSquareQuote,
  BarChart3,
  Wrench,
  Check
} from 'lucide-react';
import Modal from '../components/Modal';
import {
  saveProject,
  deleteProject,
  syncDefaultProjectsToFirestore,
  getWorkSectionConfig,
  updateWorkSectionConfig
} from '../services/firestoreService';
import {
  uploadImageToCloudinary,
  uploadMultipleImagesToCloudinary
} from '../services/cloudinaryService';
import { PROJECTS as DEFAULT_REAL_PROJECTS, PROJECTS_DATA_VERSION } from '../data/defaultProjects';
import { DEFAULT_WORK_SECTION } from '../data/defaultWorkSection';

const WEBSITE_BASE = (import.meta.env.VITE_PUBLIC_SITE_URL || 'https://leovantagewebstudio.com').replace(
  /\/+$/,
  ''
);

const TAB_ORDER = ['basics', 'media', 'story', 'pricing'];

const PROJECT_TYPE_OPTIONS = [
  { value: 'client', label: 'Client Ecosystem / Work' },
  { value: 'product', label: 'Google Play Product' },
  { value: 'rd', label: 'In-House R&D / Personal' }
];

const CATEGORY_TAGS = [
  'client',
  'product',
  'rd',
  'web',
  'mobile',
  'education',
  'erp',
  'cms',
  'architecture',
  'construction',
  'productivity',
  'branding'
];

export default function ProjectsView({
  projects = [],
  reviews = [],
  showToast,
  modalOpen,
  setModalOpen
}) {
  const [filter, setFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('basics');
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState(getInitialForm());
  const [overridesOpen, setOverridesOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Cloudinary Upload states
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGalleryIdx, setUploadingGalleryIdx] = useState(null);
  const [bulkUploadingLabel, setBulkUploadingLabel] = useState('');

  // Editable Projects Section Global Content Modal
  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [sectionForm, setSectionForm] = useState(DEFAULT_WORK_SECTION);
  const [savingSection, setSavingSection] = useState(false);

  useEffect(() => {
    let active = true;
    getWorkSectionConfig(DEFAULT_WORK_SECTION)
      .then((cfg) => {
        if (active && cfg) setSectionForm({ ...DEFAULT_WORK_SECTION, ...cfg });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const existingProjectIds = new Set(projects.map((p) => String(p.id)));
  const missingDefaultCount = DEFAULT_REAL_PROJECTS.filter(
    (p) => !existingProjectIds.has(String(p.id))
  ).length;
  const outdatedCount = projects.filter(
    (p) => Number(p.dataVersion || 1) < (PROJECTS_DATA_VERSION || 2) || p.isPrototype === true
  ).length;
  const needsUpgradeSync = missingDefaultCount > 0 || outdatedCount > 0;

  const handleSyncDefaultProjects = async (overwrite = false) => {
    if (
      overwrite &&
      !window.confirm(
        `Update & sync all ${DEFAULT_REAL_PROJECTS.length} verified case studies into Firebase Firestore? This updates live URLs, prices, founder details, galleries, and standalone app cards.`
      )
    ) {
      return;
    }
    setSyncing(true);
    try {
      const count = await syncDefaultProjectsToFirestore(DEFAULT_REAL_PROJECTS, projects, overwrite);
      if (count > 0) {
        showToast(
          overwrite
            ? `Updated & synced all ${count} verified case studies to Firebase Firestore!`
            : `Synced ${count} new case studies into Firebase Firestore!`,
          'success'
        );
      } else {
        showToast(`All ${DEFAULT_REAL_PROJECTS.length} canonical case studies are already synced in Firebase.`, 'info');
      }
    } catch (err) {
      console.error('Error syncing projects:', err);
      showToast(err.message || 'Failed to sync case studies to Firestore.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  function getInitialForm() {
    return {
      id: '',
      title: '',
      order: projects.length + 1,
      projectType: 'client',
      badgeText: 'CLIENT ECOSYSTEM • LIVE',
      verificationStatus: 'Live in Production',
      category: 'client web',
      categoryLabel: 'WEB APP • ADMIN CMS',
      tagline: '',
      year: new Date().getFullYear().toString(),
      client: '',
      clientFounder: '',
      clientPhone: '',
      clientAddress: '',
      location: 'Chhattisgarh, India',
      industry: '',
      timeline: '6–8 Weeks',
      role: 'Full-Stack Architecture & UI/UX',
      parentProjectId: '',
      relatedProjectsInput: '',
      platformsInput: '',
      deliverablesInput: '',
      techInput: 'React 19, Vite, Firebase',
      liveUrl: '',
      playStoreUrls: [],
      coverImage: '',
      gallery: [],
      videoUrl: '',
      problem: '',
      solution: '',
      challenges: [{ title: '', challenge: '', solution: '', impact: '' }],
      stats: [
        { label: 'Connected Platforms', value: '3' },
        { label: 'Release Status', value: 'Live' }
      ],
      pricingTierLabel: 'Custom Web + Admin System',
      pricingStartingRange: '₹35,000 – ₹75,000',
      pricingTimelineEstimate: '6–10 Weeks',
      pricingNote: 'Indicative estimate — final quote depends on exact features and platforms.',
      pricingIsPrototype: false,
      reviewRefId: '',
      quote: '',
      author: '',
      authorRole: '',
      verifiedClient: false,
      isPrototype: false,
      whatsappPrompt: '',
      mockTitle: '',
      cardKindLabel: '',
      cardLeftMetaLabel: '',
      cardLeftMetaValue: '',
      cardRightMetaLabel: '',
      cardRightMetaValue: '',
      featured: false,
      status: 'Published'
    };
  }

  const handleOpenCreate = () => {
    setEditingProject(null);
    setActiveTab('basics');
    setOverridesOpen(false);
    setFormData(getInitialForm());
    setModalOpen(true);
  };

  const handleOpenEdit = (proj) => {
    setEditingProject(proj);
    setActiveTab('basics');
    const hasOverrides = Boolean(
      proj.cardKindLabel ||
        proj.cardLeftMetaLabel ||
        proj.cardLeftMetaValue ||
        proj.cardRightMetaLabel ||
        proj.cardRightMetaValue
    );
    setOverridesOpen(hasOverrides);
    setFormData({
      id: proj.id || '',
      title: proj.title || '',
      order: typeof proj.order === 'number' ? proj.order : 0,
      projectType: proj.projectType || 'client',
      badgeText: proj.badgeText || '',
      verificationStatus: proj.verificationStatus || 'Live in Production',
      category: proj.category || 'client web',
      categoryLabel: proj.categoryLabel || '',
      tagline: proj.tagline || '',
      year: proj.year || new Date().getFullYear().toString(),
      client: proj.client || '',
      clientFounder: proj.clientFounder || '',
      clientPhone: proj.clientPhone || '',
      clientAddress: proj.clientAddress || '',
      location: proj.location || '',
      industry: proj.industry || '',
      timeline: proj.timeline || '',
      role: proj.role || '',
      parentProjectId: proj.parentProjectId || '',
      relatedProjectsInput: Array.isArray(proj.relatedProjects) ? proj.relatedProjects.join(', ') : '',
      platformsInput: Array.isArray(proj.platforms) ? proj.platforms.join(', ') : '',
      deliverablesInput: Array.isArray(proj.deliverables) ? proj.deliverables.join('\n') : '',
      techInput: Array.isArray(proj.tech) ? proj.tech.join(', ') : '',
      liveUrl: proj.liveUrl || '',
      playStoreUrls: Array.isArray(proj.playStoreUrls) ? proj.playStoreUrls : [],
      coverImage: proj.coverImage || proj.image || '',
      gallery: Array.isArray(proj.gallery) ? proj.gallery : [],
      videoUrl: proj.videoUrl || '',
      problem: proj.problem || '',
      solution: proj.solution || '',
      challenges:
        Array.isArray(proj.challenges) && proj.challenges.length > 0
          ? proj.challenges
          : [{ title: '', challenge: '', solution: '', impact: '' }],
      stats:
        Array.isArray(proj.stats) && proj.stats.length > 0
          ? proj.stats
          : [{ label: '', value: '' }],
      pricingTierLabel: proj.pricingGuide?.tierLabel || '',
      pricingStartingRange: proj.pricingGuide?.startingRange || '',
      pricingTimelineEstimate: proj.pricingGuide?.timelineEstimate || '',
      pricingNote: proj.pricingGuide?.note || '',
      pricingIsPrototype: proj.pricingGuide?.isPrototype ?? false,
      reviewRefId: proj.reviewRefId || '',
      quote: proj.quote || '',
      author: proj.author || '',
      authorRole: proj.authorRole || '',
      verifiedClient: !!proj.verifiedClient,
      isPrototype: !!proj.isPrototype,
      whatsappPrompt: proj.whatsappPrompt || '',
      mockTitle: proj.mockTitle || '',
      cardKindLabel: proj.cardKindLabel || '',
      cardLeftMetaLabel: proj.cardLeftMetaLabel || '',
      cardLeftMetaValue: proj.cardLeftMetaValue || '',
      cardRightMetaLabel: proj.cardRightMetaLabel || '',
      cardRightMetaValue: proj.cardRightMetaValue || '',
      featured: !!proj.featured,
      status: proj.status || 'Published'
    });
    setModalOpen(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const toggleCategoryTag = (tag) => {
    const current = (formData.category || '')
      .split(/\s+/)
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    const next = current.includes(tag)
      ? current.filter((t) => t !== tag)
      : [...current, tag];
    setFormData((prev) => ({ ...prev, category: next.join(' ') }));
  };

  // Cover & Gallery Uploads via Signed Cloudinary Endpoint
  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const slug = formData.id || formData.title || 'project';
      const { url } = await uploadImageToCloudinary(file, `projects/${slug}`);
      setFormData((prev) => ({ ...prev, coverImage: url }));
      showToast('Project cover thumbnail uploaded to Cloudinary!', 'success');
    } catch (err) {
      showToast(err.message || 'Cloudinary cover upload failed.', 'error');
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const handleGalleryUpload = async (idx, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingGalleryIdx(idx);
    try {
      const slug = formData.id || formData.title || 'project';
      const { url, width, height } = await uploadImageToCloudinary(file, `projects/${slug}/gallery`);
      const autoType = height > width ? 'mobile' : 'desktop';
      setFormData((prev) => {
        const next = [...prev.gallery];
        next[idx] = {
          ...next[idx],
          url,
          type: next[idx].url ? next[idx].type || autoType : autoType
        };
        return { ...prev, gallery: next };
      });
      showToast('Feature graphic uploaded to Cloudinary!', 'success');
    } catch (err) {
      showToast(err.message || 'Cloudinary gallery upload failed.', 'error');
    } finally {
      setUploadingGalleryIdx(null);
      e.target.value = '';
    }
  };

  const handleBulkGalleryUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const slug = formData.id || formData.title || 'project';
    setBulkUploadingLabel(`Uploading 1/${files.length}...`);
    try {
      const uploaded = await uploadMultipleImagesToCloudinary(
        files,
        `projects/${slug}/gallery`,
        (cur, total) => setBulkUploadingLabel(`Uploading ${cur}/${total}...`)
      );
      setFormData((prev) => ({
        ...prev,
        gallery: [
          ...prev.gallery,
          ...uploaded.map((item) => ({
            url: item.url,
            caption: item.defaultCaption,
            type: item.orientation
          }))
        ]
      }));
      showToast(`Uploaded ${uploaded.length} feature graphic(s) to Cloudinary!`, 'success');
    } catch (err) {
      showToast(err.message || 'Bulk Cloudinary upload failed.', 'error');
    } finally {
      setBulkUploadingLabel('');
      e.target.value = '';
    }
  };

  // Dynamic List Helpers
  const updateListItem = (field, idx, key, value) => {
    setFormData((prev) => {
      const next = [...prev[field]];
      next[idx] = { ...next[idx], [key]: value };
      return { ...prev, [field]: next };
    });
  };

  const addListItem = (field, emptyItem) => {
    setFormData((prev) => ({ ...prev, [field]: [...prev[field], emptyItem] }));
  };

  const removeListItem = (field, idx) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== idx)
    }));
  };

  const moveListItem = (field, idx, direction) => {
    setFormData((prev) => {
      const target = idx + direction;
      if (target < 0 || target >= prev[field].length) return prev;
      const next = [...prev[field]];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return { ...prev, [field]: next };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setActiveTab('basics');
      showToast('Project title is required.', 'error');
      return;
    }

    setSaving(true);
    try {
      const splitComma = (str) =>
        str ? str.split(',').map((t) => t.trim()).filter(Boolean) : [];
      const splitLines = (str) =>
        str ? str.split('\n').map((t) => t.trim()).filter(Boolean) : [];

      const stats = formData.stats
        .map((s) => ({ label: (s.label || '').trim(), value: (s.value || '').trim() }))
        .filter((s) => s.label && s.value);

      const challenges = formData.challenges
        .map((c) => ({
          title: (c.title || '').trim(),
          challenge: (c.challenge || '').trim(),
          solution: (c.solution || '').trim(),
          impact: (c.impact || '').trim()
        }))
        .filter((c) => c.title || c.challenge || c.solution);

      const gallery = formData.gallery
        .map((g) => ({
          url: (g.url || '').trim(),
          caption: (g.caption || '').trim(),
          type: g.type === 'mobile' ? 'mobile' : 'desktop'
        }))
        .filter((g) => g.url);

      const playStoreUrls = formData.playStoreUrls
        .map((p) => ({
          label: (p.label || '').trim(),
          url: (p.url || '').trim(),
          packageId: (p.packageId || '').trim()
        }))
        .filter((p) => p.label && p.url);

      const pricingGuide = formData.pricingStartingRange.trim()
        ? {
            tierLabel: formData.pricingTierLabel.trim() || 'Custom Build',
            startingRange: formData.pricingStartingRange.trim(),
            timelineEstimate: formData.pricingTimelineEstimate.trim(),
            note: formData.pricingNote.trim(),
            isPrototype: !!formData.pricingIsPrototype
          }
        : null;

      await saveProject({
        id: formData.id || undefined,
        preserveCreatedAt: !!editingProject,
        title: formData.title.trim(),
        order: Number.isFinite(Number(formData.order)) ? parseInt(formData.order, 10) : 0,
        projectType: formData.projectType,
        badgeText: formData.badgeText.trim(),
        verificationStatus: formData.verificationStatus.trim(),
        category: formData.category.trim(),
        categoryLabel: formData.categoryLabel.trim(),
        tagline: formData.tagline.trim(),
        year: formData.year.trim(),
        tech: splitComma(formData.techInput),
        platforms: splitComma(formData.platformsInput),
        deliverables: splitLines(formData.deliverablesInput),
        liveUrl: formData.liveUrl.trim(),
        playStoreUrls,
        image: formData.coverImage.trim(),
        coverImage: formData.coverImage.trim(),
        gallery,
        videoUrl: formData.videoUrl.trim(),
        featured: formData.featured,
        status: formData.status,
        client: formData.client.trim(),
        clientFounder: formData.clientFounder.trim(),
        clientPhone: formData.clientPhone.trim(),
        clientAddress: formData.clientAddress.trim(),
        location: formData.location.trim(),
        industry: formData.industry.trim(),
        timeline: formData.timeline.trim(),
        role: formData.role.trim(),
        parentProjectId: formData.parentProjectId.trim(),
        relatedProjects: splitComma(formData.relatedProjectsInput),
        problem: formData.problem.trim(),
        solution: formData.solution.trim(),
        challenges,
        stats,
        pricingGuide,
        mockTitle: formData.mockTitle.trim() || formData.title.toUpperCase(),
        cardKindLabel: formData.cardKindLabel.trim(),
        cardLeftMetaLabel: formData.cardLeftMetaLabel.trim(),
        cardLeftMetaValue: formData.cardLeftMetaValue.trim(),
        cardRightMetaLabel: formData.cardRightMetaLabel.trim(),
        cardRightMetaValue: formData.cardRightMetaValue.trim(),
        reviewRefId: formData.reviewRefId,
        quote: formData.quote.trim(),
        author: formData.author.trim(),
        authorRole: formData.authorRole.trim(),
        verifiedClient: !!formData.verifiedClient,
        isPrototype: !!formData.isPrototype,
        whatsappPrompt: formData.whatsappPrompt.trim()
      });

      showToast(`Case study "${formData.title}" saved live to Firestore!`, 'success');
      setModalOpen(false);
    } catch (err) {
      console.error('Error saving project:', err);
      showToast(err.message || 'Failed to save project.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSectionConfig = async (e) => {
    e.preventDefault();
    setSavingSection(true);
    try {
      await updateWorkSectionConfig({
        ...sectionForm,
        homeMaxFeatured: Math.min(8, Math.max(1, parseInt(sectionForm.homeMaxFeatured, 10) || 4))
      });
      showToast('Projects Section headings & global copy updated live in Firestore!', 'success');
      setSectionModalOpen(false);
    } catch (err) {
      showToast(err.message || 'Failed to save Projects Section settings.', 'error');
    } finally {
      setSavingSection(false);
    }
  };

  const handleTogglePublish = async (proj) => {
    try {
      const nextStatus = proj.status === 'Published' ? 'Draft' : 'Published';
      await saveProject({ ...proj, preserveCreatedAt: true, status: nextStatus });
      showToast(`Project status changed to ${nextStatus}`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleDelete = async (proj) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${proj.title}"?`)) return;
    try {
      await deleteProject(proj.id);
      showToast(`Project "${proj.title}" deleted.`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to delete project', 'error');
    }
  };

  const filteredProjects = projects.filter((p) => {
    if (filter === 'published') return p.status === 'Published';
    if (filter === 'draft') return p.status === 'Draft';
    if (filter === 'featured') return p.featured;
    if (filter === 'client') return (p.projectType || 'client') === 'client';
    if (filter === 'product') return p.projectType === 'product';
    if (filter === 'rd') return p.projectType === 'rd';
    return true;
  });

  const selectedCategoryTags = (formData.category || '')
    .split(/\s+/)
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  const computedSlug =
    formData.id ||
    (formData.title || 'new-project')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') ||
    'new-project';

  const activeGalleryCount = formData.gallery.filter((g) => g.url?.trim()).length;
  const activeChallengesCount = formData.challenges.filter((c) => c.title?.trim() || c.challenge?.trim()).length;
  const activeTabIdx = TAB_ORDER.indexOf(activeTab);
  const isBusyUploading = uploadingCover || uploadingGalleryIdx !== null || Boolean(bulkUploadingLabel);

  const editorTabs = [
    { id: 'basics', label: 'Basics & Card', icon: LayoutGrid, count: null },
    { id: 'media', label: 'Media & Gallery', icon: Images, count: activeGalleryCount },
    { id: 'story', label: 'Story & Stats', icon: FileText, count: activeChallengesCount },
    { id: 'pricing', label: 'Pricing & Review', icon: Award, count: null }
  ];

  const liveTypeLabel =
    formData.cardKindLabel ||
    (formData.projectType === 'product'
      ? 'Google Play Product'
      : formData.projectType === 'rd'
        ? 'In-House R&D'
        : formData.parentProjectId
          ? 'Client Mobile App'
          : 'Client Project');

  const modalSubHeader = (
    <div className="editor-topbar-stack">
      {/* Compact Live Card Preview Strip */}
      <div className="editor-live-banner">
        <div className="editor-live-left">
          <div className="editor-live-thumb">
            {formData.coverImage ? (
              <img src={formData.coverImage} alt="" />
            ) : (
              <ImageIcon size={16} />
            )}
          </div>
          <div className="editor-live-meta">
            <div className="editor-live-title">
              {formData.title.trim() || 'Untitled Case Study'}
            </div>
            <div className="editor-live-sub">
              <span>{liveTypeLabel}</span>
              <span>•</span>
              <span>{formData.year || '2026'}</span>
              {formData.client && (
                <>
                  <span>•</span>
                  <span>{formData.client}</span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="editor-live-right">
          {(formData.cardRightMetaValue || formData.pricingStartingRange) && (
            <span className="editor-price-chip">
              {formData.cardRightMetaValue || formData.pricingStartingRange}
            </span>
          )}
          {formData.featured && (
            <span
              className="badge badge-published"
              style={{ fontSize: '0.66rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              <Star size={10} fill="currentColor" /> Flagship
            </span>
          )}
        </div>
      </div>

      {/* Pinned 4-Tab Segmented Navigation */}
      <div className="editor-tabs-rail" role="tablist" aria-label="Case study editor sections">
        {editorTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`editor-tab-btn ${isActive ? 'is-active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
              {tab.count !== null && tab.count > 0 && (
                <span className="editor-tab-count">{tab.count}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="view-section">
      <div className="page-header">
        <div>
          <h1 className="page-header-title">Projects &amp; Case Studies</h1>
          <p className="page-header-subtitle">
            100% database-driven — edit section headings, card details, Cloudinary thumbnails, feature galleries, pricing, and reviews
          </p>
        </div>
        <div className="page-header-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => setSectionModalOpen(true)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            title="Edit Projects Section hero, metrics labels, Google Play strip, and Founder CTA text"
          >
            <SlidersHorizontal size={14} />
            <span>Section Settings</span>
          </button>

          {missingDefaultCount > 0 && (
            <button
              className="btn btn-outline btn-sm"
              onClick={() => handleSyncDefaultProjects(false)}
              disabled={syncing}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <RefreshCw size={14} />
              <span>{syncing ? 'Syncing...' : `Add ${missingDefaultCount} Missing`}</span>
            </button>
          )}

          <button
            className="btn btn-navy btn-sm"
            onClick={() => handleSyncDefaultProjects(true)}
            disabled={syncing}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            title="Sync all 11 canonical verified projects into Firestore"
          >
            <RefreshCw size={14} />
            <span>{syncing ? 'Updating Firebase...' : `Sync All ${DEFAULT_REAL_PROJECTS.length} Projects`}</span>
          </button>

          <button
            className="btn btn-lime btn-sm"
            onClick={handleOpenCreate}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Plus size={14} />
            <span>Create Case Study</span>
          </button>
        </div>
      </div>

      {/* Sync Upgrade Alert when Firebase has older prototype docs or missing standalone apps */}
      {projects.length > 0 && needsUpgradeSync && (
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
            <strong>Firebase Upgrade Ready:</strong>{' '}
            {outdatedCount > 0 && `${outdatedCount} project(s) still hold older prototype data. `}
            {missingDefaultCount > 0 && `${missingDefaultCount} new standalone app case studies are ready to sync. `}
            Click <strong>Sync All {DEFAULT_REAL_PROJECTS.length} Projects</strong> to update live Firestore with verified URLs, prices, founder details &amp; galleries.
          </div>
          <button
            className="btn btn-navy btn-sm"
            onClick={() => handleSyncDefaultProjects(true)}
            disabled={syncing}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}
          >
            <RefreshCw size={14} />
            <span>{syncing ? 'Updating...' : `Sync All ${DEFAULT_REAL_PROJECTS.length} Now`}</span>
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="filter-bar">
        <div className="filter-tabs" style={{ flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: `All (${projects.length})` },
            { id: 'client', label: `Client (${projects.filter((p) => (p.projectType || 'client') === 'client').length})` },
            { id: 'product', label: `Play Store (${projects.filter((p) => p.projectType === 'product').length})` },
            { id: 'rd', label: `R&D (${projects.filter((p) => p.projectType === 'rd').length})` },
            { id: 'featured', label: `Flagship (${projects.filter((p) => p.featured).length})` },
            { id: 'published', label: `Published (${projects.filter((p) => p.status === 'Published').length})` },
            { id: 'draft', label: `Drafts (${projects.filter((p) => p.status === 'Draft').length})` }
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

      {/* Projects Table */}
      <div className="card">
        {filteredProjects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon-wrap">
              <Briefcase size={22} />
            </div>
            <div className="empty-state-title">
              {projects.length === 0 ? 'No projects synced in Firebase yet' : 'No projects found'}
            </div>
            <p className="empty-state-desc">
              {projects.length === 0
                ? `All ${DEFAULT_REAL_PROJECTS.length} real case studies are prepared — click below to sync them live into Firestore, then edit any card or upload Cloudinary images.`
                : 'Try switching tabs or create a new case study.'}
            </p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {missingDefaultCount > 0 && (
                <button
                  className="btn btn-navy btn-sm"
                  onClick={() => handleSyncDefaultProjects(false)}
                  disabled={syncing}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <RefreshCw size={14} />
                  <span>{syncing ? 'Syncing...' : `Sync ${missingDefaultCount} Real Case Studies`}</span>
                </button>
              )}
              <button
                className="btn btn-lime btn-sm"
                onClick={handleOpenCreate}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Plus size={14} />
                <span>Create Case Study</span>
              </button>
            </div>
          </div>
        ) : (
          <>
          <div className="table-container desktop-table-only" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Title &amp; Slug</th>
                  <th>Type</th>
                  <th>Assets / Links</th>
                  <th>Featured</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.map((p) => {
                  const galleryCount = Array.isArray(p.gallery) ? p.gallery.length : 0;
                  const playCount = Array.isArray(p.playStoreUrls) ? p.playStoreUrls.length : 0;
                  const typeLabel =
                    p.projectType === 'product'
                      ? 'Play Store'
                      : p.projectType === 'rd'
                        ? 'R&D'
                        : p.parentProjectId
                          ? 'Client App'
                          : 'Client';
                  return (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>#{p.order ?? 0}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {p.coverImage || p.image ? (
                            <img
                              src={p.coverImage || p.image}
                              alt=""
                              style={{
                                width: '54px',
                                height: '34px',
                                objectFit: 'cover',
                                borderRadius: '6px',
                                border: '1px solid var(--border-subtle)',
                                flexShrink: 0
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '54px',
                                height: '34px',
                                borderRadius: '6px',
                                background: 'var(--bg-card-muted)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'var(--text-muted)',
                                flexShrink: 0
                              }}
                            >
                              <ImageIcon size={14} />
                            </div>
                          )}
                          <div>
                            <div className="td-primary">{p.title}</div>
                            <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                              /work/{p.id}
                              {p.pricingGuide?.startingRange ? ` • ${p.pricingGuide.startingRange}` : ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge" style={{ fontSize: '0.7rem' }}>
                          {typeLabel}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                        <div>
                          {galleryCount} graphics • {(p.stats || []).length} stats
                        </div>
                        <div>
                          {p.liveUrl ? 'Live URL ✓' : 'No Web URL'} • {playCount} Play Link
                          {playCount === 1 ? '' : 's'}
                        </div>
                      </td>
                      <td>
                        {p.featured ? (
                          <span
                            className="badge badge-published"
                            style={{ fontSize: '0.68rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Star size={11} fill="currentColor" /> Flagship
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>Standard</span>
                        )}
                      </td>
                      <td>
                        <span className={`badge badge-${(p.status || 'published').toLowerCase()}`}>
                          {p.status || 'Published'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                          <a
                            href={`${WEBSITE_BASE}/work/${p.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-outline btn-sm"
                            style={{ padding: '4px 8px', fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                            title="Open live case study page"
                          >
                            <ExternalLink size={12} />
                            <span>Live</span>
                          </a>
                          <button
                            className="btn btn-outline btn-sm"
                            style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                            onClick={() => handleTogglePublish(p)}
                          >
                            {p.status === 'Published' ? 'Unpublish' : 'Publish'}
                          </button>
                          <button
                            className="btn btn-navy btn-sm"
                            style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                            onClick={() => handleOpenEdit(p)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger-outline btn-sm"
                            style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                            onClick={() => handleDelete(p)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Phone Card Layout */}
          <div className="mobile-record-list mobile-cards-only">
            {filteredProjects.map((p) => {
              const galleryCount = Array.isArray(p.gallery) ? p.gallery.length : 0;
              const playCount = Array.isArray(p.playStoreUrls) ? p.playStoreUrls.length : 0;
              const thumb = p.coverImage || p.image || '';
              const typeLabel =
                p.projectType === 'product'
                  ? 'Play Store'
                  : p.projectType === 'rd'
                    ? 'R&D'
                    : p.parentProjectId
                      ? 'Client App'
                      : 'Client';
              return (
                <article key={p.id} className="mobile-record-card">
                  <div className="mobile-record-media">
                    {thumb ? (
                      <img src={thumb} alt={p.title} loading="lazy" />
                    ) : (
                      <div className="mobile-record-media-fallback">
                        <ImageIcon size={22} />
                      </div>
                    )}
                    <div className="mobile-record-media-badges">
                      <span className="mobile-media-pill">#{p.order ?? 0} · {typeLabel}</span>
                      <span className={`badge badge-${(p.status || 'published').toLowerCase()}`}>
                        {p.status || 'Published'}
                      </span>
                    </div>
                  </div>
                  <div className="mobile-record-body">
                    <div className="mobile-record-head">
                      <h3 className="mobile-record-title">{p.title}</h3>
                      {p.featured && (
                        <span className="badge badge-published" style={{ fontSize: '0.66rem', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <Star size={10} fill="currentColor" /> Flagship
                        </span>
                      )}
                    </div>
                    <div className="mobile-record-sub">
                      /work/{p.id}
                      {p.pricingGuide?.startingRange ? ` • ${p.pricingGuide.startingRange}` : ''}
                    </div>
                    <div className="mobile-record-chips">
                      <span className="mobile-meta-chip">{galleryCount} graphics</span>
                      <span className="mobile-meta-chip">{(p.stats || []).length} stats</span>
                      <span className="mobile-meta-chip">{p.liveUrl ? 'Live URL ✓' : 'No Web URL'}</span>
                      {playCount > 0 && <span className="mobile-meta-chip">{playCount} Play</span>}
                    </div>
                    <div className="mobile-record-actions">
                      <button
                        type="button"
                        className="btn btn-navy btn-sm"
                        style={{ flex: '1 1 110px' }}
                        onClick={() => handleOpenEdit(p)}
                      >
                        Edit Project
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => handleTogglePublish(p)}
                      >
                        {p.status === 'Published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <a
                        href={`${WEBSITE_BASE}/work/${p.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline btn-sm"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        <ExternalLink size={12} />
                        <span>Live</span>
                      </a>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => handleDelete(p)}
                        aria-label={`Delete ${p.title}`}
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

      {/* GLOBAL PROJECTS SECTION SETTINGS MODAL */}
      <Modal
        isOpen={sectionModalOpen}
        onClose={() => setSectionModalOpen(false)}
        title="Projects Section Settings"
        subtitle="Saved live to Firestore (site_settings/general) — updates /work, Homepage Selected Work, and Case Study CTA."
        maxWidth="780px"
        bodyClassName="modal-body-tinted"
        footer={
          <div className="editor-footer-bar">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setSectionForm(DEFAULT_WORK_SECTION)}
            >
              Reset Defaults
            </button>
            <div className="editor-footer-actions">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setSectionModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-lime btn-sm"
                onClick={handleSaveSectionConfig}
                disabled={savingSection}
              >
                <span>{savingSection ? 'Saving...' : 'Save Section Settings'}</span>
              </button>
            </div>
          </div>
        }
      >
        <form onSubmit={handleSaveSectionConfig} className="editor-sections-stack">
          <div className="editor-section-card">
            <div className="editor-section-head">
              <div className="editor-section-head-left">
                <span className="editor-section-icon"><LayoutGrid size={15} /></span>
                <div>
                  <div className="editor-section-title">Projects Page (/work) Hero Banner</div>
                  <div className="editor-section-desc">Headline, subtitle, and summary counter labels</div>
                </div>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="wsHeroEyebrow">Hero Eyebrow</label>
                <input
                  id="wsHeroEyebrow"
                  type="text"
                  className="form-control"
                  value={sectionForm.heroEyebrow}
                  onChange={(e) => setSectionForm({ ...sectionForm, heroEyebrow: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="wsHeroTitle">Hero Headline</label>
                <input
                  id="wsHeroTitle"
                  type="text"
                  className="form-control"
                  value={sectionForm.heroTitle}
                  onChange={(e) => setSectionForm({ ...sectionForm, heroTitle: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="wsHeroSub">Hero Subtitle</label>
              <textarea
                id="wsHeroSub"
                rows="2"
                className="form-control"
                value={sectionForm.heroSubtitle}
                onChange={(e) => setSectionForm({ ...sectionForm, heroSubtitle: e.target.value })}
              />
            </div>
            <div className="form-row-3">
              <div className="form-group">
                <label className="form-label" htmlFor="wsM1">Metric 1 Label</label>
                <input
                  id="wsM1"
                  type="text"
                  className="form-control"
                  value={sectionForm.metric1Label}
                  onChange={(e) => setSectionForm({ ...sectionForm, metric1Label: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="wsM2">Metric 2 Label</label>
                <input
                  id="wsM2"
                  type="text"
                  className="form-control"
                  value={sectionForm.metric2Label}
                  onChange={(e) => setSectionForm({ ...sectionForm, metric2Label: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="wsM3">Metric 3 Label</label>
                <input
                  id="wsM3"
                  type="text"
                  className="form-control"
                  value={sectionForm.metric3Label}
                  onChange={(e) => setSectionForm({ ...sectionForm, metric3Label: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="editor-section-card">
            <div className="editor-section-head">
              <div className="editor-section-head-left">
                <span className="editor-section-icon"><Star size={15} /></span>
                <div>
                  <div className="editor-section-title">Homepage Selected Work &amp; Card CTA</div>
                  <div className="editor-section-desc">Controls featured projects header and card button text</div>
                </div>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="wsHomeEyebrow">Homepage Eyebrow</label>
                <input
                  id="wsHomeEyebrow"
                  type="text"
                  className="form-control"
                  value={sectionForm.homeEyebrow}
                  onChange={(e) => setSectionForm({ ...sectionForm, homeEyebrow: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="wsHomeTitle">Homepage Section Title</label>
                <input
                  id="wsHomeTitle"
                  type="text"
                  className="form-control"
                  value={sectionForm.homeTitle}
                  onChange={(e) => setSectionForm({ ...sectionForm, homeTitle: e.target.value })}
                />
              </div>
            </div>
            <div className="form-row-3">
              <div className="form-group">
                <label className="form-label" htmlFor="wsHomeCta">View All CTA Text</label>
                <input
                  id="wsHomeCta"
                  type="text"
                  className="form-control"
                  value={sectionForm.homeCtaLabel}
                  onChange={(e) => setSectionForm({ ...sectionForm, homeCtaLabel: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="wsCardCta">Project Card CTA Label</label>
                <input
                  id="wsCardCta"
                  type="text"
                  className="form-control"
                  value={sectionForm.cardCtaLabel}
                  onChange={(e) => setSectionForm({ ...sectionForm, cardCtaLabel: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="wsHomeMax">Max Featured Cards</label>
                <input
                  id="wsHomeMax"
                  type="number"
                  min={1}
                  max={8}
                  className="form-control"
                  value={sectionForm.homeMaxFeatured}
                  onChange={(e) => setSectionForm({ ...sectionForm, homeMaxFeatured: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="editor-section-card">
            <div className="editor-section-head">
              <div className="editor-section-head-left">
                <span className="editor-section-icon"><Sparkles size={15} /></span>
                <div>
                  <div className="editor-section-title">Google Play Proof Strip &amp; Founder CTA</div>
                  <div className="editor-section-desc">Bottom conversion blocks on /work and /work/:slug</div>
                </div>
              </div>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={sectionForm.playBandVisible !== false}
                  onChange={(e) => setSectionForm({ ...sectionForm, playBandVisible: e.target.checked })}
                  style={{ width: '15px', height: '15px' }}
                />
                <span>Show Play Band</span>
              </label>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="wsPlayEye">Play Band Eyebrow</label>
                <input
                  id="wsPlayEye"
                  type="text"
                  className="form-control"
                  value={sectionForm.playBandEyebrow}
                  onChange={(e) => setSectionForm({ ...sectionForm, playBandEyebrow: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="wsPlayTitle">Play Band Heading</label>
                <input
                  id="wsPlayTitle"
                  type="text"
                  className="form-control"
                  value={sectionForm.playBandTitle}
                  onChange={(e) => setSectionForm({ ...sectionForm, playBandTitle: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="wsPlayDesc">Play Band Description</label>
              <textarea
                id="wsPlayDesc"
                rows="2"
                className="form-control"
                value={sectionForm.playBandDesc}
                onChange={(e) => setSectionForm({ ...sectionForm, playBandDesc: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="wsPlayWa">Play Band WhatsApp Message</label>
              <input
                id="wsPlayWa"
                type="text"
                className="form-control"
                value={sectionForm.playBandWhatsAppMsg}
                onChange={(e) => setSectionForm({ ...sectionForm, playBandWhatsAppMsg: e.target.value })}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="wsFndEye">Founder CTA Eyebrow</label>
                <input
                  id="wsFndEye"
                  type="text"
                  className="form-control"
                  value={sectionForm.founderCardEyebrow}
                  onChange={(e) => setSectionForm({ ...sectionForm, founderCardEyebrow: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="wsFndTitle">Founder CTA Headline</label>
                <input
                  id="wsFndTitle"
                  type="text"
                  className="form-control"
                  value={sectionForm.founderCardTitle}
                  onChange={(e) => setSectionForm({ ...sectionForm, founderCardTitle: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="wsFndDesc">Founder CTA Description</label>
              <textarea
                id="wsFndDesc"
                rows="2"
                className="form-control"
                value={sectionForm.founderCardDesc}
                onChange={(e) => setSectionForm({ ...sectionForm, founderCardDesc: e.target.value })}
              />
            </div>
          </div>

          <div className="editor-section-card">
            <div className="editor-section-head">
              <div className="editor-section-head-left">
                <span className="editor-section-icon"><FlaskConical size={15} /></span>
                <div>
                  <div className="editor-section-title">Prototypes Tab Settings (/work)</div>
                  <div className="editor-section-desc">Isolated tab showing thumbnail, title, description &amp; view button only (hidden from All Work)</div>
                </div>
              </div>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={sectionForm.prototypeTabVisible !== false}
                  onChange={(e) => setSectionForm({ ...sectionForm, prototypeTabVisible: e.target.checked })}
                  style={{ width: '15px', height: '15px' }}
                />
                <span>Show Prototypes Tab</span>
              </label>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="wsProtoLabel">Tab Label</label>
                <input
                  id="wsProtoLabel"
                  type="text"
                  className="form-control"
                  value={sectionForm.prototypeTabLabel || ''}
                  onChange={(e) => setSectionForm({ ...sectionForm, prototypeTabLabel: e.target.value })}
                  placeholder="Prototypes"
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="wsProtoCta">Default Card Button Text</label>
                <input
                  id="wsProtoCta"
                  type="text"
                  className="form-control"
                  value={sectionForm.prototypeCtaLabel || ''}
                  onChange={(e) => setSectionForm({ ...sectionForm, prototypeCtaLabel: e.target.value })}
                  placeholder="View Prototype"
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="wsProtoIntro">Tab Intro Note (Optional)</label>
              <textarea
                id="wsProtoIntro"
                rows="2"
                className="form-control"
                value={sectionForm.prototypeTabIntro || ''}
                onChange={(e) => setSectionForm({ ...sectionForm, prototypeTabIntro: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="wsProtoEmpty">Empty State Message</label>
              <textarea
                id="wsProtoEmpty"
                rows="2"
                className="form-control"
                value={sectionForm.prototypeEmptyText || ''}
                onChange={(e) => setSectionForm({ ...sectionForm, prototypeEmptyText: e.target.value })}
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* UPGRADED STUDIO CASE STUDY EDITOR MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProject ? 'Edit Case Study' : 'Create New Case Study'}
        subtitle={`Live route: /work/${computedSlug}`}
        headerBadge={
          <span className={`badge badge-${(formData.status || 'published').toLowerCase()}`}>
            {formData.status || 'Published'}
          </span>
        }
        subHeader={modalSubHeader}
        maxWidth="920px"
        bodyClassName="modal-body-tinted"
        footer={
          <div className="editor-footer-bar">
            <div className="editor-footer-nav">
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={activeTabIdx <= 0}
                onClick={() => setActiveTab(TAB_ORDER[Math.max(0, activeTabIdx - 1)])}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              >
                <ChevronLeft size={14} />
                <span>Previous</span>
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={activeTabIdx >= TAB_ORDER.length - 1}
                onClick={() => setActiveTab(TAB_ORDER[Math.min(TAB_ORDER.length - 1, activeTabIdx + 1)])}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
              >
                <span>Next</span>
                <ChevronRight size={14} />
              </button>
            </div>

            <div className="editor-footer-actions">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-lime btn-sm"
                onClick={handleSave}
                disabled={saving || isBusyUploading}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <Check size={14} />
                <span>{saving ? 'Saving to Firestore...' : 'Save Case Study'}</span>
              </button>
            </div>
          </div>
        }
      >
        <form onSubmit={handleSave} className="editor-sections-stack">
          {/* TAB 1: BASICS, CLIENT DETAILS, LINKS & CARD */}
          {activeTab === 'basics' && (
            <>
              {/* Section 1: Core Identity & Classification */}
              <div className="editor-section-card">
                <div className="editor-section-head">
                  <div className="editor-section-head-left">
                    <span className="editor-section-icon"><LayoutGrid size={15} /></span>
                    <div>
                      <div className="editor-section-title">Core Identity &amp; Classification</div>
                      <div className="editor-section-desc">Primary project title, URL slug, order, and filter categories</div>
                    </div>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="title">Project Title *</label>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      className="form-control"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="e.g. Patel Institute Dongargaon (PID)"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="id">Slug / URL Identifier</label>
                    <div className="editor-input-group">
                      <span className="editor-input-prefix">/work/</span>
                      <input
                        type="text"
                        id="id"
                        name="id"
                        className="form-control"
                        value={formData.id}
                        onChange={handleChange}
                        placeholder="pid-education"
                      />
                    </div>
                  </div>
                </div>

                <div className="form-row-3">
                  <div className="form-group">
                    <label className="form-label" htmlFor="projectType">Project Type</label>
                    <select
                      id="projectType"
                      name="projectType"
                      className="form-control"
                      value={formData.projectType}
                      onChange={handleChange}
                    >
                      {PROJECT_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="order">Display Order</label>
                    <input
                      type="number"
                      id="order"
                      name="order"
                      className="form-control"
                      value={formData.order}
                      onChange={handleChange}
                      min={0}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="year">Launch Year</label>
                    <input
                      type="text"
                      id="year"
                      name="year"
                      className="form-control"
                      value={formData.year}
                      onChange={handleChange}
                      placeholder="2026"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="badgeText">Case Study Hero Badge</label>
                    <input
                      type="text"
                      id="badgeText"
                      name="badgeText"
                      className="form-control"
                      value={formData.badgeText}
                      onChange={handleChange}
                      placeholder="e.g. CLIENT ECOSYSTEM • LIVE"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="verificationStatus">Verification Status Chip</label>
                    <input
                      type="text"
                      id="verificationStatus"
                      name="verificationStatus"
                      className="form-control"
                      value={formData.verificationStatus}
                      onChange={handleChange}
                      placeholder="e.g. Live in Production / Live on Google Play"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="categoryLabel">Category Label</label>
                    <input
                      type="text"
                      id="categoryLabel"
                      name="categoryLabel"
                      className="form-control"
                      value={formData.categoryLabel}
                      onChange={handleChange}
                      placeholder="e.g. EDUCATION ERP • WEB, APPS & IOT"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="mockTitle">Fallback Poster Title</label>
                    <input
                      type="text"
                      id="mockTitle"
                      name="mockTitle"
                      className="form-control"
                      value={formData.mockTitle}
                      onChange={handleChange}
                      placeholder="Auto-uses title if blank"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="tagline">Card &amp; Hero Summary Tagline</label>
                  <textarea
                    id="tagline"
                    name="tagline"
                    className="form-control"
                    rows="2"
                    value={formData.tagline}
                    onChange={handleChange}
                    placeholder="Crisp 1–2 line summary shown on the project card and case study banner..."
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Filter Tabs Membership</label>
                  <div className="editor-tags-grid">
                    {CATEGORY_TAGS.map((tag) => {
                      const active = selectedCategoryTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleCategoryTag(tag)}
                          className={`editor-tag-chip ${active ? 'is-selected' : ''}`}
                        >
                          <span className="editor-tag-dot" aria-hidden="true" />
                          <span>{tag}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Section 2: Client & Verification Details */}
              <div className="editor-section-card">
                <div className="editor-section-head">
                  <div className="editor-section-head-left">
                    <span className="editor-section-icon"><Building2 size={15} /></span>
                    <div>
                      <div className="editor-section-title">Client &amp; Project Details</div>
                      <div className="editor-section-desc">Shown inside the Case Study Snapshot &amp; Verification Box</div>
                    </div>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="client">Client / Owner Name</label>
                    <input
                      type="text"
                      id="client"
                      name="client"
                      className="form-control"
                      value={formData.client}
                      onChange={handleChange}
                      placeholder="e.g. Patel Institute Dongargaon"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="clientFounder">Founder / Director Name</label>
                    <input
                      type="text"
                      id="clientFounder"
                      name="clientFounder"
                      className="form-control"
                      value={formData.clientFounder}
                      onChange={handleChange}
                      placeholder="e.g. Mr. Temlal Patel (Founder & Director)"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="clientPhone">Official Client Phone</label>
                    <input
                      type="text"
                      id="clientPhone"
                      name="clientPhone"
                      className="form-control"
                      value={formData.clientPhone}
                      onChange={handleChange}
                      placeholder="+91 ..."
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="location">Short City / Location</label>
                    <input
                      type="text"
                      id="location"
                      name="location"
                      className="form-control"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="Dongargaon, Chhattisgarh"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="clientAddress">Full Office / Campus Address</label>
                  <input
                    type="text"
                    id="clientAddress"
                    name="clientAddress"
                    className="form-control"
                    value={formData.clientAddress}
                    onChange={handleChange}
                    placeholder="Full verifiable address"
                  />
                </div>

                <div className="form-row-3">
                  <div className="form-group">
                    <label className="form-label" htmlFor="industry">Industry</label>
                    <input type="text" id="industry" name="industry" className="form-control" value={formData.industry} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="timeline">Delivery Timeline</label>
                    <input type="text" id="timeline" name="timeline" className="form-control" value={formData.timeline} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="role">Our Role</label>
                    <input type="text" id="role" name="role" className="form-control" value={formData.role} onChange={handleChange} />
                  </div>
                </div>
              </div>

              {/* Section 3: Live Links & Connected Ecosystem */}
              <div className="editor-section-card">
                <div className="editor-section-head">
                  <div className="editor-section-head-left">
                    <span className="editor-section-icon"><Link2 size={15} /></span>
                    <div>
                      <div className="editor-section-title">Live Links &amp; Connected Ecosystem</div>
                      <div className="editor-section-desc">Website URL, Google Play Store listings, and linked app cards</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => addListItem('playStoreUrls', { label: '', url: '', packageId: '' })}
                  >
                    + Add Play Link
                  </button>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="liveUrl">Live Website URL</label>
                  <div className="editor-input-group">
                    <input
                      type="url"
                      id="liveUrl"
                      name="liveUrl"
                      className="form-control"
                      value={formData.liveUrl}
                      onChange={handleChange}
                      placeholder="https://www.example.com"
                    />
                    {formData.liveUrl && (
                      <a
                        href={formData.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="editor-input-suffix-btn"
                        title="Open live website"
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>

                {formData.playStoreUrls.length > 0 && (
                  <div className="form-group">
                    <label className="form-label">Google Play Store Links ({formData.playStoreUrls.length})</label>
                    {formData.playStoreUrls.map((item, idx) => (
                      <div key={idx} className="editor-subcard" style={{ padding: '10px 12px' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr 1fr auto', gap: '8px', alignItems: 'center' }}>
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Label (e.g. Student App)"
                            value={item.label}
                            onChange={(e) => updateListItem('playStoreUrls', idx, 'label', e.target.value)}
                          />
                          <input
                            type="url"
                            className="form-control"
                            placeholder="https://play.google.com/store/apps/details?id=..."
                            value={item.url}
                            onChange={(e) => updateListItem('playStoreUrls', idx, 'url', e.target.value)}
                          />
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Package ID"
                            value={item.packageId || ''}
                            onChange={(e) => updateListItem('playStoreUrls', idx, 'packageId', e.target.value)}
                          />
                          <button
                            type="button"
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => removeListItem('playStoreUrls', idx)}
                            aria-label="Remove Play Store link"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="parentProjectId">Parent Ecosystem Slug (Optional)</label>
                    <input
                      type="text"
                      id="parentProjectId"
                      name="parentProjectId"
                      className="form-control"
                      value={formData.parentProjectId}
                      onChange={handleChange}
                      placeholder="e.g. pid-education"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="relatedProjectsInput">Related Project Slugs</label>
                    <input
                      type="text"
                      id="relatedProjectsInput"
                      name="relatedProjectsInput"
                      className="form-control"
                      value={formData.relatedProjectsInput}
                      onChange={handleChange}
                      placeholder="pid-student-app, pid-parent-app"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Collapsible Card Spec Overrides */}
              <div className="editor-section-card">
                <button
                  type="button"
                  className="editor-collapse-toggle"
                  onClick={() => setOverridesOpen((prev) => !prev)}
                  aria-expanded={overridesOpen}
                >
                  <div className="editor-section-head-left">
                    <span className="editor-section-icon"><SlidersHorizontal size={15} /></span>
                    <div>
                      <div className="editor-section-title">Project Card Custom Spec Overrides (Optional)</div>
                      <div className="editor-section-desc">
                        Override card badge &amp; spec strip text — leave blank to auto-derive from Client &amp; Pricing
                      </div>
                    </div>
                  </div>
                  {overridesOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>

                {overridesOpen && (
                  <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)' }}>
                    <div className="form-row-3">
                      <div className="form-group">
                        <label className="form-label" htmlFor="cardKindLabel">Card Type Pill</label>
                        <input
                          type="text"
                          id="cardKindLabel"
                          name="cardKindLabel"
                          className="form-control"
                          value={formData.cardKindLabel}
                          onChange={handleChange}
                          placeholder="e.g. Client Project"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor="cardLeftMetaLabel">Spec Left Label</label>
                        <input
                          type="text"
                          id="cardLeftMetaLabel"
                          name="cardLeftMetaLabel"
                          className="form-control"
                          value={formData.cardLeftMetaLabel}
                          onChange={handleChange}
                          placeholder="e.g. Founder / Client"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor="cardLeftMetaValue">Spec Left Value</label>
                        <input
                          type="text"
                          id="cardLeftMetaValue"
                          name="cardLeftMetaValue"
                          className="form-control"
                          value={formData.cardLeftMetaValue}
                          onChange={handleChange}
                          placeholder="e.g. Mr. Temlal Patel"
                        />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label" htmlFor="cardRightMetaLabel">Spec Right Label</label>
                        <input
                          type="text"
                          id="cardRightMetaLabel"
                          name="cardRightMetaLabel"
                          className="form-control"
                          value={formData.cardRightMetaLabel}
                          onChange={handleChange}
                          placeholder="e.g. Project Value / In Full Suite"
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label" htmlFor="cardRightMetaValue">Spec Right Value</label>
                        <input
                          type="text"
                          id="cardRightMetaValue"
                          name="cardRightMetaValue"
                          className="form-control"
                          value={formData.cardRightMetaValue}
                          onChange={handleChange}
                          placeholder="e.g. ₹1,20,000"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Section 5: Publishing Controls */}
              <div className="editor-section-card">
                <div className="editor-switches-grid">
                  <div
                    role="switch"
                    tabIndex={0}
                    aria-checked={formData.featured}
                    className={`editor-switch-card ${formData.featured ? 'is-on' : ''}`}
                    onClick={() => setFormData((prev) => ({ ...prev, featured: !prev.featured }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setFormData((prev) => ({ ...prev, featured: !prev.featured }));
                      }
                    }}
                  >
                    <div>
                      <div className="editor-switch-label">Feature on Home</div>
                      <div className="editor-switch-sub">Show in Selected Work</div>
                    </div>
                    <span className="editor-toggle-pill" aria-hidden="true" />
                  </div>

                  <div
                    role="switch"
                    tabIndex={0}
                    aria-checked={formData.isPrototype}
                    className={`editor-switch-card ${formData.isPrototype ? 'is-on' : ''}`}
                    onClick={() => setFormData((prev) => ({ ...prev, isPrototype: !prev.isPrototype }))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setFormData((prev) => ({ ...prev, isPrototype: !prev.isPrototype }));
                      }
                    }}
                  >
                    <div>
                      <div className="editor-switch-label">Prototype Flag</div>
                      <div className="editor-switch-sub">Marks data pending</div>
                    </div>
                    <span className="editor-toggle-pill" aria-hidden="true" />
                  </div>

                  <div className="editor-switch-card" style={{ cursor: 'default' }}>
                    <div style={{ width: '100%' }}>
                      <div className="editor-switch-label" style={{ marginBottom: '6px' }}>Publish Status</div>
                      <div className="editor-status-segment">
                        <button
                          type="button"
                          className={`editor-status-opt ${formData.status === 'Published' ? 'is-published' : ''}`}
                          onClick={() => setFormData((prev) => ({ ...prev, status: 'Published' }))}
                        >
                          Published
                        </button>
                        <button
                          type="button"
                          className={`editor-status-opt ${formData.status === 'Draft' ? 'is-draft' : ''}`}
                          onClick={() => setFormData((prev) => ({ ...prev, status: 'Draft' }))}
                        >
                          Draft
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TAB 2: MEDIA & FEATURE GALLERY (CLOUDINARY POWERED) */}
          {activeTab === 'media' && (
            <>
              {/* Cover Poster Card */}
              <div className="editor-section-card">
                <div className="editor-section-head">
                  <div className="editor-section-head-left">
                    <span className="editor-section-icon"><ImageIcon size={15} /></span>
                    <div>
                      <div className="editor-section-title">Project Card Thumbnail / Cover Poster</div>
                      <div className="editor-section-desc">16:10 aspect ratio recommended — auto-optimized via Cloudinary</div>
                    </div>
                  </div>
                </div>

                <div className="editor-cover-split">
                  <div className="editor-cover-preview">
                    {formData.coverImage ? (
                      <img src={formData.coverImage} alt="Cover preview" />
                    ) : (
                      <>
                        <ImageIcon size={24} />
                        <span>No cover uploaded</span>
                      </>
                    )}
                  </div>

                  <div>
                    <div className="form-group">
                      <label className="form-label" htmlFor="coverImage">Cover Image URL</label>
                      <input
                        type="text"
                        id="coverImage"
                        name="coverImage"
                        className="form-control"
                        value={formData.coverImage}
                        onChange={handleChange}
                        placeholder="https://res.cloudinary.com/... or /images/projects/slug/cover.webp"
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <label
                        className="btn btn-navy btn-sm"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          cursor: uploadingCover ? 'wait' : 'pointer'
                        }}
                      >
                        <Upload size={14} />
                        <span>{uploadingCover ? 'Uploading to Cloudinary...' : 'Upload Cover to Cloudinary'}</span>
                        <input type="file" accept="image/*" hidden onChange={handleCoverUpload} disabled={uploadingCover} />
                      </label>
                      {formData.coverImage && (
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => setFormData((prev) => ({ ...prev, coverImage: '' }))}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                        >
                          <Trash2 size={13} />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                    <p className="form-helper" style={{ marginTop: '8px' }}>
                      Uploads securely via signed Cloudinary signature to <code>leovantage/projects/{computedSlug}</code>.
                    </p>
                  </div>
                </div>
              </div>

              {/* Feature Graphics & Screenshots Gallery */}
              <div className="editor-section-card">
                <div className="editor-section-head">
                  <div className="editor-section-head-left">
                    <span className="editor-section-icon"><Images size={15} /></span>
                    <div>
                      <div className="editor-section-title">
                        Inside Feature Graphics &amp; Screenshots ({formData.gallery.length})
                      </div>
                      <div className="editor-section-desc">
                        Displayed inside the Case Study gallery &amp; fullscreen lightbox
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <label
                      className="btn btn-navy btn-sm"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: bulkUploadingLabel ? 'wait' : 'pointer'
                      }}
                    >
                      <Upload size={13} />
                      <span>{bulkUploadingLabel || 'Bulk Upload Cloudinary'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        hidden
                        onChange={handleBulkGalleryUpload}
                        disabled={Boolean(bulkUploadingLabel) || uploadingGalleryIdx !== null}
                      />
                    </label>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => addListItem('gallery', { url: '', caption: '', type: 'desktop' })}
                    >
                      + Empty Slot
                    </button>
                  </div>
                </div>

                {formData.gallery.length === 0 ? (
                  <div
                    style={{
                      padding: '28px 18px',
                      textAlign: 'center',
                      borderRadius: '12px',
                      border: '1px dashed var(--border-medium)',
                      background: 'var(--bg-card-muted)',
                      color: 'var(--text-muted)',
                      fontSize: '0.82rem'
                    }}
                  >
                    No feature graphics added yet. Click <strong>Bulk Upload Cloudinary</strong> above to upload desktop &amp; mobile screens at once.
                  </div>
                ) : (
                  <div className="editor-gallery-grid">
                    {formData.gallery.map((g, idx) => (
                      <div key={idx} className="editor-gallery-item">
                        <div className="editor-gallery-thumb-wrap">
                          {g.url ? (
                            <img src={g.url} alt={g.caption || `Graphic ${idx + 1}`} />
                          ) : (
                            <ImageIcon size={22} />
                          )}
                          <span className="editor-gallery-badge">
                            #{idx + 1} • {(g.type || 'desktop').toUpperCase()}
                          </span>
                          <div className="editor-gallery-actions">
                            <label
                              className="editor-gallery-icon-btn"
                              title="Upload replacement to Cloudinary"
                              style={{ cursor: uploadingGalleryIdx === idx ? 'wait' : 'pointer' }}
                            >
                              <Upload size={12} />
                              <input
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={(e) => handleGalleryUpload(idx, e)}
                                disabled={uploadingGalleryIdx !== null || Boolean(bulkUploadingLabel)}
                              />
                            </label>
                            <button
                              type="button"
                              className="editor-gallery-icon-btn"
                              onClick={() => moveListItem('gallery', idx, -1)}
                              disabled={idx === 0}
                              title="Move earlier"
                              aria-label="Move graphic up"
                            >
                              <ArrowUp size={12} />
                            </button>
                            <button
                              type="button"
                              className="editor-gallery-icon-btn"
                              onClick={() => moveListItem('gallery', idx, 1)}
                              disabled={idx === formData.gallery.length - 1}
                              title="Move later"
                              aria-label="Move graphic down"
                            >
                              <ArrowDown size={12} />
                            </button>
                            <button
                              type="button"
                              className="editor-gallery-icon-btn is-danger"
                              onClick={() => removeListItem('gallery', idx)}
                              title="Delete graphic"
                              aria-label="Remove screenshot"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>

                        <div className="editor-gallery-fields">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Feature graphic caption"
                            value={g.caption}
                            onChange={(e) => updateListItem('gallery', idx, 'caption', e.target.value)}
                          />
                          <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '6px' }}>
                            <input
                              type="text"
                              className="form-control"
                              placeholder="Image URL"
                              value={g.url}
                              onChange={(e) => updateListItem('gallery', idx, 'url', e.target.value)}
                            />
                            <select
                              className="form-control"
                              value={g.type || 'desktop'}
                              onChange={(e) => updateListItem('gallery', idx, 'type', e.target.value)}
                            >
                              <option value="desktop">Desktop</option>
                              <option value="mobile">Mobile</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Walkthrough Video */}
              <div className="editor-section-card">
                <div className="editor-section-head">
                  <div className="editor-section-head-left">
                    <span className="editor-section-icon"><Video size={15} /></span>
                    <div>
                      <div className="editor-section-title">Optional Walkthrough Video</div>
                      <div className="editor-section-desc">Direct MP4 / Cloudinary video link displayed inside the case study</div>
                    </div>
                  </div>
                </div>
                <div className="form-group">
                  <input
                    type="url"
                    id="videoUrl"
                    name="videoUrl"
                    className="form-control"
                    value={formData.videoUrl}
                    onChange={handleChange}
                    placeholder="https://res.cloudinary.com/.../demo.mp4"
                  />
                </div>
              </div>
            </>
          )}

          {/* TAB 3: STORY, CHALLENGES & STATS */}
          {activeTab === 'story' && (
            <>
              <div className="editor-section-card">
                <div className="editor-section-head">
                  <div className="editor-section-head-left">
                    <span className="editor-section-icon"><Wrench size={15} /></span>
                    <div>
                      <div className="editor-section-title">Architecture, Tech Stack &amp; Deliverables</div>
                      <div className="editor-section-desc">Platforms connected, tools used, and bullet deliverables</div>
                    </div>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="platformsInput">Platforms Built (Comma-separated)</label>
                    <input
                      type="text"
                      id="platformsInput"
                      name="platformsInput"
                      className="form-control"
                      value={formData.platformsInput}
                      onChange={handleChange}
                      placeholder="Public Website, Admin Portal, Student App, Parent App"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="techInput">Tech Stack (Comma-separated)</label>
                    <input
                      type="text"
                      id="techInput"
                      name="techInput"
                      className="form-control"
                      value={formData.techInput}
                      onChange={handleChange}
                      placeholder="Next.js 16, Firebase, Capacitor, Kotlin"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="deliverablesInput">Deliverables List (One per line)</label>
                  <textarea
                    id="deliverablesInput"
                    name="deliverablesInput"
                    className="form-control"
                    rows="3"
                    value={formData.deliverablesInput}
                    onChange={handleChange}
                    placeholder="SEO Website&#10;Admin Dashboard&#10;Android Mobile App"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="problem">The Problem</label>
                    <textarea id="problem" name="problem" className="form-control" rows="3" value={formData.problem} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="solution">The Solution</label>
                    <textarea id="solution" name="solution" className="form-control" rows="3" value={formData.solution} onChange={handleChange} />
                  </div>
                </div>
              </div>

              {/* Outcome Stats Card */}
              <div className="editor-section-card">
                <div className="editor-section-head">
                  <div className="editor-section-head-left">
                    <span className="editor-section-icon"><BarChart3 size={15} /></span>
                    <div>
                      <div className="editor-section-title">Verified Outcome Stats ({formData.stats.length})</div>
                      <div className="editor-section-desc">Shown in the dark outcome strip inside the case study</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => addListItem('stats', { label: '', value: '' })}
                  >
                    + Add Stat
                  </button>
                </div>

                {formData.stats.map((st, idx) => (
                  <div
                    key={idx}
                    style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr auto', gap: '8px', marginBottom: idx === formData.stats.length - 1 ? 0 : '8px' }}
                  >
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Label (e.g. Connected Platforms)"
                      value={st.label}
                      onChange={(e) => updateListItem('stats', idx, 'label', e.target.value)}
                    />
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Value (e.g. 5 or ESP32 RFID)"
                      value={st.value}
                      onChange={(e) => updateListItem('stats', idx, 'value', e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => removeListItem('stats', idx)}
                      aria-label="Remove stat"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Engineering Challenges Card */}
              <div className="editor-section-card">
                <div className="editor-section-head">
                  <div className="editor-section-head-left">
                    <span className="editor-section-icon"><FileText size={15} /></span>
                    <div>
                      <div className="editor-section-title">Engineering Challenges ({formData.challenges.length})</div>
                      <div className="editor-section-desc">Obstacle → Solution → Verified Impact deep-dive cards</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      addListItem('challenges', { title: '', challenge: '', solution: '', impact: '' })
                    }
                  >
                    + Add Challenge
                  </button>
                </div>

                {formData.challenges.map((ch, idx) => (
                  <div key={idx} className="editor-subcard">
                    <div className="editor-subcard-head">
                      <span className="editor-index-pill">0{idx + 1}</span>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Challenge Title (e.g. Real-Time RFID Sync)"
                        value={ch.title}
                        onChange={(e) => updateListItem('challenges', idx, 'title', e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => removeListItem('challenges', idx)}
                        aria-label="Remove challenge"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="form-row">
                      <textarea
                        className="form-control"
                        rows="2"
                        placeholder="Obstacle / Challenge"
                        value={ch.challenge}
                        onChange={(e) => updateListItem('challenges', idx, 'challenge', e.target.value)}
                      />
                      <textarea
                        className="form-control"
                        rows="2"
                        placeholder="Engineering Solution"
                        value={ch.solution}
                        onChange={(e) => updateListItem('challenges', idx, 'solution', e.target.value)}
                      />
                    </div>
                    <input
                      type="text"
                      className="form-control"
                      style={{ marginTop: '8px' }}
                      placeholder="Verified Impact (e.g. Tap-to-cloud attendance sync)"
                      value={ch.impact || ''}
                      onChange={(e) => updateListItem('challenges', idx, 'impact', e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {/* TAB 4: PRICING GUIDE & VERIFIED REVIEW */}
          {activeTab === 'pricing' && (
            <>
              <div className="editor-section-card">
                <div className="editor-section-head">
                  <div className="editor-section-head-left">
                    <span className="editor-section-icon"><Award size={15} /></span>
                    <div>
                      <div className="editor-section-title">Investment &amp; Delivery Guide</div>
                      <div className="editor-section-desc">Shown on the project card spec strip and Case Study pricing box</div>
                    </div>
                  </div>
                </div>

                <div className="form-row-3">
                  <div className="form-group">
                    <label className="form-label" htmlFor="pricingTierLabel">Investment Tier Label</label>
                    <input
                      type="text"
                      id="pricingTierLabel"
                      name="pricingTierLabel"
                      className="form-control"
                      value={formData.pricingTierLabel}
                      onChange={handleChange}
                      placeholder="e.g. Enterprise Multi-App Ecosystem"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="pricingStartingRange">Project Value / Range</label>
                    <input
                      type="text"
                      id="pricingStartingRange"
                      name="pricingStartingRange"
                      className="form-control"
                      value={formData.pricingStartingRange}
                      onChange={handleChange}
                      placeholder="e.g. ₹1,20,000 or ₹18,000 – ₹35,000"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="pricingTimelineEstimate">Est. Delivery</label>
                    <input
                      type="text"
                      id="pricingTimelineEstimate"
                      name="pricingTimelineEstimate"
                      className="form-control"
                      value={formData.pricingTimelineEstimate}
                      onChange={handleChange}
                      placeholder="e.g. 10–14 Weeks"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="pricingNote">Pricing Explanation Note</label>
                  <textarea
                    id="pricingNote"
                    name="pricingNote"
                    className="form-control"
                    rows="2"
                    value={formData.pricingNote}
                    onChange={handleChange}
                  />
                </div>

                <div
                  role="switch"
                  tabIndex={0}
                  aria-checked={formData.pricingIsPrototype}
                  className={`editor-switch-card ${formData.pricingIsPrototype ? 'is-on' : ''}`}
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, pricingIsPrototype: !prev.pricingIsPrototype }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setFormData((prev) => ({ ...prev, pricingIsPrototype: !prev.pricingIsPrototype }));
                    }
                  }}
                >
                  <div>
                    <div className="editor-switch-label">Mark as Indicative Estimate</div>
                    <div className="editor-switch-sub">Shows an &quot;Indicative Estimate&quot; badge next to the price</div>
                  </div>
                  <span className="editor-toggle-pill" aria-hidden="true" />
                </div>
              </div>

              <div className="editor-section-card">
                <div className="editor-section-head">
                  <div className="editor-section-head-left">
                    <span className="editor-section-icon"><MessageSquareQuote size={15} /></span>
                    <div>
                      <div className="editor-section-title">Client Review &amp; WhatsApp Conversion</div>
                      <div className="editor-section-desc">Link a live Firestore review or enter a verified client quote</div>
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="reviewRefId">Link Live Verified Review (Reviews Collection)</label>
                  <select
                    id="reviewRefId"
                    name="reviewRefId"
                    className="form-control"
                    value={formData.reviewRefId}
                    onChange={handleChange}
                  >
                    <option value="">— No linked Firestore review (use fields below) —</option>
                    {reviews
                      .filter((r) => (r.status || 'Published') === 'Published')
                      .map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} — {r.project} ({r.stars || 5}★)
                        </option>
                      ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="quote">Client Quote (Fallback if no linked review)</label>
                  <textarea
                    id="quote"
                    name="quote"
                    className="form-control"
                    rows="2"
                    value={formData.quote}
                    onChange={handleChange}
                    placeholder="Enter verified client quote..."
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="author">Quote Author / Client Name</label>
                    <input type="text" id="author" name="author" className="form-control" value={formData.author} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="authorRole">Author Designation</label>
                    <input type="text" id="authorRole" name="authorRole" className="form-control" value={formData.authorRole} onChange={handleChange} placeholder="e.g. Director, Patel Institute Dongargaon" />
                  </div>
                </div>

                <div
                  role="switch"
                  tabIndex={0}
                  aria-checked={formData.verifiedClient}
                  className={`editor-switch-card ${formData.verifiedClient ? 'is-on' : ''}`}
                  style={{ marginBottom: '14px' }}
                  onClick={() => setFormData((prev) => ({ ...prev, verifiedClient: !prev.verifiedClient }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setFormData((prev) => ({ ...prev, verifiedClient: !prev.verifiedClient }));
                    }
                  }}
                >
                  <div>
                    <div className="editor-switch-label">Verified Real Client Quote</div>
                    <div className="editor-switch-sub">Displays the green ✓ Verified Client Feedback badge</div>
                  </div>
                  <span className="editor-toggle-pill" aria-hidden="true" />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="whatsappPrompt">Custom WhatsApp Pre-Filled Message</label>
                  <textarea
                    id="whatsappPrompt"
                    name="whatsappPrompt"
                    className="form-control"
                    rows="2"
                    value={formData.whatsappPrompt}
                    onChange={handleChange}
                    placeholder="Hi LeoVantage! I saw this case study and want to discuss a similar project."
                  />
                </div>
              </div>
            </>
          )}
        </form>
      </Modal>
    </div>
  );
}
