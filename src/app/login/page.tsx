"use client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { FormEvent, useState, useEffect } from "react";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { Loader2, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const { login, googleLogin, user } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (user) {
      if (user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    }
  }, [user, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthError("");
    const error = await login(email, password);
    if (error) {
      setAuthError(error);
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    setAuthError("");
    const error = await googleLogin();
    if (error) {
      setAuthError(error);
    }
    setIsGoogleLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 md:px-8 xl:px-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2 text-glow">Welcome Back</h1>
          <p className="text-gray-400">Log in to your EduNova account</p>
        </div>

        <Card glowOnHover>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {authError && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {authError}
              </div>
            )}
            <div className="flex flex-col gap-2">
              <label className="text-sm text-gray-300">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[var(--color-neon-blue)] transition-colors" placeholder="engineer@example.com" />
            </div>
            
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <label className="text-sm text-gray-300">Password</label>
                <Link href="/forgot-password" className="text-xs text-[var(--color-neon-blue)] hover:underline">Forgot password?</Link>
              </div>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[var(--color-neon-blue)] transition-colors" placeholder="••••••••" />
            </div>

            <Button type="submit" size="lg" fullWidth className="mt-4" disabled={isLoading}>
              {isLoading ? "Logging in..." : "Login"}
            </Button>
            
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="flex-shrink-0 mx-4 text-gray-500 text-sm">or continue with</span>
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
                Continue with Google
              </span>
              <span className={`absolute inset-0 flex items-center justify-center gap-2 transition-transform duration-300 ${isGoogleLoading ? 'translate-y-0' : 'translate-y-12'}`}>
                <Loader2 className="w-5 h-5 animate-spin" />
                Connecting...
              </span>
            </Button>
          </form>
        </Card>

        <p className="text-center text-gray-400 mt-6 text-sm">
          Don't have an account? <Link href="/signup" className="text-[var(--color-neon-blue)] hover:underline">Sign up</Link>
        </p>
      </div>
    </div>
  );
}

