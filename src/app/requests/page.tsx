"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { submitCustomRequest } from "@/lib/data/customRequests";
import { sendNotification } from "@/lib/notifications";
import { CheckCircle, AlertTriangle } from "lucide-react";

export default function RequestsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [formData, setFormData] = useState({
    userName: user?.name || "",
    userEmail: user?.email || "",
    projectTitle: "",
    description: "",
    requiredTech: "",
    budget: "",
    deadline: "",
    additionalNotes: "",
    uploadedFiles: "", // Comma separated for mock
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
    if (user) {
      setFormData(prev => ({
        ...prev,
        userName: user.name || prev.userName,
        userEmail: user.email || prev.userEmail
      }));
    }
  }, [user, loading, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert("Please log in to submit a request.");
      router.push("/login");
      return;
    }

    setIsSubmitting(true);

    const filesArray = formData.uploadedFiles
      ? formData.uploadedFiles.split(",").map((s) => s.trim())
      : [];

    const result = await submitCustomRequest({
      userId: user.id,
      userName: formData.userName,
      userEmail: formData.userEmail,
      projectTitle: formData.projectTitle,
      description: formData.description,
      requiredTech: formData.requiredTech,
      budget: Number(formData.budget),
      deadline: formData.deadline,
      additionalNotes: formData.additionalNotes,
      uploadedFiles: filesArray,
    });

    setIsSubmitting(false);

    if (!result) {
      alert("There was an error submitting your request. Please try again.");
      return;
    }

    sendNotification("request_submitted", {
      userEmail: formData.userEmail,
      userName: formData.userName,
      projectTitle: formData.projectTitle,
    });

    setIsSuccess(true);
  };

  if (loading) {
    return (
      <div className="w-full min-h-[80vh] flex flex-col items-center justify-center">
        <p className="text-gray-400">Authenticating...</p>
      </div>
    );
  }

  if (!user) {
    return null; // Redirecting
  }

  if (isSuccess) {
    return (
      <div className="w-full max-w-3xl mx-auto px-4 py-24 text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center">
          <CheckCircle className="w-10 h-10 text-green-400" />
        </div>
        <h1 className="text-4xl font-bold text-white mb-4 text-glow text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600">
          Request Submitted!
        </h1>
        <p className="text-gray-400 mb-8 text-lg">
          Thank you, {formData.userName}. We have received your custom project request for "{formData.projectTitle}". 
          Our team will review your requirements and reach out to you shortly.
        </p>
        <Button size="lg" onClick={() => router.push("/dashboard")}>
          Go to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-8 xl:px-12 py-12">
      <div className="mb-10 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 text-glow text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-neon-purple)] to-[var(--color-neon-blue)]">
          Request Custom Project
        </h1>
        <p className="text-gray-400 max-w-2xl mx-auto">
          Need something specific? Fill out the form below with your requirements, budget, and deadline, and our team will build it for you.
        </p>
      </div>

      {!user && (
        <div className="mb-8 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30 flex items-center gap-3 text-yellow-400">
          <AlertTriangle className="w-6 h-6 flex-shrink-0" />
          <p className="text-sm font-medium">You must be logged in to submit a custom project request.</p>
          <Button size="sm" variant="secondary" className="ml-auto" onClick={() => router.push("/login")}>Login</Button>
        </div>
      )}

      <Card>
        <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm text-gray-300">Your Name *</label>
              <input 
                type="text" 
                name="userName"
                value={formData.userName}
                onChange={handleChange}
                required
                disabled={!!user}
                className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[var(--color-neon-blue)] transition-colors disabled:opacity-50" 
                placeholder="John Doe" 
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm text-gray-300">Email Address *</label>
              <input 
                type="email" 
                name="userEmail"
                value={formData.userEmail}
                onChange={handleChange}
                required
                disabled={!!user}
                className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[var(--color-neon-blue)] transition-colors disabled:opacity-50" 
                placeholder="john@example.com" 
              />
            </div>
          </div>
          
          <div className="flex flex-col gap-2">
            <label className="text-sm text-gray-300">Project Title *</label>
            <input 
              type="text" 
              name="projectTitle"
              value={formData.projectTitle}
              onChange={handleChange}
              required
              className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[var(--color-neon-blue)] transition-colors" 
              placeholder="e.g. AI Based Object Detection" 
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm text-gray-300">Detailed Description *</label>
            <textarea 
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={5} 
              className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[var(--color-neon-blue)] transition-colors resize-y" 
              placeholder="Describe your project requirements, features, and target audience..." 
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm text-gray-300">Required Technologies (Optional)</label>
              <input 
                type="text" 
                name="requiredTech"
                value={formData.requiredTech}
                onChange={handleChange}
                className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[var(--color-neon-blue)] transition-colors" 
                placeholder="React, Node.js, Python, MongoDB..." 
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm text-gray-300">Estimated Budget (₹) *</label>
              <input 
                type="number" 
                name="budget"
                value={formData.budget}
                onChange={handleChange}
                required
                min="1000"
                className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[var(--color-neon-blue)] transition-colors" 
                placeholder="10000" 
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm text-gray-300">Target Deadline *</label>
              <input 
                type="date" 
                name="deadline"
                value={formData.deadline}
                onChange={handleChange}
                required
                style={{ colorScheme: "dark" }}
                className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-gray-300 focus:outline-none focus:border-[var(--color-neon-blue)] transition-colors" 
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm text-gray-300">Mock Uploaded Files</label>
              <input 
                type="text" 
                name="uploadedFiles"
                value={formData.uploadedFiles}
                onChange={handleChange}
                className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-[var(--color-neon-blue)] transition-colors" 
                placeholder="design.fig, requirements.pdf (Comma separated)" 
              />
              <span className="text-[10px] text-gray-500">Provide file names to simulate attachments.</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm text-gray-300">Additional Notes (Optional)</label>
            <textarea 
              name="additionalNotes"
              value={formData.additionalNotes}
              onChange={handleChange}
              rows={3} 
              className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[var(--color-neon-blue)] transition-colors resize-y" 
              placeholder="Any specific preferences or contact instructions?" 
            />
          </div>

          <Button 
            type="submit" 
            size="lg" 
            fullWidth 
            className="mt-4"
            disabled={!user || isSubmitting}
          >
            {isSubmitting ? "Submitting Request..." : "Submit Custom Request"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
