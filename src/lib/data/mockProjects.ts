import { CategoryKey } from "./categories";

export interface Project {
  id: string;
  title: string;
  description: string;
  price: number;
  rating: number;
  reviewsCount: number;
  category: CategoryKey;
  subCategoryIds: string[];
  sellerName: string;
  thumbnail: string;
  previewImages: string[];
  createdAt: string;
  techStack: string[];
  status: "pending" | "approved" | "rejected";
  featured: "none" | "trending" | "featured" | "recommended" | "banner";
  uploadedBy: string;
  // Marketplace integration (optional)
  fromCustomRequest?: boolean;
  originalRequestId?: string;
  originalRequesterEmail?: string;
  // Delivery & Demo
  driveUrl?: string;
  demoVideoUrl?: string;
  finalDeliverables?: string[];
}

let projectsData: Project[] = [
  {
    id: "p1",
    title: "Smart Home Automation Hub",
    description: "A complete IoT based smart home hub using ESP32, React, and MQTT. Includes real-time monitoring, device control, and automated scheduling.",
    price: 1499,
    rating: 4.8,
    reviewsCount: 34,
    category: "iot",
    subCategoryIds: ["iot-home", "hw-esp32"],
    sellerName: "EduNova Team",
    thumbnail: "/projects/smart-home.png",
    previewImages: ["/projects/smart-home.png"],
    createdAt: "2024-04-10T10:00:00Z",
    techStack: ["ESP32", "React", "MQTT", "Node.js"],
    status: "approved",
    featured: "trending",
    uploadedBy: "user_1"
  },
  {
    id: "p2",
    title: "AI Face Recognition System",
    description: "Python-based computer vision project for real-time face detection and recognition using deep learning models with high accuracy.",
    price: 2999,
    rating: 4.9,
    reviewsCount: 56,
    category: "aiml",
    subCategoryIds: ["ai-cv", "ai-ml"],
    sellerName: "EduNova Team",
    thumbnail: "/projects/face-recognition.png",
    previewImages: ["/projects/face-recognition.png"],
    createdAt: "2024-04-15T12:30:00Z",
    techStack: ["Python", "OpenCV", "TensorFlow"],
    status: "approved",
    featured: "featured",
    uploadedBy: "user_1"
  },
  {
    id: "p3",
    title: "MERN Stack E-Commerce Platform",
    description: "Full-stack scalable e-commerce site with payment gateway integration, admin dashboard, and order management system.",
    price: 4500,
    rating: 4.7,
    reviewsCount: 12,
    category: "web",
    subCategoryIds: ["web-mern", "web-fullstack", "web-react"],
    sellerName: "EduNova Team",
    thumbnail: "/projects/ecommerce.png",
    previewImages: ["/projects/ecommerce.png"],
    createdAt: "2024-05-01T08:00:00Z",
    techStack: ["MongoDB", "Express", "React", "Node.js"],
    status: "approved",
    featured: "none",
    uploadedBy: "user_1"
  },
  {
    id: "p4",
    title: "Arduino Smart Irrigation System",
    description: "Automated plant watering system using soil moisture sensors with real-time monitoring and mobile notifications.",
    price: 899,
    rating: 4.5,
    reviewsCount: 89,
    category: "hardware",
    subCategoryIds: ["hw-arduino", "hw-sensors", "iot-agri"],
    sellerName: "EduNova Team",
    thumbnail: "/projects/irrigation.png",
    previewImages: ["/projects/irrigation.png"],
    createdAt: "2024-03-20T14:15:00Z",
    techStack: ["Arduino UNO", "C++", "Sensors"],
    status: "approved",
    featured: "recommended",
    uploadedBy: "user_2"
  },
  {
    id: "p5",
    title: "Flutter Food Delivery App",
    description: "Cross-platform mobile application with Firebase backend, real-time order tracking, and payment integration.",
    price: 3200,
    rating: 4.6,
    reviewsCount: 22,
    category: "mobile",
    subCategoryIds: ["mob-flutter"],
    sellerName: "EduNova Team",
    thumbnail: "/projects/food-delivery.png",
    previewImages: ["/projects/food-delivery.png"],
    createdAt: "2024-05-05T09:45:00Z",
    techStack: ["Flutter", "Dart", "Firebase"],
    status: "approved",
    featured: "none",
    uploadedBy: "user_1"
  },
  {
    id: "p6",
    title: "Next.js SaaS Dashboard UI Kit",
    description: "Premium glowing dashboard templates for modern startups with analytics, charts, and responsive layouts.",
    price: 1999,
    rating: 5.0,
    reviewsCount: 104,
    category: "web",
    subCategoryIds: ["web-nextjs", "web-react"],
    sellerName: "EduNova Team",
    thumbnail: "/projects/saas-dashboard.png",
    previewImages: ["/projects/saas-dashboard.png"],
    createdAt: "2024-05-08T16:20:00Z",
    techStack: ["Next.js", "Tailwind CSS", "Framer Motion"],
    status: "approved",
    featured: "banner",
    uploadedBy: "user_1"
  },
  {
    id: "p7",
    title: "Raspberry Pi Network Ad Blocker",
    description: "Network-wide ad blocking system using Pi-hole concepts with custom DNS filtering and dashboard monitoring.",
    price: 1200,
    rating: 4.4,
    reviewsCount: 18,
    category: "cybersecurity",
    subCategoryIds: ["sec-pentest"],
    sellerName: "EduNova Team",
    thumbnail: "/projects/network-security.png",
    previewImages: ["/projects/network-security.png"],
    createdAt: "2024-02-15T10:00:00Z",
    techStack: ["Raspberry Pi", "Linux", "Networking"],
    status: "approved",
    featured: "none",
    uploadedBy: "user_1"
  },
  {
    id: "p8",
    title: "NLP Sentiment Analysis Bot",
    description: "Analyzes social media text sentiment using advanced NLP algorithms with detailed emotion classification and reporting.",
    price: 2499,
    rating: 4.8,
    reviewsCount: 41,
    category: "aiml",
    subCategoryIds: ["ai-nlp", "ai-ml"],
    sellerName: "EduNova Team",
    thumbnail: "/projects/nlp-sentiment.png",
    previewImages: ["/projects/nlp-sentiment.png"],
    createdAt: "2024-04-28T11:10:00Z",
    techStack: ["Python", "NLTK", "PyTorch"],
    status: "approved",
    featured: "none",
    uploadedBy: "user_1"
  }
];

