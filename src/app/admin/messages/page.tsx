"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Mail, Phone, Calendar, Trash2, CheckCircle, AlertTriangle, Eye, X, Filter, Search, Reply } from "lucide-react";
import { getContactMessages, updateContactMessageStatus, deleteContactMessage, ContactMessage } from "@/lib/data/contact";
import { Button } from "@/components/ui/Button";

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<ContactMessage["status"] | "all">("all");
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  useEffect(() => {
    setMessages(getContactMessages().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }, []);

  const stats = useMemo(() => {
    return {
      total: messages.length,
      new: messages.filter(m => m.status === "new").length,
      resolved: messages.filter(m => m.status === "resolved").length,
    };
  }, [messages]);

  const filteredMessages = useMemo(() => {
    return messages.filter(m => {
      const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            m.subject.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === "all" || m.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [messages, searchTerm, filterStatus]);

  const handleStatusChange = (id: string, status: ContactMessage["status"]) => {
    if (updateContactMessageStatus(id, status)) {
      setMessages(messages.map(m => m.id === id ? { ...m, status } : m));
      if (selectedMessage?.id === id) {
        setSelectedMessage({ ...selectedMessage, status });
      }
    }
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this message?")) {
      if (deleteContactMessage(id)) {
        setMessages(messages.filter(m => m.id !== id));
        if (selectedMessage?.id === id) setSelectedMessage(null);
      }
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-[var(--color-neon-blue)]" />
            Contact Messages
          </h1>
          <p className="text-gray-400 text-sm mt-1">Manage inquiries and support requests from users.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white/5 border border-white/10 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">Total Messages</span>
            <Mail className="w-5 h-5 text-gray-400" />
          </div>
          <p className="text-3xl font-bold text-white">{stats.total}</p>
        </div>
        <div className="bg-[var(--color-neon-blue)]/5 border border-[var(--color-neon-blue)]/20 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[var(--color-neon-blue)] text-sm font-semibold">New / Unread</span>
            <AlertTriangle className="w-5 h-5 text-[var(--color-neon-blue)]" />
          </div>
          <p className="text-3xl font-bold text-white">{stats.new}</p>
        </div>
        <div className="bg-green-500/5 border border-green-500/20 rounded-xl p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-green-400 text-sm font-semibold">Resolved</span>
            <CheckCircle className="w-5 h-5 text-green-400" />
          </div>
          <p className="text-3xl font-bold text-white">{stats.resolved}</p>
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden flex flex-col md:flex-row min-h-[600px]">
        {/* Sidebar List */}
        <div className={`w-full md:w-1/3 border-r border-white/10 flex flex-col ${selectedMessage ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-white/10 bg-black/20 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search messages..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-[var(--color-neon-blue)]"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value as any)}
                className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[var(--color-neon-blue)] flex-1"
              >
                <option value="all">All Status</option>
                <option value="new">New</option>
                <option value="read">Read</option>
                <option value="resolved">Resolved</option>
                <option value="spam">Spam</option>
              </select>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto overflow-x-hidden p-2 space-y-1">
            {filteredMessages.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-sm">
                No messages found.
              </div>
            ) : (
              filteredMessages.map(msg => (
                <button
                  key={msg.id}
                  onClick={() => {
                    setSelectedMessage(msg);
                    if (msg.status === "new") handleStatusChange(msg.id, "read");
                  }}
                  className={`w-full text-left p-4 rounded-xl transition-all border ${
                    selectedMessage?.id === msg.id 
                      ? 'bg-[var(--color-neon-blue)]/10 border-[var(--color-neon-blue)]/30' 
                      : 'bg-transparent border-transparent hover:bg-white/5'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className={`font-semibold truncate pr-2 ${msg.status === 'new' ? 'text-white' : 'text-gray-300'}`}>
                      {msg.name}
                    </span>
                    <span className="text-[10px] text-gray-500 whitespace-nowrap">
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className={`text-xs truncate mb-2 ${msg.status === 'new' ? 'text-gray-300 font-medium' : 'text-gray-500'}`}>
                    {msg.subject}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold tracking-wider ${
                      msg.status === 'new' ? 'bg-[var(--color-neon-blue)]/20 text-[var(--color-neon-blue)]' :
                      msg.status === 'resolved' ? 'bg-green-500/20 text-green-400' :
                      msg.status === 'spam' ? 'bg-red-500/20 text-red-400' :
                      'bg-gray-500/20 text-gray-400'
                    }`}>
                      {msg.status}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Message Detail View */}
        <div className={`w-full md:w-2/3 flex flex-col bg-black/10 ${!selectedMessage ? 'hidden md:flex items-center justify-center' : 'flex'}`}>
          {!selectedMessage ? (
            <div className="text-center text-gray-500">
              <Mail className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>Select a message to view details</p>
            </div>
          ) : (
            <>
              {/* Detail Header */}
              <div className="p-6 border-b border-white/10 bg-black/20 flex flex-wrap gap-4 justify-between items-start">
                <div className="flex gap-4">
                  <button onClick={() => setSelectedMessage(null)} className="md:hidden text-gray-400 hover:text-white mt-1">
                    <X className="w-5 h-5" />
                  </button>
                  <div>
                    <h2 className="text-xl font-bold text-white mb-1">{selectedMessage.subject}</h2>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <span className="text-white font-medium">{selectedMessage.name}</span>
                      <span>&lt;{selectedMessage.email}&gt;</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Calendar className="w-3 h-3" />
                  {new Date(selectedMessage.createdAt).toLocaleString()}
                </div>
              </div>

              {/* Message Body */}
              <div className="flex-1 p-6 overflow-y-auto space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedMessage.phone && (
                    <div className="p-4 bg-white/5 border border-white/10 rounded-xl flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                        <Phone className="w-4 h-4 text-green-400" />
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-500 uppercase font-bold">Phone</p>
                        <p className="text-sm text-white">{selectedMessage.phone}</p>
                      </div>
                    </div>
                  )}
                  {selectedMessage.projectRef && (
                    <div className="p-4 bg-white/5 border border-white/10 rounded-xl flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[var(--color-neon-purple)]/10 flex items-center justify-center">
                        <Eye className="w-4 h-4 text-[var(--color-neon-purple)]" />
                      </div>
                      <div>
                        <p className="text-[10px] text-gray-500 uppercase font-bold">Project Ref</p>
                        <p className="text-sm text-[var(--color-neon-purple)]">{selectedMessage.projectRef}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6 shadow-inner whitespace-pre-wrap text-gray-300 text-sm leading-relaxed">
                  {selectedMessage.message}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-4 border-t border-white/10 bg-black/40 flex flex-wrap gap-3 items-center justify-between">
                <div className="flex gap-2">
                  <a href={`mailto:${selectedMessage.email}?subject=Re: ${selectedMessage.subject}`} className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[var(--color-neon-blue)]/20 border border-[var(--color-neon-blue)]/40 text-[var(--color-neon-blue)] text-sm font-semibold hover:bg-[var(--color-neon-blue)]/30 transition-colors">
                    <Reply className="w-4 h-4" />
                    Reply
                  </a>
                  {selectedMessage.status !== "resolved" && (
                    <button 
                      onClick={() => handleStatusChange(selectedMessage.id, "resolved")}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 text-sm font-semibold hover:bg-green-500/20 transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Mark Resolved
                    </button>
                  )}
                  {selectedMessage.status !== "spam" && (
                    <button 
                      onClick={() => handleStatusChange(selectedMessage.id, "spam")}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-orange-500/10 border border-orange-500/30 text-orange-400 text-sm font-semibold hover:bg-orange-500/20 transition-colors"
                    >
                      <AlertTriangle className="w-4 h-4" />
                      Spam
                    </button>
                  )}
                </div>
                <button 
                  onClick={() => handleDelete(selectedMessage.id)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-semibold hover:bg-red-500/20 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
