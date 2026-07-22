import { db } from "../firebase";
import { collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteField, query, where } from "firebase/firestore";

// Recursively strip undefined values from an object before sending to Firestore.
// Firestore rejects `undefined` field values in updateDoc/setDoc calls.
function stripUndefined<T extends Record<string, any>>(obj: T): T {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined) continue;
    if (value !== null && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date)) {
      result[key] = stripUndefined(value);
    } else {
      result[key] = value;
    }
  }
  return result as T;
}

export type CustomRequestStatus = "pending" | "reviewing" | "offer_sent" | "counter_offered" | "negotiating" | "awaiting_final_approval" | "accepted" | "planning" | "building" | "development" | "testing" | "final_review" | "completed" | "delivered" | "in_progress" | "rejected";

export interface TrackingEntry {
  stage: string;
  label: string;
  completedAt?: string;
  notes?: string;
  progressPercent: number;
}

export interface NegotiationOffer {
  id: string;
  price: number;
  message: string;
  sentBy: "admin" | "user";
  createdAt: string;
}

export interface MilestonePayment {
  amount: number;
  utrNumber?: string;
  screenshot?: string;
  status: "pending" | "submitted" | "verified" | "rejected";
  submittedAt?: string;
  verifiedAt?: string;
}

export interface CustomRequest {
  id: string;
  userId?: string;
  userName: string;
  userEmail: string;
  projectTitle: string;
  description: string;
  requiredTech?: string; // Optional
  budget: number;
  deadline: string;
  additionalNotes?: string;
  uploadedFiles?: string[]; // Optional mock files
  status: CustomRequestStatus;
  negotiationHistory: NegotiationOffer[];
  trackingHistory: TrackingEntry[];
  advancePayment?: MilestonePayment;
  finalPayment?: MilestonePayment;
  driveUrl?: string;
  demoVideoUrl?: string;
  feedback?: {
    rating: number; // 1 to 5
    comment: string;
    createdAt: string;
  };
  createdAt: string;
  updatedAt: string;
}

const COLLECTION_NAME = "custom_requests";

export const getAllCustomRequests = async (): Promise<CustomRequest[]> => {
  try {
    const q = query(collection(db, COLLECTION_NAME));
    const querySnapshot = await getDocs(q);
    const requests: CustomRequest[] = [];
    querySnapshot.forEach((doc) => {
      requests.push(doc.data() as CustomRequest);
    });
    return requests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    console.error("Firebase Error fetching custom requests:", err);
    return [];
  }
};

export const getUserCustomRequests = async (email: string): Promise<CustomRequest[]> => {
  try {
    if (!email) {
      console.warn("[CustomRequests] getUserCustomRequests called with empty email, returning []");
      return [];
    }
    console.log(`[CustomRequests] Fetching requests for email: "${email}" from collection: "${COLLECTION_NAME}"`);
    const q = query(collection(db, COLLECTION_NAME), where("userEmail", "==", email));
    const querySnapshot = await getDocs(q);
    const requests: CustomRequest[] = [];
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data() as CustomRequest;
      console.log(`[CustomRequests] Found request: id=${data.id}, email=${data.userEmail}, title=${data.projectTitle}`);
      requests.push(data);
    });
    console.log(`[CustomRequests] Total requests found for "${email}": ${requests.length}`);
    
    // DEBUG FALLBACK: If filtered query returns 0, check if any docs exist at all
    if (requests.length === 0) {
      console.warn(`[CustomRequests] No requests found for "${email}". Checking if collection has any docs...`);
      try {
        const allSnap = await getDocs(collection(db, COLLECTION_NAME));
        console.warn(`[CustomRequests] Total docs in "${COLLECTION_NAME}": ${allSnap.size}`);
        allSnap.forEach((d) => {
          const dd = d.data();
          console.warn(`[CustomRequests]   → doc id=${d.id}, userEmail="${dd.userEmail}", title="${dd.projectTitle}"`);
        });
      } catch (debugErr) {
        console.warn("[CustomRequests] Debug fallback query also failed:", debugErr);
      }
    }
    
    return requests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err: any) {
    console.error("Firebase Error fetching user custom requests:", err);
    // If the error is about a missing index, log it prominently
    if (err?.message?.includes('index')) {
      console.error("[CustomRequests] ⚠️ MISSING FIRESTORE INDEX! Create a composite index for collection '" + COLLECTION_NAME + "' on field 'userEmail'. Error:", err.message);
    }
    return [];
  }
};

