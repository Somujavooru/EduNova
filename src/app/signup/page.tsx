"use client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { sendNotification } from "@/lib/notifications";
import { FormEvent, useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Gift, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";

function SignupForm() {
  const { signup, googleLogin, user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [referralStatus, setReferralStatus] = useState<"idle" | "checking" | "valid" | "invalid">("idle");
  const [referralLocked, setReferralLocked] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Auto-fill referral code from URL param or sessionStorage
  useEffect(() => {
    const urlRef = searchParams.get("ref");
    const storedRef = typeof window !== "undefined" ? sessionStorage.getItem("edunova_ref") : null;
    const code = urlRef || storedRef;
    if (code) {
      setReferralCode(code.toUpperCase());
      setReferralLocked(!!urlRef); // Lock if it came from a URL
      // Also persist to sessionStorage for the AuthContext flow
      sessionStorage.setItem("edunova_ref", code.toUpperCase());
    }
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      if (user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    }
  }, [user, router]);

  // Validate referral code with debounce
  useEffect(() => {
    if (!referralCode.trim()) {
      setReferralStatus("idle");
      return;
    }
    const timer = setTimeout(async () => {
      setReferralStatus("checking");
      try {
        const q = query(collection(db, "users"), where("referralCode", "==", referralCode.toUpperCase()));
        const snap = await getDocs(q);
        setReferralStatus(snap.empty ? "invalid" : "valid");
      } catch {
        setReferralStatus("idle"); // Silently fail on network issues
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [referralCode]);

  const handleGoogleLogin = async () => {
    // Store referral code before Google login so AuthContext picks it up
    if (referralCode.trim() && referralStatus === "valid") {
      sessionStorage.setItem("edunova_ref", referralCode.toUpperCase());
    }
    setIsGoogleLoading(true);
    setError("");
    const resultError = await googleLogin();
    if (resultError) {
      setError(resultError);
    }
    setIsGoogleLoading(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    // Validate referral code if entered
    if (referralCode.trim()) {
      if (referralStatus === "invalid") {
        setError("The referral code you entered is invalid. Please check and try again, or leave it empty.");
        return;
      }
      if (referralStatus === "checking") {
        setError("Please wait — we're still verifying your referral code.");
        return;
      }
      // Store valid code for AuthContext
      sessionStorage.setItem("edunova_ref", referralCode.toUpperCase());
    } else {
      // Clear any stale referral from sessionStorage
      sessionStorage.removeItem("edunova_ref");
    }

    setIsLoading(true);
    const result = await signup(name, email, password);
    if (result) {
      setError(result);
      setIsLoading(false);
    } else {
      sendNotification("signup", { userName: name, userEmail: email });
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 md:px-8 xl:px-12 my-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2 text-glow">Join EduNova</h1>
          <p className="text-gray-400">Create your account and start exploring</p>
        </div>

        <Card glowOnHover>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {error && (
              <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="flex flex-col gap-2">
              <label className="text-sm text-gray-300">Full Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[var(--color-neon-purple)] transition-colors" placeholder="John Doe" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm text-gray-300">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[var(--color-neon-purple)] transition-colors" placeholder="engineer@example.com" />
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-sm text-gray-300">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[var(--color-neon-purple)] transition-colors" placeholder="••••••••" />
            </div>

            {/* Referral Code Field */}
            <div className="flex flex-col gap-2">
              <label className="text-sm text-gray-300 flex items-center gap-2">
                <Gift className="w-3.5 h-3.5 text-green-400" />
                Referral Code <span className="text-gray-600 text-xs">(Optional)</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={referralCode}
                  onChange={(e) => {
                    if (!referralLocked) {
                      setReferralCode(e.target.value.toUpperCase());
                    }
                  }}
                  readOnly={referralLocked}
                  className={`w-full bg-white/5 border rounded-lg px-4 py-3 text-white font-mono tracking-wider focus:outline-none transition-colors pr-10 ${
                    referralLocked
                      ? "border-green-500/40 bg-green-500/5 cursor-not-allowed"
                      : referralStatus === "valid"
                        ? "border-green-500/40 focus:border-green-500"
                        : referralStatus === "invalid"
                          ? "border-red-500/40 focus:border-red-500"
                          : "border-white/10 focus:border-[var(--color-neon-purple)]"
                  }`}
                  placeholder="e.g. SOMU8431"
                  maxLength={12}
                />
                {/* Status indicator */}
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {referralStatus === "checking" && (
                    <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
                  )}
                  {referralStatus === "valid" && (
                    <CheckCircle className="w-4 h-4 text-green-400" />
                  )}
                  {referralStatus === "invalid" && (
                    <XCircle className="w-4 h-4 text-red-400" />
                  )}
                </div>
              </div>
              {/* Status message */}
              {referralStatus === "valid" && (
                <p className="text-[11px] text-green-400 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Referral code applied successfully.
                </p>
              )}
              {referralStatus === "invalid" && (
                <p className="text-[11px] text-red-400 flex items-center gap-1">
                  <XCircle className="w-3 h-3" /> This code doesn&apos;t exist. Double-check or leave empty.
                </p>
              )}
              {referralLocked && (
                <p className="text-[11px] text-green-400/70">
                  Auto-filled from your referral link.
                </p>
              )}
            </div>

            <Button type="submit" size="lg" fullWidth className="mt-2" disabled={isLoading}>
              {isLoading ? "Creating Account..." : "Create Account"}
            </Button>
            
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="flex-shrink-0 mx-4 text-gray-500 text-sm">or sign up with</span>
              <div className="flex-grow border-t border-white/10"></div>
            </div>
            
            <Button 
              variant="secondary" 
              fullWidth 
              className="flex gap-2 justify-center relative overflow-hidden group" 
              type="button"
              onClick={handleGoogleLogin}
              disabled={isGoogleLoading}
            >
              <span className={`flex items-center justify-center gap-2 transition-transform duration-300 ${isGoogleLoading ? '-translate-y-12' : 'translate-y-0'}`}>
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Google
              </span>
              <span className={`absolute inset-0 flex items-center justify-center transition-transform duration-300 ${isGoogleLoading ? 'translate-y-0' : 'translate-y-12'}`}>
                <div className="w-5 h-5 border-2 border-[var(--color-neon-purple)] border-t-transparent rounded-full animate-spin"></div>
              </span>
            </Button>
          </form>
        </Card>

        <p className="text-center text-gray-400 mt-6 text-sm">
          Already have an account? <Link href="/login" className="text-[var(--color-neon-purple)] hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupForm />
    </Suspense>
  );
}
