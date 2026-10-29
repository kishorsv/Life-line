import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocFromServer,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  SectorData,
  Facility,
  Incident,
  CitizenReport,
  UserProfile,
  AutoDispatchAuditEntry,
} from '../types';
import {
  INITIAL_SECTORS,
  INITIAL_FACILITIES,
  INITIAL_INCIDENTS,
  INITIAL_CITIZEN_REPORTS,
} from '../data/seedData';
import { INITIAL_AUDIT_TRAIL } from '../utils/autoDispatchEngine';

// Initialize Firebase App
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// CRITICAL: Initialize Firestore using the exact assigned firestoreDatabaseId
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Standard Error Handling conforming to Firebase Skill guidelines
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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData?.map((p) => ({
          providerId: p.providerId,
          email: p.email,
        })) || [],
    },
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Connection test on boot
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error: any) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase client is offline or network connecting...');
    }
    return false;
  }
}

// Authentication Helpers
export async function signInWithGoogle(): Promise<FirebaseUser | null> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (err) {
    console.error('Google Sign-In failed:', err);
    throw err;
  }
}

export async function logOut(): Promise<void> {
  await signOut(auth);
}

// -------------------------------------------------------------
// FIRESTORE PERSISTENT CRUD OPERATIONS
// -------------------------------------------------------------

// 1. SECTORS
export async function fetchSectors(): Promise<SectorData[]> {
  try {
    const snapshot = await getDocs(collection(db, 'sectors'));
    if (snapshot.empty) {
      await seedSectors();
      return INITIAL_SECTORS;
    }
    return snapshot.docs.map((d) => {
      const data = d.data();
      const polygon: [number, number][] = Array.isArray(data.polygon)
        ? data.polygon.map((p: any) => (Array.isArray(p) ? [p[0], p[1]] : [p.lat, p.lng]))
        : [];
      return {
        ...data,
        polygon,
      } as SectorData;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'sectors');
  }
}

export async function seedSectors(): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const sec of INITIAL_SECTORS) {
      const ref = doc(db, 'sectors', sec.id);
      batch.set(ref, {
        ...sec,
        polygon: sec.polygon.map(([lat, lng]) => ({ lat, lng })),
      });
    }
    await batch.commit();
  } catch (err) {
    console.warn('Seeding sectors encountered:', err);
  }
}

// 2. FACILITIES
export async function fetchFacilities(): Promise<Facility[]> {
  try {
    const snapshot = await getDocs(collection(db, 'facilities'));
    if (snapshot.empty) {
      await seedFacilities();
      return INITIAL_FACILITIES;
    }
    return snapshot.docs.map((d) => d.data() as Facility);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'facilities');
  }
}

export async function seedFacilities(): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const fac of INITIAL_FACILITIES) {
      const ref = doc(db, 'facilities', fac.id);
      batch.set(ref, fac);
    }
    await batch.commit();
  } catch (err) {
    console.warn('Seeding facilities encountered:', err);
  }
}

export async function updateFacilityInDb(
  id: string,
  updates: Partial<Facility>
): Promise<void> {
  const path = `facilities/${id}`;
  try {
    const ref = doc(db, 'facilities', id);
    await updateDoc(ref, {
      ...updates,
      lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ago',
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// 3. INCIDENTS (CAD)
export async function fetchIncidents(): Promise<Incident[]> {
  try {
    const snapshot = await getDocs(collection(db, 'incidents'));
    if (snapshot.empty) {
      await seedIncidents();
      return INITIAL_INCIDENTS;
    }
    const items = snapshot.docs.map((d) => d.data() as Incident);
    // Sort newest first
    return items.reverse();
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'incidents');
  }
}

export async function seedIncidents(): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const inc of INITIAL_INCIDENTS) {
      const ref = doc(db, 'incidents', inc.id);
      batch.set(ref, inc);
    }
    await batch.commit();
  } catch (err) {
    console.warn('Seeding incidents encountered:', err);
  }
}

export async function saveIncidentToDb(incident: Incident): Promise<Incident> {
  const path = `incidents/${incident.id}`;
  try {
    const ref = doc(db, 'incidents', incident.id);
    await setDoc(ref, incident);
    return incident;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateIncidentInDb(
  id: string,
  updates: Partial<Incident>
): Promise<void> {
  const path = `incidents/${id}`;
  try {
    const ref = doc(db, 'incidents', id);
    await updateDoc(ref, updates as any);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteIncidentFromDb(id: string): Promise<void> {
  const path = `incidents/${id}`;
  try {
    const ref = doc(db, 'incidents', id);
    await deleteDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// 4. CITIZEN REPORTS
export async function fetchCitizenReports(): Promise<CitizenReport[]> {
  try {
    const snapshot = await getDocs(collection(db, 'citizenReports'));
    if (snapshot.empty) {
      await seedCitizenReports();
      return INITIAL_CITIZEN_REPORTS;
    }
    const items = snapshot.docs.map((d) => d.data() as CitizenReport);
    return items.reverse();
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'citizenReports');
  }
}

export async function seedCitizenReports(): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const rep of INITIAL_CITIZEN_REPORTS) {
      const ref = doc(db, 'citizenReports', rep.id);
      batch.set(ref, rep);
    }
    await batch.commit();
  } catch (err) {
    console.warn('Seeding citizen reports encountered:', err);
  }
}

export async function saveCitizenReportToDb(report: CitizenReport): Promise<CitizenReport> {
  const path = `citizenReports/${report.id}`;
  try {
    const ref = doc(db, 'citizenReports', report.id);
    await setDoc(ref, report);
    return report;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

// 5. AUDIT TRAIL
export async function fetchAuditEntries(): Promise<AutoDispatchAuditEntry[]> {
  try {
    const snapshot = await getDocs(collection(db, 'auditEntries'));
    if (snapshot.empty) {
      await seedAuditEntries();
      return INITIAL_AUDIT_TRAIL;
    }
    return snapshot.docs.map((d) => d.data() as AutoDispatchAuditEntry);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'auditEntries');
  }
}

export async function seedAuditEntries(): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const audit of INITIAL_AUDIT_TRAIL) {
      const ref = doc(db, 'auditEntries', audit.id);
      batch.set(ref, audit);
    }
    await batch.commit();
  } catch (err) {
    console.warn('Seeding audit entries encountered:', err);
  }
}

export async function saveAuditEntryToDb(entry: AutoDispatchAuditEntry): Promise<void> {
  const path = `auditEntries/${entry.id}`;
  try {
    const ref = doc(db, 'auditEntries', entry.id);
    await setDoc(ref, entry);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

// 6. USER PROFILES
export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    return null;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}`);
  }
}

export async function saveUserProfileToDb(profile: UserProfile): Promise<void> {
  const path = `users/${profile.id}`;
  try {
    const ref = doc(db, 'users', profile.id);
    await setDoc(ref, profile, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}
