import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  where,
  limit
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App singleton
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

/* Pass firestoreDatabaseId if configured */
const firestoreDbId = (firebaseConfig as any).firestoreDatabaseId;
export const db = firestoreDbId ? getFirestore(app, firestoreDbId) : getFirestore(app);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map((provider) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Validate connection to Firestore on boot
 */
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log('[Firebase] Firestore connected successfully to database:', firestoreDbId || '(default)');
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.info('[Firebase] Database initialized; running in responsive cached mode.');
    } else {
      console.info('[Firebase] Test connection probe completed:', error instanceof Error ? error.message : error);
    }
    return false;
  }
}

// Auto-run connection check on module import
testFirestoreConnection();

const clampStr = (val: string | undefined, max: number): string =>
  typeof val === 'string' ? val.trim().slice(0, max) : '';

/**
 * Persist Rate Inquiry to Firestore
 */
export async function saveInquiryToFirestore(inquiry: {
  id: string;
  clientName?: string;
  phone?: string;
  brand: string;
  quantity: number;
  location: string;
  notes?: string;
  status: 'new' | 'contacted' | 'closed';
  createdAt: string;
}) {
  const safeId = clampStr(inquiry.id, 128).replace(/[^a-zA-Z0-9_-]/g, '-');
  const path = `inquiries/${safeId}`;
  const payload = {
    id: safeId,
    ...(inquiry.clientName ? { clientName: clampStr(inquiry.clientName, 120) } : {}),
    ...(inquiry.phone ? { phone: clampStr(inquiry.phone, 20) } : {}),
    brand: clampStr(inquiry.brand, 100) || 'Go Gas',
    quantity: Math.min(1000, Math.max(1, Number(inquiry.quantity) || 1)),
    location: clampStr(inquiry.location, 120) || 'Nelamangala',
    ...(inquiry.notes ? { notes: clampStr(inquiry.notes, 500) } : {}),
    status: inquiry.status,
    createdAt: clampStr(inquiry.createdAt, 64) || new Date().toISOString()
  };
  try {
    await setDoc(doc(db, 'inquiries', safeId), payload);
    console.log('[Firebase] Inquiry saved to Firestore:', safeId);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Persist Cylinder Order to Firestore
 */
export async function saveOrderToFirestore(order: {
  id: string;
  orderNumber: string;
  customerId?: string;
  businessName?: string;
  contactPerson?: string;
  phone?: string;
  brand: string;
  cylinderType?: string;
  quantity: number;
  deliveryArea: string;
  pincode?: string;
  status: 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';
  totalAmount?: number;
  paymentStatus?: 'paid' | 'pending' | 'cod' | 'credit';
  emptyCylindersReturned?: number;
  notes?: string;
  createdAt: string;
}) {
  const safeId = clampStr(order.id, 128).replace(/[^a-zA-Z0-9_-]/g, '-');
  const path = `orders/${safeId}`;
  const payload = {
    id: safeId,
    orderNumber: clampStr(order.orderNumber, 64) || safeId,
    ...(order.customerId ? { customerId: clampStr(order.customerId, 128) } : {}),
    ...(order.businessName ? { businessName: clampStr(order.businessName, 150) } : {}),
    ...(order.contactPerson ? { contactPerson: clampStr(order.contactPerson, 120) } : {}),
    ...(order.phone ? { phone: clampStr(order.phone, 20) } : {}),
    brand: clampStr(order.brand, 100) || 'Go Gas',
    ...(order.cylinderType ? { cylinderType: clampStr(order.cylinderType, 100) } : {}),
    quantity: Math.min(500, Math.max(1, Number(order.quantity) || 1)),
    deliveryArea: clampStr(order.deliveryArea, 150) || 'Nelamangala',
    ...(order.pincode ? { pincode: clampStr(order.pincode, 10) } : {}),
    status: order.status,
    ...(order.totalAmount !== undefined ? { totalAmount: Math.min(10000000, Math.max(0, Number(order.totalAmount) || 0)) } : {}),
    ...(order.paymentStatus ? { paymentStatus: order.paymentStatus } : {}),
    ...(order.emptyCylindersReturned !== undefined
      ? { emptyCylindersReturned: Math.min(500, Math.max(0, Number(order.emptyCylindersReturned) || 0)) }
      : {}),
    ...(order.notes ? { notes: clampStr(order.notes, 500) } : {}),
    createdAt: clampStr(order.createdAt, 64) || new Date().toISOString()
  };
  try {
    await setDoc(doc(db, 'orders', safeId), payload);
    console.log('[Firebase] Order saved to Firestore:', safeId);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Persist Distributor Applicant to Firestore
 */
export async function saveApplicantToFirestore(applicant: {
  id: string;
  name: string;
  phone: string;
  area: string;
  workType: 'full_time' | 'part_time' | 'agency_franchise';
  vehicleType?: string;
  status: 'pending' | 'reviewed' | 'approved';
  appliedAt: string;
}) {
  const safeId = clampStr(applicant.id, 128).replace(/[^a-zA-Z0-9_-]/g, '-');
  const path = `applicants/${safeId}`;
  const payload = {
    id: safeId,
    name: clampStr(applicant.name, 120),
    phone: clampStr(applicant.phone, 20),
    area: clampStr(applicant.area, 120),
    workType: applicant.workType,
    ...(applicant.vehicleType ? { vehicleType: clampStr(applicant.vehicleType, 80) } : {}),
    status: applicant.status,
    appliedAt: clampStr(applicant.appliedAt, 64) || new Date().toISOString()
  };
  try {
    await setDoc(doc(db, 'applicants', safeId), payload);
    console.log('[Firebase] Applicant saved to Firestore:', safeId);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Persist or Update User Profile in Firestore
 */
export async function saveUserProfileToFirestore(profile: {
  uid: string;
  displayName?: string;
  email: string;
  photoURL?: string;
  businessName?: string;
  phone?: string;
  area?: string;
  role?: 'customer' | 'distributor' | 'admin';
  createdAt: string;
}) {
  const safeUid = clampStr(profile.uid, 128).replace(/[^a-zA-Z0-9_-]/g, '-');
  const path = `users/${safeUid}`;
  const payload = {
    uid: safeUid,
    ...(profile.displayName ? { displayName: clampStr(profile.displayName, 150) } : {}),
    email: clampStr(profile.email, 150),
    ...(profile.photoURL ? { photoURL: clampStr(profile.photoURL, 500) } : {}),
    ...(profile.businessName ? { businessName: clampStr(profile.businessName, 150) } : {}),
    ...(profile.phone ? { phone: clampStr(profile.phone, 20) } : {}),
    ...(profile.area ? { area: clampStr(profile.area, 150) } : {}),
    ...(profile.role ? { role: profile.role } : {}),
    createdAt: clampStr(profile.createdAt, 64) || new Date().toISOString()
  };
  try {
    await setDoc(doc(db, 'users', safeUid), payload, { merge: true });
    console.log('[Firebase] User profile synced to Firestore:', safeUid);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Get User Profile from Firestore
 */
export async function getUserProfileFromFirestore(uid: string) {
  const path = `users/${uid}`;
  try {
    const snap = await getDocFromServer(doc(db, 'users', uid));
    return snap.exists() ? snap.data() : null;
  } catch (error) {
    console.warn('[Firebase] Could not fetch user profile:', error);
    return null;
  }
}

/**
 * Fetch all Orders from Firestore
 */
export async function fetchOrdersFromFirestore(): Promise<any[]> {
  const path = 'orders';
  try {
    const snap = await getDocs(collection(db, 'orders'));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    console.warn('[Firebase] Could not fetch orders:', error);
    return [];
  }
}

/**
 * Real-time subscription to Cylinder Orders from Firestore
 */
export function subscribeToCylinderBookings(
  onUpdate: (orders: any[]) => void,
  onError?: (err: any) => void
): () => void {
  try {
    const colRef = collection(db, 'orders');
    return onSnapshot(
      colRef,
      (snap) => {
        const list: any[] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        // Sort descending by createdAt or orderNumber
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        onUpdate(list);
      },
      (error) => {
        console.warn('[Firebase] Orders subscription warning:', error);
        if (onError) onError(error);
      }
    );
  } catch (err) {
    console.warn('[Firebase] Subscription exception:', err);
    if (onError) onError(err);
    return () => {};
  }
}

/**
 * Real-time subscription to a single Cylinder Order by Document ID (`SE-ORD-...`) or Order Number (`SE-2026-...`)
 */
export function subscribeToOrderById(
  orderIdentifier: string,
  onUpdate: (order: any | null) => void,
  onError?: (error: Error) => void
): () => void {
  const trimmed = orderIdentifier.trim().replace(/^#/, '');
  if (!trimmed) {
    onUpdate(null);
    return () => {};
  }

  // Normalize SE- prefix to uppercase so minor casing differences still match
  const normalized = /^se-/i.test(trimmed) ? trimmed.toUpperCase() : trimmed;
  const isValidDocId = /^[a-zA-Z0-9_-]{1,128}$/.test(normalized);

  let docOrder: any | null = null;
  let queryOrder: any | null = null;
  let docSettled = !isValidDocId;
  let querySettled = false;
  let isActive = true;

  const emit = () => {
    if (!isActive) return;
    const matched = docOrder || queryOrder;
    if (matched) {
      onUpdate(matched);
    } else if (docSettled && querySettled) {
      onUpdate(null);
    }
  };

  const reportError = (err: unknown, path: string) => {
    if (!isActive) return;
    try {
      handleFirestoreError(err, OperationType.GET, path);
    } catch (wrappedErr: any) {
      if (onError) {
        onError(wrappedErr instanceof Error ? wrappedErr : new Error(String(wrappedErr)));
      }
    }
  };

  // 1. Direct document ID listener (e.g., SE-ORD-...)
  let unsubDoc = () => {};
  if (isValidDocId) {
    unsubDoc = onSnapshot(
      doc(db, 'orders', normalized),
      (snap) => {
        docSettled = true;
        docOrder = snap.exists() ? { id: snap.id, ...snap.data() } : null;
        emit();
      },
      (error) => {
        docSettled = true;
        reportError(error, `orders/${normalized}`);
      }
    );
  }

  // 2. Order Number query listener (e.g., SE-2026-1234)
  const orderQuery = query(
    collection(db, 'orders'),
    where('orderNumber', '==', normalized),
    limit(1)
  );
  const unsubQuery = onSnapshot(
    orderQuery,
    (snap) => {
      querySettled = true;
      if (!snap.empty) {
        const matchedDoc = snap.docs[0];
        queryOrder = { id: matchedDoc.id, ...matchedDoc.data() };
      } else {
        queryOrder = null;
      }
      emit();
    },
    (error) => {
      querySettled = true;
      reportError(error, `orders?orderNumber=${normalized}`);
    }
  );

  return () => {
    isActive = false;
    unsubDoc();
    unsubQuery();
  };
}

/**
 * Update cylinder booking status in Firestore
 */
export async function updateCylinderBookingStatus(
  orderId: string,
  newStatus: 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled'
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: newStatus,
      updatedAt: new Date().toISOString()
    });
    console.log('[Firebase] Order status updated in Firestore:', orderId, newStatus);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/**
 * Cancel cylinder booking in Firestore
 */
export async function cancelCylinderBooking(orderId: string): Promise<void> {
  return updateCylinderBookingStatus(orderId, 'cancelled');
}

/**
 * Delete cylinder booking from Firestore (for admin clean up)
 */
export async function deleteCylinderBooking(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
    console.log('[Firebase] Order deleted from Firestore:', orderId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Fetch all Inquiries from Firestore
 */
export async function fetchInquiriesFromFirestore(): Promise<any[]> {
  const path = 'inquiries';
  try {
    const snap = await getDocs(collection(db, 'inquiries'));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    console.warn('[Firebase] Could not fetch inquiries:', error);
    return [];
  }
}

/**
 * Real-time subscription to Rate Inquiries from Firestore
 */
export function subscribeToInquiries(
  onUpdate: (inquiries: any[]) => void,
  onError?: (err: any) => void
): () => void {
  try {
    const colRef = collection(db, 'inquiries');
    return onSnapshot(
      colRef,
      (snap) => {
        const list: any[] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        onUpdate(list);
      },
      (error) => {
        console.warn('[Firebase] Inquiries subscription warning:', error);
        if (onError) onError(error);
      }
    );
  } catch (err) {
    console.warn('[Firebase] Inquiries subscription exception:', err);
    if (onError) onError(err);
    return () => {};
  }
}
