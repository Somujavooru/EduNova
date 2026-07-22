"use client";

import { createContext, useContext, useState, useRef, ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth, db, googleProvider } from "@/lib/firebase";
import { 
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  updateProfile,
  sendPasswordResetEmail,
  fetchSignInMethodsForEmail,
  getAdditionalUserInfo
} from "firebase/auth";
import { doc, getDoc, getDocFromCache, getDocFromServer, setDoc, onSnapshot } from "firebase/firestore";
import { sendNotification } from "@/lib/notifications";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  profilePicture?: string | null;
  provider?: string;
  lastLogin?: string;
  referralCode?: string;
  referredBy?: string | null;
  availableDiscount?: number;
  createdAt?: string;
  referralUnlocked?: boolean;
  referralCompleted?: boolean;
  successfulReferralCount?: number;
  maxReferralAllowed?: number;
  rewardRedeemed?: boolean;
  rewardRedeemedAt?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<string | null>;
  googleLogin: () => Promise<string | null>;
  signup: (name: string, email: string, password?: string) => Promise<string | null>;
  adminLogin: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<string | null>;
  showWelcome: boolean;
  dismissWelcome: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);
  const router = useRouter();
  const googleLoginInProgress = useRef(false);
  const renderCount = useRef(0);
  const fetchCount = useRef(0);

  renderCount.current += 1;
  console.log(`[Auth Context] Render #${renderCount.current} | AuthState: ${user ? user.role : 'Logged Out'} | Loading: ${loading}`);

  useEffect(() => {
    let unsubSnapshot: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      console.log("[Auth] onAuthStateChanged fired. User:", firebaseUser?.uid || 'null');
      
      // Clear previous listener if auth state changes
      if (unsubSnapshot) {
        console.log("[Auth] Cleaning up previous onSnapshot listener.");
        unsubSnapshot();
        unsubSnapshot = null;
      }

      if (firebaseUser) {
        console.log("[Auth] User authenticated via Firebase:", firebaseUser.uid);
        const userRef = doc(db, "users", firebaseUser.uid);
        
        // Ensure UI blocks until we fetch the role from Firestore
        setLoading(true);

        console.log(`[Auth] Creating singular onSnapshot listener for users/${firebaseUser.uid}`);
        // REALTIME LISTENER: Any change in Firestore role immediately reflects here
        unsubSnapshot = onSnapshot(userRef, (docSnap) => {
          fetchCount.current += 1;
          console.log(`[Auth] onSnapshot Fetch #${fetchCount.current} executed.`);
          
          const now = new Date().toISOString();
          const provider = firebaseUser.providerData[0]?.providerId === "google.com" ? "google" : "email";

          if (docSnap.exists()) {
            const data = docSnap.data() as User;
            console.log(`[Auth] Realtime role sync. Role: ${data.role} | Admin: ${data.role === 'admin'}`);
            
            setUser({ ...data, id: firebaseUser.uid });
            
            setLoading(false);
          } else {
            console.log("[Auth] User document missing. Creating new user document...");
            
            // This is a brand new user, or their document was deleted
            const storedReferredBy = typeof window !== "undefined" ? sessionStorage.getItem("edunova_ref") : null;
            const newUser: User & { createdAt: string } = {
              id: firebaseUser.uid,
              name: firebaseUser.displayName || "EduNova User",
              email: firebaseUser.email!,
              role: "user",
              profilePicture: firebaseUser.photoURL || null,
              provider,
              lastLogin: now,
              createdAt: now,
              referredBy: storedReferredBy || null,
              availableDiscount: 0,
              referralUnlocked: false,
              referralCompleted: false,
              successfulReferralCount: 0,
              maxReferralAllowed: 1,
            };
            
            // Create the document. The snapshot will immediately fire again once created.
            setDoc(userRef, newUser).then(() => {
              if (storedReferredBy) {
                 import("@/lib/data/referrals").then(({ createReferral }) => createReferral(storedReferredBy, firebaseUser.uid));
              }
              console.log("[Auth] New user document created successfully.");
              setShowWelcome(true);
              sendNotification("login", { userName: newUser.name, userEmail: newUser.email });
            }).catch(err => {
              console.error("[Auth] Error creating user document:", err);
              // Failsafe so the user isn't stuck loading forever
              if (err.code === 'resource-exhausted' || err.message?.includes('quota')) {
                console.warn("[Auth] Firestore Quota Exceeded! Granting temporary local access.");
                newUser.role = "admin"; // Grant temporary admin for dev purposes
              }
              setUser(newUser);
              setLoading(false);
            });
          }
        }, (error: any) => {
          console.error("[Auth] Realtime listener error:", error);
          
          // Failsafe for Firestore Quota Exhaustion during development
          if (error.code === 'resource-exhausted' || error.message?.includes('quota')) {
            console.warn("[Auth] Firestore Quota Exceeded! Engaging offline development fallback...");
            
            if (unsubSnapshot) {
              unsubSnapshot();
              unsubSnapshot = null;
            }
            
            const provider = firebaseUser.providerData[0]?.providerId === "google.com" ? "google" : "email";
            
            setUser({
              id: firebaseUser.uid,
              name: firebaseUser.displayName || "Quota Fallback User",
              email: firebaseUser.email || "",
              role: "admin", // Granting temporary admin role so development can continue
              provider,
              profilePicture: firebaseUser.photoURL || null,
              lastLogin: new Date().toISOString(),
              createdAt: new Date().toISOString(),
            });
          }
          
          setLoading(false);
        });

      } else {
        console.log("[Auth] User logged out.");
        setUser(null);
        setLoading(false);
      }
    });

    return () => {
      console.log("[Auth] Component unmounting. Cleaning up all Auth and Snapshot listeners.");
      unsubscribeAuth();
      if (unsubSnapshot) unsubSnapshot();
    };
  }, []);

  // Handle return from signInWithRedirect (fallback when popup is blocked)
  useEffect(() => {
    getRedirectResult(auth).then((result) => {
      if (result?.user) {
        router.push("/dashboard");
      }
    }).catch(() => { /* redirect result errors are non-critical */ });
  }, [router]);

  const dismissWelcome = () => setShowWelcome(false);

  const triggerEmailEvent = (type: 'login' | 'welcome', email: string, name: string) => {
    fetch(`/api/email/${type}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, name }),
    }).catch(error => console.error(`[Auth] Failed to trigger ${type} email:`, error));
  };

  const login = async (email: string, password?: string): Promise<string | null> => {
    try {
      if (!password) return "Password is required.";
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      triggerEmailEvent('login', email, userCredential.user.displayName || email.split('@')[0]);
      
      const userRef = doc(db, "users", userCredential.user.uid);
      setDoc(userRef, { lastLogin: new Date().toISOString() }, { merge: true }).catch(() => {});
      
      // Routing is now handled by the page component's useEffect
      return null;
    } catch (error: any) {
      const code = error?.code || "";
      if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
        return "Invalid email or password. If you signed up with Google, please use the Google button below.";
      }
      if (code === "auth/too-many-requests") return "Too many failed attempts. Please try again later.";
      if (code === "auth/user-disabled") return "This account has been disabled. Contact support.";
      if (code === "auth/invalid-email") return "Please enter a valid email address.";
      return error.message || "Login failed. Please try again.";
    }
  };

  const googleLogin = async (): Promise<string | null> => {
    // Prevent double-click from spawning multiple popups
    if (googleLoginInProgress.current) return null;
    googleLoginInProgress.current = true;

    return new Promise((resolve) => {
      signInWithPopup(auth, googleProvider)
        .then((result) => {
          const additionalInfo = getAdditionalUserInfo(result);
          const email = result.user.email || "";
          const name = result.user.displayName || "User";
          
          if (additionalInfo?.isNewUser) {
            triggerEmailEvent('welcome', email, name);
          } else {
            triggerEmailEvent('login', email, name);
          }

          const userRef = doc(db, "users", result.user.uid);
          setDoc(userRef, { lastLogin: new Date().toISOString() }, { merge: true }).catch(() => {});

          // Routing is now handled by the page component's useEffect
          resolve(null);
        })
        .catch(async (error: any) => {
          const code = error?.code || "";
          
          if (code === "auth/popup-blocked") {
            // Browser blocked the popup — fall back to redirect flow
            console.warn("Popup blocked, falling back to redirect...");
            try {
              await signInWithRedirect(auth, googleProvider);
              resolve(null); // page will navigate away
            } catch (redirectError: any) {
              resolve("Failed to redirect for Google Login.");
            }
            return;
          }
          
          if (code === "auth/cancelled-popup-request" || code === "auth/popup-closed-by-user") {
            // Silent failure for user cancellation to avoid intrusive error banners
            resolve(null);
            return;
          }
          
          if (code === "auth/api-key-not-valid. - please pass a valid api key." || code === "auth/invalid-api-key" || (error.message && error.message.includes("api-key-not-valid"))) {
            resolve("Configuration Error: Please add your Firebase API credentials to .env.local to enable Google Login.");
            return;
          }

          console.error("Google Login Error:", error.message);
          resolve("Failed to authenticate with Google. " + (error.message || ""));
        })
        .finally(() => {
          googleLoginInProgress.current = false;
        });
    });
  };

  const signup = async (name: string, email: string, password?: string): Promise<string | null> => {
    try {
      if (!password) return "Password is required.";
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });

      // DIRECTLY create the Firestore document here — don't rely only on onAuthStateChanged
      const now = new Date().toISOString();
      const storedReferredBy = typeof window !== "undefined" ? sessionStorage.getItem("edunova_ref") : null;
      const newUser: User & { createdAt: string } = {
        id: userCredential.user.uid,
        name,
        email,
        role: "user",
        provider: "email",
        profilePicture: null,
        lastLogin: now,
        createdAt: now,
        referredBy: storedReferredBy || null,
        availableDiscount: 0,
        referralUnlocked: false,
        referralCompleted: false,
        successfulReferralCount: 0,
        maxReferralAllowed: 1,
      };

      const userRef = doc(db, "users", userCredential.user.uid);
      // setDoc with persistent cache will queue locally if offline
      setDoc(userRef, newUser).then(() => {
         if (storedReferredBy) {
            import("@/lib/data/referrals").then(({ createReferral }) => createReferral(storedReferredBy, userCredential.user.uid));
         }
      }).catch(() => {});

      // Set local state immediately so the UI works
      setUser(newUser);
      setShowWelcome(true);

      triggerEmailEvent('welcome', email, name);

      // Routing is now handled by the page component's useEffect
      return null;
    } catch (error: any) {
      const code = error?.code || "";
      if (code === "auth/email-already-in-use") return "This email is already registered. Please log in instead.";
      if (code === "auth/weak-password") return "Password must be at least 6 characters.";
      if (code === "auth/invalid-email") return "Please enter a valid email address.";
      return error.message || "Signup failed. Please try again.";
    }
  };

  const adminLogin = async (email: string, password: string): Promise<boolean> => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Wait for auth state change to sync role
      // Redirection is handled by the useEffect in the login page
      return true;
    } catch (error: any) {
      console.error("Admin Login Error:", error.message);
      return false;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    router.push("/");
  };

  const resetPassword = async (email: string): Promise<string | null> => {
    try {
      if (!email) return "Email address is required.";
      
      // Attempt to check if this is a Google-only account
      try {
        const methods = await fetchSignInMethodsForEmail(auth, email);
        if (methods.includes("google.com") && !methods.includes("password")) {
          return "This account uses Google Sign-In. Please continue with Google.";
        }
      } catch (methodError: any) {
        // If email enumeration protection is enabled in Firebase, this will throw.
        // We catch it and log it, then fall through to sendPasswordResetEmail anyway.
        console.warn("[Auth] Could not fetch sign in methods (enumeration protection might be enabled):", methodError.message);
      }

      await sendPasswordResetEmail(auth, email);
      console.log("[Auth] Password reset email sent successfully to:", email);
      return null; // success
    } catch (error: any) {
      console.error("[Auth] Reset Password Error:", error);
      const code = error?.code || "";
      if (code === "auth/invalid-email") return "Please enter a valid email address.";
      if (code === "auth/user-not-found") return "No account found with this email.";
      if (code === "auth/too-many-requests") return "Too many requests. Please try again later.";
      return error.message || "Failed to send password reset email. Please try again.";
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, googleLogin, signup, adminLogin, logout, resetPassword, showWelcome, dismissWelcome }}>
      {loading ? (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a1a' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              border: '3px solid rgba(176,38,255,0.3)',
              borderTopColor: '#b026ff',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 16px'
            }} />
            <p style={{ color: '#888', fontSize: 14, fontFamily: 'system-ui' }}>Loading EduNova...</p>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        </div>
      ) : children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
