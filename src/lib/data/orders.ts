import { db } from "@/lib/firebase";
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, query, where } from "firebase/firestore";

export type OrderStatus = "pending" | "approved" | "rejected";
export type DeliveryStatus = "pending" | "delivered" | "failed";
export type OrderType = "marketplace" | "advance_payment" | "final_payment";

export interface Order {
  id: string;
  invoiceId: string;
  userId: string;
  userEmail: string;
  userName: string;
  orderType?: OrderType;
  customRequestId?: string;
  projectId: string;
  projectTitle: string;
  projectCategory: string;
  sellerName: string;
  amount: number;
  utrNumber: string;
  paymentMethod: string;
  paymentScreenshot: string; // base64 data URL
  status: OrderStatus;
  deliveryStatus: DeliveryStatus;
  createdAt: string;
  updatedAt: string;
  deliveredAt: string | null;
  deadlineDate: string | null;
}

export async function createOrder(
  userId: string,
  userEmail: string,
  userName: string,
  project: { id: string; title: string; category: string; sellerName: string; price: number },
  paymentScreenshot: string,
  utrNumber: string = "",
  paymentMethod: string = "UPI",
  orderType: OrderType = "marketplace",
  customRequestId?: string
): Promise<Order> {
  const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;
  const order: Order = {
    id: orderId,
    invoiceId: `INV-${Date.now().toString(36).toUpperCase()}`,
    userId,
    userEmail,
    userName,
    orderType,
    customRequestId,
    projectId: project.id,
    projectTitle: project.title,
    projectCategory: project.category,
    sellerName: project.sellerName,
    amount: project.price,
    utrNumber,
    paymentMethod,
    paymentScreenshot,
    status: "pending",
    deliveryStatus: "pending",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    deliveredAt: null,
    deadlineDate: null,
  };
  await setDoc(doc(db, "orders", orderId), order);
  return order;
}

export async function getOrdersByUser(userId: string): Promise<Order[]> {
  if (!userId) return [];
  const q = query(collection(db, "orders"), where("userId", "==", userId));
  const snap = await getDocs(q);
  return snap.docs.map(doc => doc.data() as Order);
}

export async function getAllOrders(): Promise<Order[]> {
  const snap = await getDocs(collection(db, "orders"));
  return snap.docs.map(doc => doc.data() as Order).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order | null> {
  const ref = doc(db, "orders", orderId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;

  const data = snap.data() as Order;
  data.status = status;
  data.updatedAt = new Date().toISOString();
  if (status === "approved") {
    data.deliveryStatus = "delivered";
    data.deliveredAt = new Date().toISOString();
  }
  if (status === "rejected") {
    data.deliveryStatus = "failed";
  }
  await updateDoc(ref, data as any);
  return data;
}
