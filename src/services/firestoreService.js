import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';

// Helper to format Firestore dates safely
export function formatDate(timestamp) {
  if (!timestamp) return '—';
  if (timestamp.toDate) {
    return timestamp.toDate().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }
  if (typeof timestamp === 'string' || typeof timestamp === 'number') {
    return new Date(timestamp).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }
  return '—';
}

export function formatINR(val) {
  const num = typeof val === 'number' ? val : parseFloat(val) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(num);
}

/* ==========================================================================
   1. HERO BANNER
   ========================================================================== */
export async function getHeroBanner() {
  const snap = await getDoc(doc(db, 'site_hero', 'main'));
  if (snap.exists()) {
    return snap.data();
  }
  return {
    badge: 'Available for New Projects',
    headlinePart1: 'PLAN. BUILD.',
    headlinePart2: 'LAUNCH.',
    subcopy: 'We design and build websites and apps that are easy to use and built around your business goals.',
    primaryCtaText: 'EXPLORE SERVICES',
    primaryCtaLink: 'services',
    secondaryCtaText: 'VIEW OUR WORK',
    secondaryCtaLink: 'work',
    visibility: true
  };
}

export async function updateHeroBanner(data) {
  const ref = doc(db, 'site_hero', 'main');
  await setDoc(ref, {
    ...data,
    updatedAt: serverTimestamp()
  }, { merge: true });
}

/* ==========================================================================
   2. PROJECTS (CASE STUDIES & PORTFOLIO)
   ========================================================================== */
export function subscribeProjects(callback, onError) {
  const q = collection(db, 'projects');
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      items.sort((a, b) => (a.order || 0) - (b.order || 0));
      callback(items);
    },
    (err) => {
      console.error('[LeoVantage Admin] Projects subscription error:', err);
      if (typeof onError === 'function') onError(err);
    }
  );
}

export async function syncDefaultProjectsToFirestore(defaultProjects = [], existingProjects = [], overwrite = false) {
  const existingIds = new Set(existingProjects.map((p) => String(p.id)));
  let createdCount = 0;

  for (let i = 0; i < defaultProjects.length; i++) {
    const proj = defaultProjects[i];
    const targetId = String(proj.id || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!targetId) continue;
    if (!overwrite && existingIds.has(targetId)) continue;

    const ref = doc(db, 'projects', targetId);
    const payload = {
      ...proj,
      id: targetId,
      dataVersion: Math.max(2, Number(proj.dataVersion || 2)),
      coverImage: proj.coverImage || proj.image || '',
      image: proj.image || proj.coverImage || '',
      order: typeof proj.order === 'number' ? proj.order : i + 1,
      status: proj.status || 'Published',
      updatedAt: serverTimestamp()
    };

    if (!existingIds.has(targetId)) {
      payload.createdAt = serverTimestamp();
    }

    await setDoc(ref, payload, { merge: true });
    createdCount++;
  }

  return createdCount;
}

export async function saveProject(projectData) {
  const { id, preserveCreatedAt, ...data } = projectData;
  const rawSlug = id || data.title || 'project';
  const projectSlug = String(rawSlug)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const ref = doc(db, 'projects', projectSlug);

  const payload = {
    ...data,
    id: projectSlug,
    dataVersion: Math.max(2, Number(data.dataVersion || 2)),
    order: typeof data.order === 'number' ? data.order : parseInt(data.order, 10) || 0,
    status: data.status || 'Published',
    updatedAt: serverTimestamp()
  };

  // Preserve original createdAt when editing an existing project
  if (!preserveCreatedAt && !data.createdAt) {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      payload.createdAt = serverTimestamp();
    }
  }

  await setDoc(ref, payload, { merge: true });
  return projectSlug;
}

export async function deleteProject(id) {
  await deleteDoc(doc(db, 'projects', id));
}

/* ==========================================================================
   2B. PROTOTYPE PROJECTS (DEDICATED PROTOTYPES TAB — ISOLATED FROM ALL WORK)
   Stored in /projects with projectType: 'prototype' so existing published
   security rules apply immediately without requiring a separate rules deploy.
   ========================================================================== */
