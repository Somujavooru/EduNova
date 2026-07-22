// EduNova Review & Comment System — Data Layer

import { db } from "../firebase";
import { collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc, query, where, orderBy } from "firebase/firestore";

export interface ReviewCategories {
  quality: number;
  documentation: number;
  ui_ux: number;
  support: number;
  innovation?: number;
  setup?: number;
  delivery?: number;
}

export interface Review {
  id: string;
  projectId: string;
  userId: string;
  userName: string;
  rating: number; // Overall average (1–5)
  categories?: ReviewCategories;
  title: string;
  comment: string;
  pros?: string[];
  cons?: string[];
  media?: string[]; // base64 strings or URLs
  projectVersion?: string;
  verifiedPurchase: boolean;
  helpful: number;
  helpfulBy: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  projectId: string;
  userId: string;
  userName: string;
  text: string;
  likes: number;
  likedBy: string[];
  pinned: boolean;
  parentId: string | null; // null = top-level, string = reply
  createdAt: string;
  isAdminReply?: boolean;
  isSolution?: boolean;
}

export async function hasUserPurchased(userId: string, projectId: string): Promise<boolean> {
  try {
    if (!userId || !projectId) return false;
    const q = query(
      collection(db, "orders"),
      where("userId", "==", userId),
      where("projectId", "==", projectId),
      where("status", "==", "approved")
    );
    const querySnapshot = await getDocs(q);
    return !querySnapshot.empty;
  } catch (err) {
    console.error("Firebase Error checking purchase:", err);
    return false;
  }
}

// ═══════════════════════════════════
// REVIEWS
// ═══════════════════════════════════

export async function getReviewsByProject(projectId: string): Promise<Review[]> {
  try {
    if (!projectId) return [];
    const q = query(collection(db, "reviews"), where("projectId", "==", projectId));
    const querySnapshot = await getDocs(q);
    const reviews: Review[] = [];
    querySnapshot.forEach((doc) => {
      reviews.push(doc.data() as Review);
    });
    return reviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    console.error("Firebase Error fetching reviews:", err);
    return [];
  }
}

export async function getAllReviews(): Promise<Review[]> {
  try {
    const querySnapshot = await getDocs(collection(db, "reviews"));
    const reviews: Review[] = [];
    querySnapshot.forEach((doc) => {
      reviews.push(doc.data() as Review);
    });
    return reviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err) {
    console.error("Firebase Error fetching all reviews:", err);
    return [];
  }
}

export async function getUserReviewForProject(userId: string, projectId: string): Promise<Review | undefined> {
  try {
    if (!userId || !projectId) return undefined;
    const q = query(collection(db, "reviews"), where("projectId", "==", projectId), where("userId", "==", userId));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      return querySnapshot.docs[0].data() as Review;
    }
    return undefined;
  } catch (err) {
    console.error("Firebase Error fetching user review:", err);
    return undefined;
  }
}

export async function getAverageRating(projectId: string): Promise<{ average: number; count: number }> {
  try {
    if (!projectId) return { average: 0, count: 0 };
    const q = query(collection(db, "reviews"), where("projectId", "==", projectId));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) return { average: 0, count: 0 };
    let total = 0;
    querySnapshot.forEach((doc) => {
      total += (doc.data() as Review).rating;
    });
    return { average: Math.round((total / querySnapshot.size) * 10) / 10, count: querySnapshot.size };
  } catch (err) {
    console.error("Firebase Error fetching average rating:", err);
    return { average: 0, count: 0 };
  }
}

