"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Settings, Globe, Image, CreditCard, Shield,
  ToggleLeft, ToggleRight, Save, QrCode, AlertTriangle, CheckCircle, Share2
} from "lucide-react";
import { getSocialLinks, saveSocialLinks, SocialMediaLinks } from "@/lib/data/contact";
import { useEffect } from "react";

export default function AdminSettingsPage() {
  const [siteTitle, setSiteTitle] = useState("EduNova");
  const [tagline, setTagline] = useState("Where Student Ideas Become Reality");
  const [upiId, setUpiId] = useState("edunova@paytm");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [autoApproveProjects, setAutoApproveProjects] = useState(false);
  const [autoApprovePayments, setAutoApprovePayments] = useState(false);
  const [bannerText, setBannerText] = useState("🚀 EduNova — The #1 Platform for Engineering Students");
  const [socials, setSocials] = useState<SocialMediaLinks | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSocials(getSocialLinks());
  }, []);

  const handleSave = () => {
    if (socials) saveSocialLinks(socials);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleSocialToggle = (key: keyof SocialMediaLinks) => {
    if (!socials) return;
    setSocials({
      ...socials,
      [key]: { ...socials[key], enabled: !socials[key].enabled }
    });
  };

  const handleSocialUrl = (key: keyof SocialMediaLinks, url: string) => {
    if (!socials) return;
    setSocials({
      ...socials,
      [key]: { ...socials[key], url }
    });
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-[#00d4ff]/10 border border-[#00d4ff]/30 flex items-center justify-center">
          <Settings className="w-5 h-5 text-[#00d4ff]" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white">Platform Settings</h1>
          <p className="text-gray-500 text-xs">Configure your platform appearance and behavior</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-md p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <Globe className="w-5 h-5 text-[#00d4ff]" />
            <h2 className="text-white font-bold text-lg">General</h2>
          </div>

          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-xs text-gray-500 uppercase tracking-wider font-bold">Website Title</label>
              <input
                type="text"
                value={siteTitle}
                onChange={e => setSiteTitle(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-[var(--color-neon-blue)]/50 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs text-gray-500 uppercase tracking-wider font-bold">Tagline</label>
              <input
                type="text"
                value={tagline}
                onChange={e => setTagline(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-[var(--color-neon-blue)]/50 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs text-gray-500 uppercase tracking-wider font-bold">Homepage Banner Text</label>
              <textarea
                rows={2}
                value={bannerText}
                onChange={e => setBannerText(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-[var(--color-neon-blue)]/50 transition-colors resize-none"
              />
            </div>
          </div>
        </motion.div>

        {/* Payment Settings */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-md p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <CreditCard className="w-5 h-5 text-green-400" />
            <h2 className="text-white font-bold text-lg">Payment Configuration</h2>
          </div>

          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-xs text-gray-500 uppercase tracking-wider font-bold">UPI ID</label>
              <input
                type="text"
                value={upiId}
                onChange={e => setUpiId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-[var(--color-neon-blue)]/50 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs text-gray-500 uppercase tracking-wider font-bold">QR Code</label>
              <div className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.03] border border-dashed border-white/10">
                <div className="w-20 h-20 rounded-xl bg-white flex items-center justify-center flex-shrink-0">
                  <QrCode className="w-12 h-12 text-gray-800" />
                </div>
                <div>
                  <p className="text-sm text-gray-300 mb-1">Current QR Code</p>
                  <p className="text-[10px] text-gray-600">Click to upload a new QR code image</p>
                  <button className="mt-2 px-3 py-1.5 rounded-lg bg-[var(--color-neon-purple)]/10 border border-[var(--color-neon-purple)]/30 text-[var(--color-neon-purple)] text-xs font-bold hover:bg-[var(--color-neon-purple)]/20 transition-colors">
                    Upload New QR
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Feature Toggles */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-md p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <Shield className="w-5 h-5 text-[var(--color-neon-purple)]" />
            <h2 className="text-white font-bold text-lg">Feature Toggles</h2>
          </div>

          <div className="flex flex-col gap-4">
            {/* Maintenance Mode */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <div>
                <p className="text-white font-semibold text-sm flex items-center gap-2">
                  Maintenance Mode
                  {maintenanceMode && <AlertTriangle className="w-3.5 h-3.5 text-yellow-400" />}
                </p>
                <p className="text-gray-600 text-xs mt-0.5">Temporarily take the site offline for updates</p>
              </div>
              <button onClick={() => setMaintenanceMode(!maintenanceMode)} className="flex-shrink-0">
                {maintenanceMode ? (
                  <ToggleRight className="w-10 h-10 text-yellow-400" />
                ) : (
                  <ToggleLeft className="w-10 h-10 text-gray-600" />
                )}
              </button>
            </div>

            {/* Auto-Approve Projects */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <div>
                <p className="text-white font-semibold text-sm">Auto-Approve Projects</p>
                <p className="text-gray-600 text-xs mt-0.5">Skip manual review for new project uploads</p>
              </div>
              <button onClick={() => setAutoApproveProjects(!autoApproveProjects)} className="flex-shrink-0">
                {autoApproveProjects ? (
                  <ToggleRight className="w-10 h-10 text-green-400" />
                ) : (
                  <ToggleLeft className="w-10 h-10 text-gray-600" />
                )}
              </button>
            </div>

            {/* Auto-Approve Payments */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <div>
                <p className="text-white font-semibold text-sm">Auto-Approve Payments</p>
                <p className="text-gray-600 text-xs mt-0.5">Automatically approve payment screenshots</p>
              </div>
              <button onClick={() => setAutoApprovePayments(!autoApprovePayments)} className="flex-shrink-0">
                {autoApprovePayments ? (
                  <ToggleRight className="w-10 h-10 text-green-400" />
                ) : (
                  <ToggleLeft className="w-10 h-10 text-gray-600" />
                )}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Social Media Links */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-md p-6 lg:col-span-2"
        >
          <div className="flex items-center gap-2 mb-6">
            <Share2 className="w-5 h-5 text-pink-400" />
            <h2 className="text-white font-bold text-lg">Social Media Integration</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {socials && Object.entries(socials).map(([key, data]) => (
              <div key={key} className="flex flex-col gap-3 p-4 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="flex items-center justify-between">
                  <p className="text-white font-semibold text-sm capitalize">{key}</p>
                  <button onClick={() => handleSocialToggle(key as keyof SocialMediaLinks)} className="flex-shrink-0">
                    {data.enabled ? (
                      <ToggleRight className="w-8 h-8 text-[var(--color-neon-blue)]" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-gray-600" />
                    )}
                  </button>
                </div>
                <input
                  type="url"
                  value={data.url}
                  disabled={!data.enabled}
                  onChange={e => handleSocialUrl(key as keyof SocialMediaLinks, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-white text-xs focus:outline-none focus:border-[var(--color-neon-blue)]/50 transition-colors disabled:opacity-50"
                  placeholder={`https://${key}.com/edunova`}
                />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Danger Zone */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl border border-red-500/20 bg-red-500/[0.02] backdrop-blur-md p-6"
        >
          <div className="flex items-center gap-2 mb-6">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <h2 className="text-red-400 font-bold text-lg">Danger Zone</h2>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between p-4 rounded-xl bg-red-500/5 border border-red-500/10">
              <div>
                <p className="text-white font-semibold text-sm">Clear All Data</p>
                <p className="text-gray-600 text-xs mt-0.5">Reset all mock data to defaults</p>
              </div>
              <button className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold hover:bg-red-500/20 transition-colors">
                Reset
              </button>
            </div>
            <div className="flex items-center justify-between p-4 rounded-xl bg-red-500/5 border border-red-500/10">
              <div>
                <p className="text-white font-semibold text-sm">Purge Rejected Projects</p>
                <p className="text-gray-600 text-xs mt-0.5">Permanently remove all rejected projects</p>
              </div>
              <button className="px-4 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold hover:bg-red-500/20 transition-colors">
                Purge
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Save Button */}
      <motion.div
        className="mt-8 flex justify-end"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <button
          onClick={handleSave}
          className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold text-sm transition-all ${
            saved
              ? "bg-green-500/20 text-green-400 border border-green-500/30"
              : "bg-gradient-to-r from-[var(--color-neon-purple)] to-[var(--color-neon-blue)] text-white hover:opacity-90 shadow-[0_0_20px_rgba(176,38,255,0.3)]"
          }`}
        >
          {saved ? (
            <><CheckCircle className="w-4 h-4" /> Settings Saved!</>
          ) : (
            <><Save className="w-4 h-4" /> Save All Settings</>
          )}
        </button>
      </motion.div>
    </div>
  );
}
