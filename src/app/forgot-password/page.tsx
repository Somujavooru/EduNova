"use client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { FormEvent, useState } from "react";
import { ArrowLeft, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    setIsLoading(true);
    setError("");

    const resultError = await resetPassword(email);
    
    if (resultError) {
      if (resultError === "This account uses Google Sign-In. Please continue with Google.") {
        setError(resultError);
      } else if (resultError.includes("No account found")) {
        // SECURITY: Still show success to prevent email enumeration attacks
        setIsSuccess(true);
      } else {
        setError(resultError);
      }
    } else {
      setIsSuccess(true);
    }
    
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 md:px-8 xl:px-12 my-12 relative">
      <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-[var(--color-neon-purple)]/10 to-transparent pointer-events-none -z-10 blur-3xl opacity-50" />
      
      <div className="w-full max-w-md">
        <Link href="/login" className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors mb-6 group">
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Back to login
        </Link>
        
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2 text-glow">Reset Password</h1>
          <p className="text-gray-400">Enter your email to receive a password reset link.</p>
        </div>

        <Card glowOnHover>
          {isSuccess ? (
            <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
              <div className="w-16 h-16 bg-green-500/10 border border-green-500/30 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
                <CheckCircle2 className="w-8 h-8 text-green-400" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Password reset link sent successfully.</h2>
              <p className="text-gray-400 mb-6 max-w-xs mx-auto">
                If an account exists for <span className="text-white font-medium">{email}</span>, you will receive an email shortly.
              </p>
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 mb-8 w-full">
                <p className="text-yellow-400/90 text-sm text-left flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Don't see it? Please check your <strong>spam or junk</strong> folder.</span>
                </p>
              </div>
              <Link href="/login" className="w-full">
                <Button fullWidth>
                  Return to Login
                </Button>
              </Link>
            </div>
          ) : (
            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}
              
              <div className="flex flex-col gap-2">
                <label className="text-sm text-gray-300">Email Address</label>
                <input 
                  type="email" 
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                  className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[var(--color-neon-purple)] transition-colors placeholder:text-gray-600" 
                  placeholder="engineer@example.com" 
                />
              </div>

              <Button type="submit" size="lg" fullWidth className="mt-4 relative" disabled={isLoading || !email}>
                <span className={`flex items-center justify-center gap-2 transition-opacity ${isLoading ? 'opacity-0' : 'opacity-100'}`}>
                  Send Reset Link
                </span>
                {isLoading && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </span>
                )}
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