export const getCustomRequestById = async (id: string): Promise<CustomRequest | null> => {
  try {
    if (!id) return null;
    const docSnap = await getDoc(doc(db, COLLECTION_NAME, id));
    if (docSnap.exists()) {
      return docSnap.data() as CustomRequest;
    }
    return null;
  } catch (err) {
    console.error("Firebase Error fetching custom request by id:", err);
    return null;
  }
};

export const submitCustomRequest = async (requestData: Omit<CustomRequest, "id" | "status" | "negotiationHistory" | "trackingHistory" | "createdAt" | "updatedAt">): Promise<CustomRequest | null> => {
  try {
    const id = `REQ-${Date.now().toString(36).toUpperCase()}`;
    const newReq: CustomRequest = {
      ...requestData,
      id,
      status: "pending",
      negotiationHistory: [],
      trackingHistory: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    console.log(`[CustomRequests] Submitting request to collection "${COLLECTION_NAME}":`, {
      id: newReq.id,
      userId: newReq.userId,
      userEmail: newReq.userEmail,
      userName: newReq.userName,
      projectTitle: newReq.projectTitle,
      budget: newReq.budget,
    });
    await setDoc(doc(db, COLLECTION_NAME, id), stripUndefined(newReq));
    console.log(`[CustomRequests] ✅ Request "${id}" saved successfully.`);
    return newReq;
  } catch (err) {
    console.error("Firebase Error submitting custom request:", err);
    return null;
  }
};

export const updateCustomRequestStatus = async (id: string, newStatus: CustomRequestStatus): Promise<CustomRequest | null> => {
  try {
    if (!id) return null;
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;

    const data = docSnap.data() as CustomRequest;
    data.status = newStatus;
    data.updatedAt = new Date().toISOString();

    await updateDoc(docRef, stripUndefined({ ...data }));
    return data;
  } catch (err) {
    console.error("Firebase Error updating custom request status:", err);
    return null;
  }
};

export const addNegotiationOffer = async (id: string, offer: Omit<NegotiationOffer, "id" | "createdAt">, newStatus: CustomRequestStatus): Promise<CustomRequest | null> => {
  try {
    if (!id) return null;
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;

    const data = docSnap.data() as CustomRequest;
    
    const newOffer: NegotiationOffer = {
      ...offer,
      id: `OFFER-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString()
    };
    
    data.negotiationHistory = [...(data.negotiationHistory || []), newOffer];
    data.status = newStatus;
    data.updatedAt = new Date().toISOString();

    await updateDoc(docRef, stripUndefined({ ...data }));
    return data;
  } catch (err) {
    console.error("Firebase Error adding negotiation offer:", err);
    return null;
  }
};

export const updateProjectTracking = async (
  id: string,
  stage: string,
  label: string,
  progressPercent: number,
  notes?: string
): Promise<CustomRequest | null> => {
  try {
    if (!id) return null;
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;

    const data = docSnap.data() as CustomRequest;

    const entry: TrackingEntry = {
      stage,
      label,
      completedAt: new Date().toISOString(),
      progressPercent,
      ...(notes ? { notes } : {}),
    };

    const tracking = [...(data.trackingHistory || [])];
    const existingIdx = tracking.findIndex(t => t.stage === stage);
    if (existingIdx !== -1) {
      tracking[existingIdx] = entry;
    } else {
      tracking.push(entry);
    }

    data.status = stage as CustomRequestStatus;
    data.trackingHistory = tracking;
    data.updatedAt = new Date().toISOString();

    await updateDoc(docRef, stripUndefined({ ...data }));
    return data;
  } catch (err) {
    console.error("Firebase Error updating project tracking:", err);
    return null;
  }
};

export const updateCustomRequestFields = async (
  id: string, 
  supabaseUpdates: Partial<any>, 
  mockUpdates: Partial<CustomRequest>
): Promise<CustomRequest | null> => {
  try {
    if (!id) return null;
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;

    const data = docSnap.data() as CustomRequest;
    
    const updatedData = {
      ...data,
      ...mockUpdates,
      updatedAt: new Date().toISOString(),
    };

    await updateDoc(docRef, stripUndefined({ ...updatedData }));
    return updatedData;
  } catch (err) {
    console.error("Firebase Error updating custom request fields:", err);
    return null;
  }
};