export async function savePrototypeProject(protoData) {
  const { id, preserveCreatedAt, ...data } = protoData;
  const baseRaw = id || data.title || 'prototype';
  const cleanBase = String(baseRaw)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'prototype';
  const protoSlug = id
    ? cleanBase
    : cleanBase.startsWith('proto-')
      ? cleanBase
      : `proto-${cleanBase}`;

  const ref = doc(db, 'projects', protoSlug);
  const description = String(data.description || data.tagline || '').trim();
  const coverImage = String(data.coverImage || data.image || '').trim();

  const payload = {
    id: protoSlug,
    projectType: 'prototype',
    isPrototype: false,
    featured: false,
    dataVersion: 2,
    title: String(data.title || '').trim(),
    description,
    tagline: description,
    coverImage,
    image: coverImage,
    liveUrl: String(data.liveUrl || '').trim(),
    ctaLabel: String(data.ctaLabel || '').trim(),
    order: Number.isFinite(Number(data.order)) ? parseInt(data.order, 10) : 1,
    status: data.status || 'Published',
    updatedAt: serverTimestamp()
  };

  if (!preserveCreatedAt && !data.createdAt) {
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      payload.createdAt = serverTimestamp();
    }
  }

  await setDoc(ref, payload, { merge: true });
  return protoSlug;
}

export async function deletePrototypeProject(id) {
  await deleteDoc(doc(db, 'projects', id));
}

/* ==========================================================================
   3. SERVICES & PRICING
   ========================================================================== */
export function subscribeServices(callback) {
  const q = collection(db, 'services');
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    items.sort((a, b) => (a.order || 0) - (b.order || 0));
    callback(items);
  });
}

export async function saveService(serviceData) {
  const { id, ...data } = serviceData;
  const serviceId = (id || data.title || 'service')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const ref = doc(db, 'services', serviceId);
  await setDoc(ref, {
    ...data,
    id: serviceId,
    order: typeof data.order === 'number' ? data.order : parseInt(data.order, 10) || 0,
    image: (data.image || '').trim(),
    status: data.status || 'Published',
    visibility: data.visibility !== false,
    updatedAt: serverTimestamp()
  }, { merge: true });
}

export async function syncDefaultServicesToFirestore(defaultServices = [], existingServices = [], overwrite = false) {
  const existingIds = new Set(existingServices.map((s) => String(s.id)));
  let count = 0;

  for (let i = 0; i < defaultServices.length; i++) {
    const srv = defaultServices[i];
    const targetId = String(srv.id || srv.title || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!targetId) continue;
    if (!overwrite && existingIds.has(targetId)) continue;

    await setDoc(
      doc(db, 'services', targetId),
      {
        ...srv,
        id: targetId,
        order: typeof srv.order === 'number' ? srv.order : i + 1,
        status: srv.status || 'Published',
        visibility: srv.visibility !== false,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
    count++;
  }

  return count;
}

export async function syncDefaultPricingToFirestore(defaultPackages = [], existingPackages = [], overwrite = false) {
  const existingIds = new Set(existingPackages.map((p) => String(p.id)));
  let count = 0;

  for (let i = 0; i < defaultPackages.length; i++) {
    const pkg = defaultPackages[i];
    const targetId = String(pkg.id || pkg.name || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!targetId) continue;
    if (!overwrite && existingIds.has(targetId)) continue;

    await setDoc(
      doc(db, 'pricing_packages', targetId),
      {
        ...pkg,
        id: targetId,
        order: typeof pkg.order === 'number' ? pkg.order : i + 1,
        status: pkg.status || 'Published',
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
    count++;
  }

  return count;
}

export async function deleteService(id) {
  await deleteDoc(doc(db, 'services', id));
}

export function subscribePricingPackages(callback) {
  const q = collection(db, 'pricing_packages');
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    items.sort((a, b) => (a.order || 0) - (b.order || 0));
    callback(items);
  });
}

export async function savePricingPackage(pkgData) {
  const { id, ...data } = pkgData;
  const pkgId = (id || data.name || 'package')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const ref = doc(db, 'pricing_packages', pkgId);
  await setDoc(ref, {
    ...data,
    id: pkgId,
    order: typeof data.order === 'number' ? data.order : parseInt(data.order, 10) || 0,
    status: data.status || 'Published',
    updatedAt: serverTimestamp()
  }, { merge: true });
}

export async function deletePricingPackage(id) {
  await deleteDoc(doc(db, 'pricing_packages', id));
}

/* ==========================================================================
   4. TEAM MEMBERS
   ========================================================================== */
export function subscribeTeamMembers(callback) {
  const q = collection(db, 'team_members');
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    items.sort((a, b) => (a.order || 0) - (b.order || 0));
    callback(items);
  });
}

