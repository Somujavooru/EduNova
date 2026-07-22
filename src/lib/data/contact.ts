export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  projectRef?: string;
  phone?: string;
  status: "new" | "read" | "resolved" | "spam";
  createdAt: string;
}

export interface SocialMediaLinks {
  instagram: { url: string; enabled: boolean };
  linkedin: { url: string; enabled: boolean };
  twitter: { url: string; enabled: boolean };
  github: { url: string; enabled: boolean };
  youtube: { url: string; enabled: boolean };
  facebook: { url: string; enabled: boolean };
  telegram: { url: string; enabled: boolean };
  discord: { url: string; enabled: boolean };
  whatsapp: { url: string; enabled: boolean };
}

const DEFAULT_SOCIALS: SocialMediaLinks = {
  instagram: { url: "https://instagram.com/edunova", enabled: true },
  linkedin: { url: "https://linkedin.com/company/edunova", enabled: true },
  twitter: { url: "https://twitter.com/edunova", enabled: true },
  github: { url: "https://github.com/edunova", enabled: true },
  youtube: { url: "https://youtube.com/edunova", enabled: true },
  facebook: { url: "https://facebook.com/edunova", enabled: false },
  telegram: { url: "https://t.me/edunova", enabled: false },
  discord: { url: "https://discord.gg/edunova", enabled: false },
  whatsapp: { url: "https://wa.me/1234567890", enabled: false },
};

const CONTACT_KEY = "edunova_contact_messages";
const SOCIALS_KEY = "edunova_socials";

export function getContactMessages(): ContactMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CONTACT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveContactMessage(msg: Omit<ContactMessage, "id" | "status" | "createdAt">): ContactMessage {
  const messages = getContactMessages();
  const newMsg: ContactMessage = {
    ...msg,
    id: `MSG-${Date.now().toString(36).toUpperCase()}`,
    status: "new",
    createdAt: new Date().toISOString(),
  };
  messages.push(newMsg);
  if (typeof window !== "undefined") {
    localStorage.setItem(CONTACT_KEY, JSON.stringify(messages));
  }
  return newMsg;
}

export function updateContactMessageStatus(id: string, status: ContactMessage["status"]): boolean {
  const messages = getContactMessages();
  const idx = messages.findIndex(m => m.id === id);
  if (idx === -1) return false;
  messages[idx].status = status;
  if (typeof window !== "undefined") {
    localStorage.setItem(CONTACT_KEY, JSON.stringify(messages));
  }
  return true;
}

export function deleteContactMessage(id: string): boolean {
  const messages = getContactMessages();
  const filtered = messages.filter(m => m.id !== id);
  if (filtered.length === messages.length) return false;
  if (typeof window !== "undefined") {
    localStorage.setItem(CONTACT_KEY, JSON.stringify(filtered));
  }
  return true;
}

export function getSocialLinks(): SocialMediaLinks {
  if (typeof window === "undefined") return DEFAULT_SOCIALS;
  try {
    const raw = localStorage.getItem(SOCIALS_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_SOCIALS;
  } catch {
    return DEFAULT_SOCIALS;
  }
}

export function saveSocialLinks(links: SocialMediaLinks) {
  if (typeof window !== "undefined") {
    localStorage.setItem(SOCIALS_KEY, JSON.stringify(links));
  }
}