import { db } from "../firebase";
import { collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc } from "firebase/firestore";

// Keep backward-compatible export as empty for now, UI must be updated to use async
export const mockProjects: Project[] = projectsData;

// Seed data function to ensure projects exist in Firestore
const seedProjectsIfEmpty = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "projects"));
    if (querySnapshot.empty) {
      console.log("Seeding projects collection in Firestore...");
      for (const project of projectsData) {
        await setDoc(doc(db, "projects", project.id), project);
      }
      console.log("Projects seeded successfully.");
    }
  } catch (err) {
    console.error("Error seeding projects:", err);
  }
};

export const getAllProjects = async (): Promise<Project[]> => {
  try {
    await seedProjectsIfEmpty();
    const querySnapshot = await getDocs(collection(db, "projects"));
    const projects: Project[] = [];
    querySnapshot.forEach((doc) => {
      projects.push(doc.data() as Project);
    });
    return projects;
  } catch (err) {
    console.error("Error fetching projects:", err);
    return [];
  }
};

export const approveProject = async (id: string): Promise<void> => {
  try {
    await updateDoc(doc(db, "projects", id), { status: "approved" });
  } catch (err) {
    console.error("Error approving project:", err);
  }
};

export const rejectProject = async (id: string): Promise<void> => {
  try {
    await updateDoc(doc(db, "projects", id), { status: "rejected" });
  } catch (err) {
    console.error("Error rejecting project:", err);
  }
};

export const deleteProject = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, "projects", id));
  } catch (err) {
    console.error("Error deleting project:", err);
  }
};

export const setProjectFeatured = async (id: string, featured: Project["featured"]): Promise<void> => {
  try {
    await updateDoc(doc(db, "projects", id), { featured });
  } catch (err) {
    console.error("Error setting featured status:", err);
  }
};

export const addProject = async (project: Project): Promise<void> => {
  try {
    await setDoc(doc(db, "projects", project.id), project);
  } catch (err) {
    console.error("Error adding project:", err);
  }
};