export async function saveTeamMember(memberData) {
  const { id, ...data } = memberData;
  const memberId = id || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const ref = doc(db, 'team_members', memberId);
  await setDoc(ref, {
    ...data,
    id: memberId,
    status: data.status || 'Published',
    visibility: data.visibility !== false,
    updatedAt: serverTimestamp()
  }, { merge: true });
}

export async function deleteTeamMember(id) {
  await deleteDoc(doc(db, 'team_members', id));
}

/* ==========================================================================
   5. REVIEWS & TESTIMONIALS
   ========================================================================== */
export function subscribeReviews(callback) {
  const q = collection(db, 'reviews');
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
    items.sort((a, b) => {
      const aPending = (a.status || 'Published') === 'Pending' ? 0 : 1;
      const bPending = (b.status || 'Published') === 'Pending' ? 0 : 1;
      if (aPending !== bPending) return aPending - bPending;
      const orderA = typeof a.order === 'number' ? a.order : 9999;
      const orderB = typeof b.order === 'number' ? b.order : 9999;
      if (orderA !== orderB) return orderA - orderB;
      const timeA = a.createdAt?.seconds || 0;
      const timeB = b.createdAt?.seconds || 0;
      return timeB - timeA;
    });
    callback(items);
  });
}

export async function saveReview(reviewData) {
  const { id, ...data } = reviewData;
  if (id) {
    const ref = doc(db, 'reviews', String(id));
    await setDoc(ref, { ...data, updatedAt: serverTimestamp() }, { merge: true });
  } else {
    await addDoc(collection(db, 'reviews'), {
      ...data,
      status: data.status || 'Published',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }
}

export async function updateReviewStatus(id, status, extra = {}) {
  await updateDoc(doc(db, 'reviews', String(id)), {
    status,
    ...extra,
    updatedAt: serverTimestamp()
  });
}

const LEGACY_PROTOTYPE_REVIEW_IDS = new Set([
  'rev-1',
  'rev-2',
  'rev-3',
  'rev-4',
  'rev-5',
  'rev-6',
  'rev-7',
  'rev-8',
  'rev-9',
  'rev-10'
]);

const LEGACY_PROTOTYPE_REVIEW_NAMES = new Set([
  'anand kapoor',
  'sneha mehta',
  'vikram joshi',
  'rohan deshmukh',
  'manish nair',
  'siddharth sen',
  'radhika gupta',
  'dr. k. swaminathan',
  'tanmay bhattacharya',
  'liam campbell',
  'rajesh sharma',
  'priya desai',
  'vikram singh',
  'meera nair',
  'karan malhotra',
  'rohan verma',
  'neha gupta',
  'amit patel'
]);

const LEGACY_PROTOTYPE_REVIEW_TERMS = [
  'pid academy',
  'vp product, nextstep',
  'nextstep academy',
  'student retention jumped by 35%',
  'cut administrative queries by 70%',
  'hisaab',
  'boltshift',
  'spherix',
  'medicore',
  'savor bistro',
  'haven realty',
  'aura botanicals',
  'pulse media',
  'pulse city daily',
  'global client',
  'silicon valley engineering team',
  'checkout conversion jumped',
  'sample placeholder'
];

export function isLegacyPrototypeReview(rev) {
  if (!rev) return false;
  const id = String(rev.id || '').trim().toLowerCase();
  if (LEGACY_PROTOTYPE_REVIEW_IDS.has(id)) return true;
  const name = String(rev.name || '').trim().toLowerCase();
  if (LEGACY_PROTOTYPE_REVIEW_NAMES.has(name)) return true;
  const combined = `${rev.role || ''} ${rev.project || ''} ${rev.quote || ''}`.toLowerCase();
  return LEGACY_PROTOTYPE_REVIEW_TERMS.some((term) => combined.includes(term));
}

export async function syncDefaultReviewsToFirestore(defaultReviews, existingReviews = [], cleanLegacy = false) {
  let removedCount = 0;
  if (cleanLegacy) {
    for (const existing of existingReviews) {
      if (isLegacyPrototypeReview(existing)) {
        await deleteDoc(doc(db, 'reviews', String(existing.id)));
        removedCount++;
      }
    }
  }

  const remaining = cleanLegacy
    ? existingReviews.filter((r) => !isLegacyPrototypeReview(r))
    : existingReviews;
  const existingIds = new Set(remaining.map((r) => String(r.id)));
  const existingNames = new Set(remaining.map((r) => String(r.name || '').trim().toLowerCase()));
  let createdCount = 0;

  for (const rev of defaultReviews) {
    const targetId = String(rev.docId || `rev-${rev.id}`);
    const normalizedName = String(rev.name || '').trim().toLowerCase();
    if (!cleanLegacy && (existingIds.has(targetId) || (normalizedName && existingNames.has(normalizedName)))) {
      continue;
    }
    await setDoc(
      doc(db, 'reviews', targetId),
      {
        name: rev.name,
        role: rev.role,
        initials: rev.initials,
        project: rev.project,
        projectSlug: rev.projectSlug || '',
        stars: rev.stars,
        quote: rev.quote,
        order: rev.order,
        status: 'Published',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
    createdCount++;
  }

  return { createdCount, removedCount };
}

export async function deleteReview(id) {
  await deleteDoc(doc(db, 'reviews', String(id)));
}

/* ==========================================================================
   6. FAQS & PROCESS STEPS
   ========================================================================== */
export function subscribeFaqs(callback) {
  const q = collection(db, 'faqs');
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    items.sort((a, b) => (a.order || 0) - (b.order || 0));
    callback(items);
  });
}

export async function saveFaq(faqData) {
  const { id, ...data } = faqData;
  if (id) {
    await setDoc(doc(db, 'faqs', String(id)), { ...data, updatedAt: serverTimestamp() }, { merge: true });
  } else {
    await addDoc(collection(db, 'faqs'), {
      ...data,
      status: data.status || 'Published',
      createdAt: serverTimestamp()
    });
  }
}

export async function deleteFaq(id) {
  await deleteDoc(doc(db, 'faqs', String(id)));
}

export function subscribeProcessSteps(callback) {
  const q = collection(db, 'process_steps');
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    items.sort((a, b) => (a.order || 0) - (b.order || 0));
    callback(items);
  });
}

