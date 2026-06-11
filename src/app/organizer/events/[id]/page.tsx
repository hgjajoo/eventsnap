"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import {
    ArrowLeft,
    Users,
    ImageIcon,
    HardDrive,
    Upload,
    Loader2,
    CheckCircle,
    X,
    Cpu,
    FolderUp,
    Pencil,
    Check,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Copy,
} from "lucide-react";
import ThemedDatePicker from "@/components/custom/ThemedDatePicker";
import Link from "next/link";
import { useUpload } from "@/components/providers/UploadProvider";

interface EventData {
    id: string;
    name: string;
    code: string;
    date?: string;
    description?: string;
    photo_count: number;
    total_size_mb: number;
    attendeesAccessed: any[];
}

export default function EventDetailsPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const params = useParams();
    const eventId = params.id as string;

    const [event, setEvent] = useState<EventData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [files, setFiles] = useState<File[]>([]);
    const [dragActive, setDragActive] = useState(false);
    const [encodedCount, setEncodedCount] = useState<number | null>(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editedName, setEditedName] = useState("");
    const [editedDate, setEditedDate] = useState("");
    const [editedDescription, setEditedDescription] = useState("");
    const [isSavingName, setIsSavingName] = useState(false);
    const [copiedCode, setCopiedCode] = useState(false);

    // Global Direct S3 Upload State
    const { isUploading, phase, progress, encodeProgress, statusMessage, startUpload, startEncodingPoll, uploadingEventId, imageCount, cancelUpload } = useUpload();

    const fetchEvent = useCallback(async () => {
        try {
            const res = await fetch(`/api/events/${eventId}`);
            const data = await res.json();
            if (data.success) {
                setEvent(data.event);
                setEditedName(data.event.name);
                setEditedDate(data.event.date ? new Date(data.event.date).toISOString().split('T')[0] : "");
                setEditedDescription(data.event.description || "");

                // Also fetch encoding count in the same load cycle
                try {
                    const countRes = await fetch(`/api/encode/count?eventId=${data.event.id}`);
                    const countData = await countRes.json();
                    if (countData.success) setEncodedCount(countData.encoded_count);
                } catch { /* encoding count is optional */ }
            } else {
                setError(data.err || "Failed to load event");
            }
        } catch {
            setError("Failed to load event");
        } finally {
            setLoading(false);
        }
    }, [eventId]);

    const reconcileStorage = useCallback(async () => {
        if (!eventId) return;
        try {
            const res = await fetch(`/api/events/${eventId}/reconcile`, { method: "POST" });
            const data = await res.json();
            if (data.success) {
                setEvent(prev => prev ? {
                    ...prev,
                    photo_count: data.photo_count,
                    total_size_mb: data.total_size_mb
                } : null);
            }
        } catch (err) {
            console.error("Auto-reconciliation failed", err);
        }
    }, [eventId]);

    const handleSaveName = async () => {
        // Check if anything actually changed
        const nameChanged = editedName.trim() !== event?.name;
        const dateChanged = (editedDate || null) !== (event?.date || null);
        const descChanged = (editedDescription.trim() || null) !== (event?.description || null);

        if (!nameChanged && !dateChanged && !descChanged) {
            setShowEditModal(false);
            return;
        }

        // Required fields
        if (!editedName.trim() || !editedDate.trim()) {
            setError("Event name and date are required");
            return;
        }

        // Validate name length
        if (editedName.trim().length < 2 || editedName.trim().length > 100) {
            setError("Event name must be between 2 and 100 characters");
            return;
        }

        setIsSavingName(true);
        try {
            const res = await fetch(`/api/events/${eventId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    name: editedName.trim(),
                    date: editedDate || null,
                    description: editedDescription.trim() || null
                }),
            });
            const data = await res.json();
            if (data.success) {
                // Update full event object to sync UI immediately
                setEvent(prev => prev ? { 
                    ...prev, 
                    name: data.event.name,
                    date: data.event.date,
                    description: data.event.description
                } : null);
                setShowEditModal(false);
            } else {
                setError(data.err || "Failed to update event details");
            }
        } catch {
            setError("Network error updating event details");
        } finally {
            setIsSavingName(false);
        }
    };

    const handleCopyCode = async () => {
        if (!event?.code) return;
        try {
            await navigator.clipboard.writeText(event.code);
            setCopiedCode(true);
            setTimeout(() => setCopiedCode(false), 2000);
        } catch (err) {
            console.error("Failed to copy:", err);
        }
    };

    // Re-fetch encoding count when encoding phase changes
    useEffect(() => {
        const isActiveUpload = uploadingEventId === event?.id && phase === "uploading";
        if (!event?.id || isActiveUpload) return;
        if (phase === "done") {
            fetch(`/api/encode/count?eventId=${event.id}`)
                .then(res => res.json())
                .then(data => { if (data.success) setEncodedCount(data.encoded_count); })
                .catch(() => { });
        }
    }, [event?.id, phase]);

    useEffect(() => {
        if (session) {
            fetchEvent();
            reconcileStorage();
        }
    }, [session, fetchEvent, reconcileStorage]);

    // Poll Supabase every 10s while uploading to this event so stats update live
    useEffect(() => {
        if (!isUploading || uploadingEventId !== eventId) return;
        const interval = setInterval(() => {
            fetchEvent();
        }, 2000);
        return () => clearInterval(interval);
    }, [isUploading, uploadingEventId, eventId, fetchEvent]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            // Filter only true images matching our Python backend list
            const validFiles = Array.from(e.target.files).filter(f =>
                !f.name.startsWith("._") && !f.name.startsWith("__MACOSX") &&
                (f.type.startsWith("image/") || f.name.match(/\.(jpg|jpeg|png|webp|bmp|tiff)$/i))
            );
            setFiles(prev => [...prev, ...validFiles]);
        }
    };

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            const validFiles = Array.from(e.dataTransfer.files).filter(f =>
                !f.name.startsWith("._") && !f.name.startsWith("__MACOSX") &&
                (f.type.startsWith("image/") || f.name.match(/\.(jpg|jpeg|png|webp|bmp|tiff)$/i))
            );
            setFiles(prev => [...prev, ...validFiles]);
        }
    };

    // startS3Upload has been moved to UploadProvider so it persists globally

    const triggerBackendEncoding = async () => {
        if (!event) return;
        try {
            const res = await fetch("/api/encode", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ eventId: event.id }),
            });

            const data = await res.json();

            if (data.success && data.task_id) {
                // Start tracking the Celery task in the global upload widget
                startEncodingPoll(data.task_id, event.id);
            } else {
                setError(data.err || "Failed to trigger encoding.");
            }
        } catch (e: any) {
            setError(e.message || "Failed to contact encoding server.");
        }
    };

    if (!session || loading) {
        return (
            <div className="h-[calc(100vh-3.5rem)]">
                <div className="max-w-6xl mx-auto px-5 py-6 h-full flex flex-col animate-pulse">
                    <div className="h-4 w-20 bg-white/5 rounded mb-4" />
                    <div className="flex flex-col md:flex-row md:items-center gap-4 mb-5">
                        <div className="flex-1 space-y-2">
                            <div className="h-7 w-40 bg-white/10 rounded-lg" />
                            <div className="h-3 w-52 bg-white/5 rounded" />
                        </div>
                        <div className="flex gap-2">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="glass rounded-xl p-3 w-[100px] space-y-2">
                                    <div className="h-3 w-8 bg-white/5 rounded" />
                                    <div className="h-6 w-10 bg-white/10 rounded" />
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-5 flex-1 min-h-0">
                        {[1, 2].map(i => (
                            <div key={i} className="glass rounded-2xl p-5 flex flex-col gap-3">
                                <div className="h-5 w-36 bg-white/10 rounded" />
                                <div className="h-3 w-48 bg-white/5 rounded" />
                                <div className="flex-1 rounded-xl bg-white/[0.02] flex items-center justify-center">
                                    <div className="w-12 h-12 rounded-full bg-white/5" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (error && !event) {
        return (
            <div className="h-[calc(100vh-3.5rem)] flex items-center justify-center px-5">
                <div className="max-w-sm w-full rounded-2xl bg-red-500/[0.06] border border-red-500/20 shadow-[0_8px_32px_rgba(0,0,0,0.4)] backdrop-blur-2xl p-8 text-center">
                    <p className="text-red-400 mb-4">{error}</p>
                    <Link href="/organizer/dashboard" className="btn-primary inline-flex">Go Back</Link>
                </div>
            </div>
        );
    }

    const photoCount = uploadingEventId === event?.id && (phase === "uploading" || phase === "encoding") && imageCount > 0
        ? imageCount
        : (event?.photo_count || 0);

    return (
        <div className="min-h-[calc(100vh-3.5rem)] lg:h-[calc(100vh-3.5rem)] lg:overflow-hidden relative overflow-hidden bg-transparent">
            {/* Ambient Background Orbs */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] orb orb-1 opacity-20" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] orb orb-2 opacity-10" />

            <div className="relative max-w-6xl mx-auto px-6 py-6 h-full flex flex-col gap-6 z-10">

                {/* ── Top Navigation ── */}
                <div className="flex items-center justify-between animate-fade-in">
                    <Link href="/organizer/dashboard"
                        className="group inline-flex items-center gap-2 text-[13px] font-bold transition-all"
                        style={{ color: "var(--foreground-muted)" }}
                    >
                        <div className="p-1.5 rounded-lg bg-white/5 border border-white/5 group-hover:border-white/10 group-hover:bg-white/10 transition-all">
                            <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
                        </div>
                        <span className="group-hover:text-[var(--foreground)]">Back to Events</span>
                    </Link>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2 text-red-400 text-[12px] font-bold flex items-center gap-3 backdrop-blur-sm shadow-lg animate-slide-up">
                            <span className="flex h-2 w-2 rounded-full bg-red-500" />
                            {error}
                            <button onClick={() => setError("")} className="hover:text-red-300 transition p-1"><X size={14} /></button>
                        </div>
                    )}
                </div>

                {/* ── Header Control Center ── */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-4 border-b border-white/5 animate-slide-up">
                    <div className="flex-1 min-w-0 space-y-4">
                        <div className="group/header space-y-3.5">
                            <div className="flex items-center gap-4">
                                <h1 className="text-4xl lg:text-5xl font-black tracking-tight leading-none cursor-pointer group-hover/header:text-sky-400 whitespace-nowrap overflow-hidden text-ellipsis transition-colors pb-1" 
                                    onClick={() => setShowEditModal(true)}
                                    style={{ color: "var(--foreground)", filter: "drop-shadow(0 2px 10px rgba(0,0,0,0.1))" }}>
                                    {event?.name}
                                </h1>
                                <button 
                                    onClick={() => setShowEditModal(true)}
                                    className="opacity-0 group-hover/header:opacity-100 p-2 rounded-xl bg-white/5 border border-white/5 text-white/50 hover:text-sky-400 hover:bg-white/10 transition-all shrink-0"
                                >
                                    <Pencil size={18} />
                                </button>
                            </div>

                            <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-xl font-mono text-[13px] font-black group/code relative"
                                style={{ background: "var(--glass-bg-accent)", color: "var(--accent)", border: "1px solid var(--glass-border)", boxShadow: "0 0 15px rgba(56,189,248,0.1)" }}>
                                <span className="opacity-40 tracking-tighter mr-1 text-[9px] uppercase">Event ID</span>
                                {event?.code}
                                <button 
                                    onClick={handleCopyCode}
                                    className="ml-1 p-1 rounded-md hover:bg-white/10 transition-colors"
                                    title="Copy Event Code"
                                >
                                    {copiedCode ? (
                                        <Check size={12} className="text-emerald-400" />
                                    ) : (
                                        <Copy size={12} className="opacity-40 group-hover/code:opacity-100 transition-opacity" />
                                    )}
                                </button>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/5 border border-emerald-500/10">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                <p className="text-[13px] font-bold tracking-tight" style={{ color: "var(--foreground-sub)" }}>Live & Active</p>
                            </div>
                            <p className="text-[13px] font-medium opacity-50 max-w-xs" style={{ color: "var(--foreground)" }}>
                                Manage your media assets and refine AI recognition accuracy.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col items-end gap-4 shrink-0">
                        {/* Primary Action - Repositioned above stats */}
                        {(event?.photo_count || 0) > 0 && phase !== "uploading" && phase !== "encoding" && encodedCount !== null && encodedCount < (event?.photo_count || 0) && (
                            <button onClick={triggerBackendEncoding}
                                className="group relative btn-primary px-10 py-4 flex items-center gap-4 text-[16px] font-black shadow-[0_15px_35px_-10px_rgba(56,189,248,0.4)] hover:scale-[1.03] active:scale-[0.97] transition-all overflow-hidden"
                                style={{ background: "linear-gradient(135deg, #0ea5e9, #3b82f6)" }}>
                                <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out skew-x-[-20deg]" />
                                <Cpu size={22} className="group-hover:rotate-12 transition-transform" />
                                Run AI Analysis
                            </button>
                        )}

                        {/* Stats Cluster */}
                        <div className="flex flex-wrap items-center gap-3 justify-end">
                            {[
                                { label: "Photos", value: photoCount.toLocaleString(), icon: <ImageIcon size={15} />, color: "#38bdf8" },
                                { label: "Index", value: encodedCount !== null ? encodedCount.toLocaleString() : "—", icon: <Cpu size={15} />, color: "#818cf8" },
                                { label: "Users", value: event?.attendeesAccessed?.length || 0, icon: <Users size={15} />, color: "#10b981" },
                                { label: "Data", value: `${(event?.total_size_mb || 0).toFixed(1)} MB`, icon: <HardDrive size={15} />, color: "#fbbf24" },
                            ].map((stat, i) => (
                                <div key={i} className="glass-card group rounded-3xl px-5 py-3.5 flex items-center gap-4 min-w-[110px] border border-white/5 hover:border-white/20 transition-all duration-300 hover:shadow-2xl">
                                    <div className="p-2.5 rounded-2xl bg-white/5 group-hover:scale-110 transition-transform" style={{ color: stat.color }}>
                                        {stat.icon}
                                    </div>
                                    <div>
                                        <p className="text-[9px] uppercase tracking-[0.2em] font-black opacity-40 mb-1" style={{ color: "var(--foreground)" }}>{stat.label}</p>
                                        <p className="text-[17px] font-black tabular-nums leading-none" style={{ color: "var(--foreground)" }}>{stat.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── Main Workspace ── */}
                <div className="flex-1 min-h-0 flex flex-col animate-slide-up" style={{ animationDelay: "150ms" }}>
                    <div className="glass-card rounded-[32px] p-8 flex flex-col gap-8 relative overflow-hidden flex-1 shadow-2xl">
                        {/* Interactive Backdrop */}
                        <div className="absolute top-0 inset-x-0 h-[100px] bg-gradient-to-b from-sky-500/5 to-transparent pointer-events-none" />
                        <div className="absolute -right-20 -top-20 w-80 h-80 bg-sky-500/5 blur-[100px] pointer-events-none" />

                        {/* Section Bar */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl flex items-center justify-center relative shadow-lg overflow-hidden" 
                                    style={{ background: "linear-gradient(135deg, rgba(56,189,248,0.2), rgba(37,99,235,0.1))" }}>
                                    <div className="absolute inset-0 animate-shimmer" />
                                    <Upload size={24} style={{ color: "var(--accent)" }} />
                                </div>
                                <div className="space-y-1">
                                    <h2 className="text-xl font-black tracking-tight" style={{ color: "var(--foreground)" }}>Storage Pipeline</h2>
                                    <p className="text-[13px] font-medium opacity-50" style={{ color: "var(--foreground)" }}>Drag event folders directly into the cloud processing hub.</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                 {encodedCount !== null && encodedCount >= (event?.photo_count || 0) && (event?.photo_count || 0) > 0 && phase !== "uploading" && phase !== "encoding" && (
                                    <div className="group flex items-center gap-3 px-5 py-2.5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-[12px] font-black shadow-inner overflow-hidden relative">
                                        <div className="absolute inset-0 bg-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        <CheckCircle size={16} className="relative z-10" />
                                        <span className="relative z-10 uppercase tracking-widest">System Ready</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Active Workspace Area */}
                        <div className="flex-1 flex flex-col min-h-0 gap-6 relative">
                            <div
                                onDragEnter={handleDrag} onDragOver={handleDrag} onDragLeave={handleDrag} onDrop={handleDrop}
                                onClick={() => phase !== "uploading" && phase !== "encoding" && document.getElementById("folderInput")?.click()}
                                className={`flex-1 rounded-[40px] flex flex-col items-center justify-center text-center transition-all duration-700 cursor-pointer relative group overflow-hidden border-2
                                    ${dragActive ? "border-sky-400 bg-sky-400/10 scale-[0.99]" : "border-dashed border-white/10 hover:border-white/20 bg-white/[0.02] hover:bg-white/[0.04]"}`}
                            >
                                {/* Static Portal Ring (Hidden during active phases) */}
                                {phase !== "uploading" && phase !== "encoding" && (
                                    <div className="absolute inset-0 pointer-events-none">
                                        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full border border-white/5 transition-all duration-1000 ${dragActive ? "scale-110 opacity-30" : "scale-100 opacity-10"}`} />
                                        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] rounded-full border border-white/5 transition-all duration-700 ${dragActive ? "scale-125 opacity-20" : "scale-100 opacity-5"}`} />
                                    </div>
                                )}

                                <input id="folderInput" type="file" multiple accept="image/jpeg, image/png, image/webp"
                                    // @ts-ignore
                                    webkitdirectory="true" directory="true" className="hidden" onChange={handleFileChange} />

                                {phase === "uploading" && uploadingEventId === event?.id ? (
                                    <div className="w-full max-w-2xl px-12 space-y-12 animate-fade-in">
                                        <div className="flex justify-between items-end gap-10">
                                            <div className="space-y-4">
                                                <div className="flex items-baseline gap-2">
                                                    <span className="text-8xl font-black tabular-nums tracking-tighter" style={{ color: "var(--foreground)" }}>{progress}</span>
                                                    <span className="text-2xl font-black opacity-30" style={{ color: "var(--foreground)" }}>%</span>
                                                </div>
                                                <div className="flex items-center gap-3 py-1.5 px-4 rounded-2xl bg-sky-500/10 border border-sky-500/20 w-fit animate-pulse-glow">
                                                    <div className="w-2 h-2 rounded-full bg-sky-400" />
                                                    <p className="text-[13px] font-black tracking-widest uppercase" style={{ color: "var(--accent)" }}>Transmitting Data...</p>
                                                </div>
                                            </div>
                                            <button onClick={e => { e.stopPropagation(); cancelUpload(); }}
                                                className="group px-8 py-3.5 rounded-2xl text-[12px] font-black uppercase tracking-[0.2em] transition-all border border-red-500/20 hover:bg-red-500/10 text-red-400/60 hover:text-red-400 hover:border-red-500/40">
                                                Abort Link
                                            </button>
                                        </div>
                                        <div className="space-y-6">
                                            <div className="h-5 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-800/40 p-[2px] border border-white/5 shadow-2xl relative">
                                                <div className="absolute inset-0 animate-shimmer opacity-30" />
                                                <div className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-sky-600 via-sky-400 to-indigo-400 relative z-10"
                                                    style={{ width: `${progress}%`, boxShadow: "0 0 40px rgba(56,189,248,0.6)" }}>
                                                    <div className="absolute inset-0 bg-white/20 animate-pulse" />
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between px-2">
                                                <p className="text-[12px] font-mono font-bold tracking-tight opacity-40 uppercase" style={{ color: "var(--foreground)" }}>System Output</p>
                                                <p className="text-[12px] font-mono font-bold tracking-tight" style={{ color: "var(--foreground)" }}>{statusMessage}</p>
                                            </div>
                                        </div>
                                    </div>
                                ) : phase === "encoding" && uploadingEventId === event?.id ? (
                                    <div className="w-full max-w-xl px-12 space-y-12 animate-fade-in overflow-hidden relative">
                                        {/* Visual Scan Effect */}
                                        <div className="absolute inset-x-0 top-0 h-1 bg-sky-400/20 blur-md animate-scanline pointer-events-none" />

                                        <div className="text-center space-y-6">
                                            <div className="w-32 h-32 rounded-[40px] flex items-center justify-center mx-auto relative group"
                                                style={{ background: "rgba(56,189,248,0.05)", border: "1px solid rgba(56,189,248,0.1)" }}>
                                                <div className="absolute inset-0 animate-spin-slow border-b-2 border-r-2 border-sky-400/20 rounded-[40px]" />
                                                <div className="absolute inset-4 animate-spin-slow [animation-direction:reverse] border-t-2 border-l-2 border-emerald-400/20 rounded-[30px]" />
                                                <Cpu size={48} style={{ color: "#38bdf8" }} className="animate-pulse relative z-10" />
                                            </div>
                                            <div className="space-y-2">
                                                <p className="text-3xl font-black tracking-tight uppercase" style={{ color: "#38bdf8" }}>Neural Indexing</p>
                                                <p className="text-[14px] font-bold opacity-40 uppercase tracking-widest" style={{ color: "var(--foreground)" }}>{statusMessage}</p>
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-end text-[12px] font-black uppercase tracking-[0.2em] mb-2 px-1">
                                                <span style={{ color: "var(--foreground-muted)" }}>Face Vectors Extraction</span>
                                                <span className="text-xl leading-none" style={{ color: "var(--foreground)" }}>{encodeProgress}%</span>
                                            </div>
                                            <div className="h-5 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-800/40 p-[2px] border border-white/5 shadow-2xl">
                                                <div className="h-full rounded-full transition-all duration-700 bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400"
                                                    style={{ width: `${encodeProgress}%`, boxShadow: "0 0 50px rgba(56,189,248,0.5)" }} />
                                            </div>
                                        </div>
                                    </div>
                                ) : !files.length ? (
                                    <div className="space-y-8 py-16 transition-all duration-700 group-hover:scale-105 relative z-10">
                                        <div className="w-28 h-28 rounded-[38px] flex items-center justify-center mx-auto transition-all duration-700 relative overflow-hidden"
                                            style={{ 
                                                background: dragActive ? "rgba(56,189,248,0.15)" : "rgba(255,255,255,0.03)", 
                                                border: `1px solid ${dragActive ? "#38bdf8" : "var(--glass-border)"}`, 
                                                boxShadow: dragActive ? "0 0 50px rgba(56,189,248,0.2)" : "none" 
                                            }}>
                                            <div className={`absolute inset-0 bg-sky-400/20 transition-opacity duration-700 ${dragActive ? "opacity-100" : "opacity-0"}`} />
                                            <FolderUp size={44} style={{ color: dragActive ? "#38bdf8" : "var(--foreground-sub)" }} className="relative z-10" />
                                        </div>
                                        <div className="space-y-3">
                                            <p className="text-3xl font-black tracking-tighter" style={{ color: "var(--foreground)" }}>
                                                {dragActive ? "Drop to initialize" : "Initialize Asset Portal"}
                                            </p>
                                            <p className="text-[15px] font-medium opacity-40 max-w-sm mx-auto" style={{ color: "var(--foreground)" }}>Click or drop to queue image directories for processing.</p>
                                        </div>
                                        {!dragActive && (
                                            <div className="mt-8 flex flex-wrap justify-center gap-3 opacity-20 grayscale group-hover:grayscale-0 group-hover:opacity-60 transition-all duration-700">
                                                <span className="text-[11px] font-black px-4 py-1.5 rounded-xl bg-white/5 border border-white/10 uppercase tracking-widest">JPG</span>
                                                <span className="text-[11px] font-black px-4 py-1.5 rounded-xl bg-white/5 border border-white/10 uppercase tracking-widest">PNG</span>
                                                <span className="text-[11px] font-black px-4 py-1.5 rounded-xl bg-white/5 border border-white/10 uppercase tracking-widest">WEBP</span>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="space-y-8 py-16 animate-fade-in relative z-10">
                                        <div className="w-28 h-28 rounded-[38px] flex items-center justify-center mx-auto relative shadow-2xl"
                                            style={{ background: "rgba(56,189,248,0.10)", border: "1px solid rgba(56,189,248,0.25)", boxShadow: "0 0 50px rgba(56,189,248,0.15)" }}>
                                            <div className="absolute inset-0 animate-pulse-glow rounded-[38px]" />
                                            <ImageIcon size={44} style={{ color: "#38bdf8" }} className="relative z-10" />
                                        </div>
                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-4xl font-black tracking-tighter" style={{ color: "var(--foreground)" }}>{files.length.toLocaleString()} Ready</p>
                                                <p className="text-[14px] font-bold opacity-40 uppercase tracking-widest mt-1" style={{ color: "var(--foreground)" }}>Assets Queued for Sync</p>
                                            </div>
                                            <button onClick={e => { e.stopPropagation(); setFiles([]); }}
                                                className="group text-[12px] mt-4 font-black uppercase tracking-[0.2em] px-6 py-2 rounded-2xl border border-red-500/20 text-red-400/50 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/40 transition-all duration-300"
                                            >Discard Queue</button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Active Processing Trigger */}
                            {files.length > 0 && phase !== "uploading" && phase !== "encoding" && (
                                <div className="animate-slide-up">
                                    <button onClick={() => startUpload(files, event!)} 
                                        className="group relative w-full py-5 rounded-[24px] flex items-center justify-center gap-4 text-[18px] font-black shadow-[0_20px_40px_-15px_rgba(56,189,248,0.4)] transition-all hover:scale-[1.01] active:scale-[0.99] overflow-hidden"
                                        style={{ background: "linear-gradient(135deg, #0ea5e9, #3b82f6)", border: "1px solid rgba(255,255,255,0.1)" }}>
                                        <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out skew-x-[-20deg]" />
                                        <Upload size={22} className="group-hover:-translate-y-1 transition-transform" />
                                        Initiate Batch Synchronization
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Edit Event Modal ── */}
            {showEditModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center px-6 animate-fade-in">
                    {/* Backdrop */}
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => !isSavingName && setShowEditModal(false)} />
                    
                    {/* Modal Content */}
                    <div className="relative w-full max-w-lg bg-[#0a0a0b] rounded-[32px] p-8 border border-white/10 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.8)] animate-slide-up">
                        {/* Subtle premium gradient overlay */}
                        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
                        
                        {/* Decorative background glow (reduced) */}
                        <div className="absolute top-[-20%] right-[-20%] w-[60%] h-[60%] bg-sky-500/[0.05] blur-[80px] rounded-full pointer-events-none" />
                        
                        <div className="relative z-10 flex flex-col gap-6">
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <h2 className="text-2xl font-black tracking-tight text-[var(--foreground)]">Edit Event Details</h2>
                                    <p className="text-[13px] font-bold opacity-40 uppercase tracking-widest text-[var(--foreground)]">Identify your experience</p>
                                </div>
                                <button 
                                    onClick={() => setShowEditModal(false)}
                                    className="p-2 rounded-xl hover:bg-white/5 text-white/30 hover:text-white/60 transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-black uppercase tracking-[0.2em] opacity-40 ml-1" style={{ color: "var(--foreground)" }}>Event Name *</label>
                                    <input
                                        type="text"
                                        value={editedName}
                                        onChange={(e) => setEditedName(e.target.value)}
                                        placeholder="Enter event name..."
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-[16px] font-bold text-[var(--foreground)] outline-none focus:border-sky-500/50 focus:bg-white/[0.08] transition-all placeholder:opacity-20"
                                    />
                                </div>

                                <div className="space-y-1.5 text-white">
                                    <ThemedDatePicker 
                                        label="Event Date *"
                                        value={editedDate}
                                        onChange={(val) => setEditedDate(val)}
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-black uppercase tracking-[0.2em] opacity-40 ml-1" style={{ color: "var(--foreground)" }}>Description</label>
                                    <textarea
                                        value={editedDescription}
                                        onChange={(e) => setEditedDescription(e.target.value)}
                                        placeholder="Add a brief description..."
                                        rows={3}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-[16px] font-medium text-[var(--foreground)] outline-none focus:border-sky-500/50 focus:bg-white/[0.08] transition-all placeholder:opacity-20 resize-none"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-3 mt-4">
                                <button 
                                    onClick={() => setShowEditModal(false)}
                                    disabled={isSavingName}
                                    className="flex-1 py-4 rounded-2xl text-[14px] font-black uppercase tracking-widest border border-white/5 text-white/40 hover:bg-white/5 hover:text-white/60 transition-all"
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={handleSaveName}
                                    disabled={isSavingName}
                                    className="flex-[2] py-4 rounded-2xl text-[14px] font-black uppercase tracking-widest bg-sky-500 text-white shadow-lg shadow-sky-500/20 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:scale-100 transition-all flex items-center justify-center gap-2"
                                >
                                    {isSavingName ? (
                                        <>
                                            <Loader2 size={18} className="animate-spin" />
                                            Saving Changes
                                        </>
                                    ) : (
                                        <>
                                            <Check size={18} />
                                            Update Event Details
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