export async function submitReview(data: {
  projectId: string;
  userId: string;
  userName: string;
  rating: number;
  categories?: ReviewCategories;
  title: string;
  comment: string;
  pros?: string[];
  cons?: string[];
  media?: string[];
  projectVersion?: string;
}): Promise<Review | null> {
  try {
    // Prevent duplicates
    const existing = await getUserReviewForProject(data.userId, data.projectId);
    if (existing) return null;

    const id = `REV-${Date.now().toString(36).toUpperCase()}`;
    const verifiedPurchase = await hasUserPurchased(data.userId, data.projectId);

    const newReview: Review = {
      id,
      projectId: data.projectId,
      userId: data.userId,
      userName: data.userName,
      rating: Math.max(1, Math.min(5, data.rating)),
      categories: data.categories,
      title: data.title,
      comment: data.comment,
      pros: data.pros || [],
      cons: data.cons || [],
      media: data.media || [],
      projectVersion: data.projectVersion || "1.0.0",
      verifiedPurchase,
      helpful: 0,
      helpfulBy: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await setDoc(doc(db, "reviews", id), newReview);
    return newReview;
  } catch (err) {
    console.error("Firebase Error submitting review:", err);
    return null;
  }
}

export async function editReview(reviewId: string, userId: string, updates: { rating?: number; title?: string; comment?: string; categories?: ReviewCategories; pros?: string[]; cons?: string[]; media?: string[] }): Promise<Review | null> {
  try {
    const docRef = doc(db, "reviews", reviewId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists() || docSnap.data().userId !== userId) return null;

    const review = docSnap.data() as Review;
    
    if (updates.rating !== undefined) review.rating = Math.max(1, Math.min(5, updates.rating));
    if (updates.title !== undefined) review.title = updates.title;
    if (updates.comment !== undefined) review.comment = updates.comment;
    if ('categories' in updates) review.categories = (updates as any).categories;
    if ('pros' in updates) review.pros = (updates as any).pros;
    if ('cons' in updates) review.cons = (updates as any).cons;
    if ('media' in updates) review.media = (updates as any).media;
    review.updatedAt = new Date().toISOString();

    await updateDoc(docRef, { ...review });
    return review;
  } catch (err) {
    console.error("Firebase Error editing review:", err);
    return null;
  }
}

export async function deleteReview(reviewId: string, userId: string): Promise<boolean> {
  try {
    const docRef = doc(db, "reviews", reviewId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists() || docSnap.data().userId !== userId) return false;

    await deleteDoc(docRef);
    return true;
  } catch (err) {
    console.error("Firebase Error deleting review:", err);
    return false;
  }
}

export async function toggleHelpful(reviewId: string, userId: string): Promise<Review | null> {
  try {
    const docRef = doc(db, "reviews", reviewId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;

    const review = docSnap.data() as Review;
    const already = review.helpfulBy.includes(userId);
    if (already) {
      review.helpfulBy = review.helpfulBy.filter(id => id !== userId);
      review.helpful = Math.max(0, review.helpful - 1);
    } else {
      review.helpfulBy.push(userId);
      review.helpful += 1;
    }

    await updateDoc(docRef, { helpfulBy: review.helpfulBy, helpful: review.helpful });
    return review;
  } catch (err) {
    console.error("Firebase Error toggling helpful:", err);
    return null;
  }
}

// ═══════════════════════════════════
// COMMENTS
// ═══════════════════════════════════

export async function getCommentsByProject(projectId: string): Promise<Comment[]> {
  try {
    if (!projectId) return [];
    const q = query(collection(db, "comments"), where("projectId", "==", projectId));
    const querySnapshot = await getDocs(q);
    const comments: Comment[] = [];
    querySnapshot.forEach((doc) => {
      comments.push(doc.data() as Comment);
    });
    return comments.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  } catch (err) {
    console.error("Firebase Error fetching comments:", err);
    return [];
  }
}

export async function submitComment(data: {
  projectId: string;
  userId: string;
  userName: string;
  text: string;
  parentId?: string | null;
  isAdminReply?: boolean;
}): Promise<Comment | null> {
  try {
    const id = `CMT-${Date.now().toString(36).toUpperCase()}`;
    const newComment: Comment = {
      id,
      projectId: data.projectId,
      userId: data.userId,
      userName: data.userName,
      text: data.text,
      likes: 0,
      likedBy: [],
      pinned: false,
      parentId: data.parentId || null,
      createdAt: new Date().toISOString(),
      isAdminReply: data.isAdminReply || false,
      isSolution: false,
    };
    await setDoc(doc(db, "comments", id), newComment);
    return newComment;
  } catch (err) {
    console.error("Firebase Error submitting comment:", err);
    return null;
  }
}

export async function deleteComment(commentId: string): Promise<boolean> {
  try {
    if (!commentId) return false;
    // Also delete replies
    const q = query(collection(db, "comments"), where("parentId", "==", commentId));
    const querySnapshot = await getDocs(q);
    const batchPromises = querySnapshot.docs.map(d => deleteDoc(doc(db, "comments", d.id)));
    batchPromises.push(deleteDoc(doc(db, "comments", commentId)));
    await Promise.all(batchPromises);
    return true;
  } catch (err) {
    console.error("Firebase Error deleting comment:", err);
    return false;
  }
}

export async function toggleLikeComment(commentId: string, userId: string): Promise<Comment | null> {
  try {
    const docRef = doc(db, "comments", commentId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;

    const comment = docSnap.data() as Comment;
    const already = comment.likedBy.includes(userId);
    if (already) {
      comment.likedBy = comment.likedBy.filter(id => id !== userId);
      comment.likes = Math.max(0, comment.likes - 1);
    } else {
      comment.likedBy.push(userId);
      comment.likes += 1;
    }

    await updateDoc(docRef, { likedBy: comment.likedBy, likes: comment.likes });
    return comment;
  } catch (err) {
    console.error("Firebase Error toggling like:", err);
    return null;
  }
}

export async function pinComment(commentId: string): Promise<Comment | null> {
  try {
    const docRef = doc(db, "comments", commentId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;

    const comment = docSnap.data() as Comment;
    comment.pinned = !comment.pinned;
    await updateDoc(docRef, { pinned: comment.pinned });
    return comment;
  } catch (err) {
    console.error("Firebase Error pinning comment:", err);
    return null;
  }
}

export async function toggleSolution(commentId: string): Promise<Comment | null> {
  try {
    const docRef = doc(db, "comments", commentId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;

    const comment = docSnap.data() as Comment;
    comment.isSolution = !comment.isSolution;
    await updateDoc(docRef, { isSolution: comment.isSolution });
    return comment;
  } catch (err) {
    console.error("Firebase Error toggling solution:", err);
    return null;
  }
}