export async function saveProcessStep(stepData) {
  const { id, ...data } = stepData;
  const stepId = id || `step-${data.number || Date.now()}`;
  await setDoc(doc(db, 'process_steps', stepId), {
    ...data,
    status: data.status || 'Published',
    updatedAt: serverTimestamp()
  }, { merge: true });
}

export async function deleteProcessStep(id) {
  await deleteDoc(doc(db, 'process_steps', id));
}

/* ==========================================================================
   7. INQUIRIES CRM (LIVE SUBMISSIONS FROM WEBSITE)
   ========================================================================== */
export function subscribeInquiries(callback) {
  const q = collection(db, 'inquiries');
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    // Sort newest first
    items.sort((a, b) => {
      const timeA = a.createdAt?.seconds || (a.submittedAt ? new Date(a.submittedAt).getTime() : 0);
      const timeB = b.createdAt?.seconds || (b.submittedAt ? new Date(b.submittedAt).getTime() : 0);
      return timeB - timeA;
    });
    callback(items);
  });
}

export async function updateInquiryStatus(inquiryId, status) {
  await updateDoc(doc(db, 'inquiries', inquiryId), {
    status,
    updatedAt: serverTimestamp()
  });
}

export async function addInquiryNote(inquiryId, noteText, author = 'Admin') {
  const snap = await getDoc(doc(db, 'inquiries', inquiryId));
  if (snap.exists()) {
    const existingNotes = snap.data().notes || [];
    const newNote = {
      text: noteText,
      author,
      createdAt: new Date().toISOString()
    };
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      notes: [...existingNotes, newNote],
      updatedAt: serverTimestamp()
    });
  }
}

export async function deleteInquiry(id) {
  await deleteDoc(doc(db, 'inquiries', id));
}

/**
 * Converts an inquiry into an active Studio Client in the CRM
 */
export async function convertInquiryToClient(inquiry) {
  const clientRef = await addDoc(collection(db, 'clients'), {
    name: inquiry.name,
    email: inquiry.email,
    phone: inquiry.phone || '',
    company: inquiry.name ? `${inquiry.name}'s Company` : 'New Client',
    status: 'Onboarding',
    tier: 'Growth',
    totalBilled: 0,
    outstanding: 0,
    projectsCount: 1,
    notes: `Converted from website inquiry (Service: ${inquiry.service}, Budget: ${inquiry.budget})`,
    convertedFromInquiryId: inquiry.id,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });

  // Update inquiry status
  await updateDoc(doc(db, 'inquiries', inquiry.id), {
    status: 'Converted',
    convertedToClientId: clientRef.id,
    updatedAt: serverTimestamp()
  });

  return clientRef.id;
}

/* ==========================================================================
   8. CLIENTS DIRECTORY
   ========================================================================== */
export function subscribeClients(callback) {
  const q = collection(db, 'clients');
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    callback(items);
  });
}

export async function saveClient(clientData) {
  const { id, ...data } = clientData;
  if (id) {
    await setDoc(doc(db, 'clients', id), {
      ...data,
      totalBilled: parseFloat(data.totalBilled) || 0,
      outstanding: parseFloat(data.outstanding) || 0,
      updatedAt: serverTimestamp()
    }, { merge: true });
    return id;
  } else {
    const ref = await addDoc(collection(db, 'clients'), {
      ...data,
      totalBilled: parseFloat(data.totalBilled) || 0,
      outstanding: parseFloat(data.outstanding) || 0,
      status: data.status || 'Active',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return ref.id;
  }
}

export async function deleteClient(id) {
  await deleteDoc(doc(db, 'clients', id));
}

/* ==========================================================================
   9. DELIVERY PROJECTS (ACTIVE CLIENT SPRINTS)
   ========================================================================== */
export function subscribeDeliveryProjects(callback) {
  const q = collection(db, 'delivery_projects');
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    callback(items);
  });
}

export async function saveDeliveryProject(projData) {
  const { id, ...data } = projData;
  const payload = {
    ...data,
    progress: parseInt(data.progress, 10) || 0,
    budget: parseFloat(data.budget) || 0,
    updatedAt: serverTimestamp()
  };

  if (id) {
    await setDoc(doc(db, 'delivery_projects', id), payload, { merge: true });
    return id;
  } else {
    payload.createdAt = serverTimestamp();
    payload.status = payload.status || 'Active';
    const ref = await addDoc(collection(db, 'delivery_projects'), payload);
    return ref.id;
  }
}

export async function deleteDeliveryProject(id) {
  await deleteDoc(doc(db, 'delivery_projects', id));
}

/* ==========================================================================
   10. TASKS & SPRINTS
   ========================================================================== */
export function subscribeTasks(callback) {
  const q = collection(db, 'tasks');
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    callback(items);
  });
}

export async function saveTask(taskData) {
  const { id, ...data } = taskData;
  const payload = {
    ...data,
    status: data.status || 'To Do',
    priority: data.priority || 'Medium',
    updatedAt: serverTimestamp()
  };

  if (id) {
    await setDoc(doc(db, 'tasks', id), payload, { merge: true });
    return id;
  } else {
    payload.createdAt = serverTimestamp();
    const ref = await addDoc(collection(db, 'tasks'), payload);
    return ref.id;
  }
}

export async function updateTaskStatus(taskId, status) {
  await updateDoc(doc(db, 'tasks', taskId), {
    status,
    updatedAt: serverTimestamp()
  });
}

export async function deleteTask(id) {
  await deleteDoc(doc(db, 'tasks', id));
}

/* ==========================================================================
   11. FINANCE: INVOICES & EXPENSES (WITH 18% GST ACCURACY)
   ========================================================================== */
export function subscribeInvoices(callback) {
  const q = collection(db, 'invoices');
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    callback(items);
  });
}

export async function saveInvoice(invData) {
  const { id, ...data } = invData;
  
  // Calculate subtotal from items if present
  let subtotal = parseFloat(data.amount) || 0;
  if (Array.isArray(data.items) && data.items.length > 0) {
    subtotal = data.items.reduce((acc, item) => acc + (parseFloat(item.rate || 0) * (parseInt(item.qty, 10) || 1)), 0);
  }

  // Exact 18% GST calculation
  const taxRate = 18;
  const taxAmount = Math.round(subtotal * 0.18);
  const totalAmount = subtotal + taxAmount;

  const payload = {
    ...data,
    amount: subtotal,
    taxRate,
    taxAmount,
    totalAmount,
    status: data.status || 'Draft',
    updatedAt: serverTimestamp()
  };

  if (id) {
    await setDoc(doc(db, 'invoices', id), payload, { merge: true });
    return id;
  } else {
    payload.createdAt = serverTimestamp();
    payload.invoiceNumber = data.invoiceNumber || `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const ref = await addDoc(collection(db, 'invoices'), payload);
    return ref.id;
  }
}

export async function updateInvoiceStatus(id, status) {
  await updateDoc(doc(db, 'invoices', id), {
    status,
    updatedAt: serverTimestamp()
  });
}

export async function deleteInvoice(id) {
  await deleteDoc(doc(db, 'invoices', id));
}

export function subscribeExpenses(callback) {
  const q = collection(db, 'expenses');
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    callback(items);
  });
}

export async function saveExpense(expData) {
  const { id, ...data } = expData;
  const amount = parseFloat(data.amount) || 0;
  const payload = {
    ...data,
    amount,
    taxAmount: data.taxAmount ? parseFloat(data.taxAmount) : Math.round(amount * 0.18),
    updatedAt: serverTimestamp()
  };

  if (id) {
    await setDoc(doc(db, 'expenses', id), payload, { merge: true });
    return id;
  } else {
    payload.createdAt = serverTimestamp();
    const ref = await addDoc(collection(db, 'expenses'), payload);
    return ref.id;
  }
}

export async function deleteExpense(id) {
  await deleteDoc(doc(db, 'expenses', id));
}

/* ==========================================================================
   12. DOCUMENTS (METADATA IN FIRESTORE, STORAGE INTEGRATED)
   ========================================================================== */
export function subscribeDocuments(callback) {
  const q = collection(db, 'documents');
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    callback(items);
  });
}

export async function saveDocumentRecord(docData) {
  const { id, ...data } = docData;
  const payload = {
    ...data,
    sizeBytes: parseInt(data.sizeBytes, 10) || 0,
    updatedAt: serverTimestamp()
  };

  if (id) {
    await setDoc(doc(db, 'documents', id), payload, { merge: true });
    return id;
  } else {
    payload.createdAt = serverTimestamp();
    const ref = await addDoc(collection(db, 'documents'), payload);
    return ref.id;
  }
}

export async function deleteDocumentRecord(id) {
  await deleteDoc(doc(db, 'documents', id));
}

/* ==========================================================================
   13. NOTES & CALL LOGS
   ========================================================================== */
export function subscribeNotes(callback) {
  const q = collection(db, 'notes');
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    callback(items);
  });
}

export async function saveNote(noteData) {
  const { id, ...data } = noteData;
  if (id) {
    await setDoc(doc(db, 'notes', id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    return id;
  } else {
    const ref = await addDoc(collection(db, 'notes'), {
      ...data,
      createdAt: serverTimestamp()
    });
    return ref.id;
  }
}

export async function deleteNote(id) {
  await deleteDoc(doc(db, 'notes', id));
}

export function subscribeCallRecords(callback) {
  const q = collection(db, 'call_records');
  return onSnapshot(q, (snap) => {
    const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    callback(items);
  });
}

export async function saveCallRecord(callData) {
  const { id, ...data } = callData;
  const payload = {
    ...data,
    durationMinutes: parseInt(data.durationMinutes, 10) || 15,
    updatedAt: serverTimestamp()
  };
  if (id) {
    await setDoc(doc(db, 'call_records', id), payload, { merge: true });
    return id;
  } else {
    payload.createdAt = serverTimestamp();
    const ref = await addDoc(collection(db, 'call_records'), payload);
    return ref.id;
  }
}

export async function deleteCallRecord(id) {
  await deleteDoc(doc(db, 'call_records', id));
}

/* ==========================================================================
   14. SITE SETTINGS & ADMIN ALLOWLIST
   ========================================================================== */
export async function getSiteSettings() {
  const snap = await getDoc(doc(db, 'site_settings', 'general'));
  if (snap.exists()) return snap.data();
  return {
    agencyName: 'LeoVantage Web Studio',
    tagline: 'PLAN. BUILD. LAUNCH.',
    supportEmail: 'info@leovantagewebstudio.com',
    phone: '+91 95849 40595',
    address: 'Durg, Chhattisgarh, India',
    primaryColor: '#C7F36B',
    secondaryColor: '#121A2E'
  };
}

export async function updateSiteSettings(data) {
  await setDoc(doc(db, 'site_settings', 'general'), {
    ...data,
    updatedAt: serverTimestamp()
  }, { merge: true });
}

export async function getWorkSectionConfig(defaults = {}) {
  const snap = await getDoc(doc(db, 'site_settings', 'general'));
  if (snap.exists() && snap.data()?.workSection) {
    return { ...defaults, ...snap.data().workSection };
  }
  return { ...defaults };
}

export async function updateWorkSectionConfig(workSectionData) {
  await setDoc(
    doc(db, 'site_settings', 'general'),
    {
      workSection: workSectionData,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

export function subscribeAdminAllowlist(callback) {
  const q = collection(db, 'admin_allowlist');
  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({ email: d.id, ...d.data() }));
    callback(list);
  });
}

export async function addAdminToAllowlist(email, role = 'Admin', addedBy = 'Super Admin') {
  const cleanEmail = email.trim().toLowerCase();
  await setDoc(doc(db, 'admin_allowlist', cleanEmail), {
    role,
    addedBy,
    addedAt: serverTimestamp()
  });
}

export async function removeAdminFromAllowlist(email) {
  await deleteDoc(doc(db, 'admin_allowlist', email.trim().toLowerCase()));
}

/* ==========================================================================
   15. SHARED ADMIN NOTIFICATIONS (REAL-TIME PC <-> PHONE SYNC)
   Stored under /site_settings/admin_notifications (strictly isAdmin() in firestore.rules)
   so alerts, read status, and test popups stay 100% identical across PC and Phone.
   ========================================================================== */
export function subscribeAdminNotificationState(callback) {
  const ref = doc(db, 'site_settings', 'admin_notifications');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        const data = snap.data() || {};
        callback({
          events: Array.isArray(data.events) ? data.events : [],
          readIds: Array.isArray(data.readIds) ? data.readIds : []
        });
      } else {
        callback({ events: [], readIds: [] });
      }
    },
    (err) => {
      console.warn('[LeoVantage Admin] Notification sync fallback:', err?.message);
      callback({ events: [], readIds: [] });
    }
  );
}

export async function pushSyncedAdminNotification(eventItem) {
  const ref = doc(db, 'site_settings', 'admin_notifications');
  const snap = await getDoc(ref);
  const existing = snap.exists() && Array.isArray(snap.data()?.events) ? snap.data().events : [];
  const cleanEntry = {
    id: String(eventItem.id || `evt-${Date.now()}`),
    kind: eventItem.kind || 'inquiry',
    title: String(eventItem.title || 'Studio Notification'),
    body: String(eventItem.body || ''),
    view: eventItem.view || 'notifications',
    itemId: String(eventItem.itemId || ''),
    actionLabel: eventItem.actionLabel || 'Open',
    isTest: Boolean(eventItem.isTest),
    timestamp: Number(eventItem.timestamp) || Date.now()
  };

  const nextEvents = [cleanEntry, ...existing.filter((e) => e.id !== cleanEntry.id)].slice(0, 50);
  await setDoc(
    ref,
    {
      events: nextEvents,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
  return cleanEntry;
}

export async function markSyncedNotificationsRead(idsToMark = []) {
  if (!Array.isArray(idsToMark) || idsToMark.length === 0) return;
  const ref = doc(db, 'site_settings', 'admin_notifications');
  const snap = await getDoc(ref);
  const existing = snap.exists() && Array.isArray(snap.data()?.readIds) ? snap.data().readIds : [];
  const merged = Array.from(new Set([...existing, ...idsToMark.map(String)])).slice(-300);
  await setDoc(
    ref,
    {
      readIds: merged,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

export async function clearSyncedTestNotifications() {
  const ref = doc(db, 'site_settings', 'admin_notifications');
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const existing = Array.isArray(snap.data()?.events) ? snap.data().events : [];
  const cleaned = existing.filter((e) => !e.isTest && !String(e.id || '').startsWith('test-'));
  await setDoc(
    ref,
    {
      events: cleaned,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

/* ==========================================================================
   16. BACKGROUND WEB PUSH DEVICE SUBSCRIPTIONS (VAPID)
   Stored in /site_settings/admin_push_subscriptions (strictly isAdmin() in rules).
   ========================================================================== */
function hashPushEndpoint(endpoint) {
  const str = String(endpoint || '');
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < str.length; i += 1) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ (ch + i), 0x85ebca6b);
  }
  return `dev_${(h1 >>> 0).toString(16)}_${(h2 >>> 0).toString(16)}`;
}

export function subscribeAdminPushDevices(callback) {
  const ref = doc(db, 'site_settings', 'admin_push_subscriptions');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        callback([]);
        return;
      }
      const subsMap = snap.data()?.subscriptions || {};
      const devices = Object.entries(subsMap)
        .filter(([, item]) => item && item.endpoint)
        .map(([key, item]) => ({
          key,
          endpoint: item.endpoint,
          label: item.label || 'Admin Device',
          platform: item.platform || 'web',
          standalone: Boolean(item.standalone),
          email: item.email || '',
          updatedAtMs: Number(item.updatedAtMs) || 0
        }))
        .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      callback(devices);
    },
    () => callback([])
  );
}

export async function saveAdminPushSubscription(subscription, meta = {}) {
  if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
    throw new Error('Invalid push subscription payload.');
  }
  const ref = doc(db, 'site_settings', 'admin_push_subscriptions');
  const key = hashPushEndpoint(subscription.endpoint);
  const snap = await getDoc(ref);
  const current = snap.exists() && snap.data()?.subscriptions ? { ...snap.data().subscriptions } : {};

  current[key] = {
    endpoint: subscription.endpoint,
    keys: {
      p256dh: subscription.keys.p256dh,
      auth: subscription.keys.auth
    },
    label: String(meta.label || 'Admin Device').slice(0, 80),
    platform: String(meta.platform || 'web').slice(0, 30),
    standalone: Boolean(meta.standalone),
    email: String(meta.email || '').slice(0, 120),
    updatedAtMs: Date.now()
  };

  await setDoc(
    ref,
    {
      subscriptions: current,
      updatedAtMs: Date.now(),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
  return key;
}

export async function removeAdminPushSubscription(endpoint) {
  if (!endpoint) return;
  const ref = doc(db, 'site_settings', 'admin_push_subscriptions');
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const current = snap.data()?.subscriptions ? { ...snap.data().subscriptions } : {};
  const key = hashPushEndpoint(endpoint);
  if (key in current) {
    delete current[key];
    await setDoc(
      ref,
      {
        subscriptions: current,
        updatedAtMs: Date.now(),
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
  }
}
