"use client";

import React, { useState } from "react";
import { Sun, Moon, ScanFace, Download, Zap, Shield, Camera, ArrowRight, Star, Users, Image as ImageIcon } from "lucide-react";

/* ─── Theme Definitions ─────────────────────────────────────────────── */
const themes = {
    dark: {
        name: "Night Event",
        label: "🌙 Night Event (Dark)",
        bg: "#0A0F1A",
        orb1: "rgba(56, 189, 248, 0.11)",   // sky blue — same as light mode
        orb2: "rgba(250, 204, 21, 0.08)",   // sunshine yellow — same as light mode
        orb3: "rgba(52, 211, 153, 0.07)",   // fresh mint — same as light mode
        glass: "rgba(255,255,255,0.04)",
        glassBorder: "rgba(255,255,255,0.08)",
        glassShadow: "0 8px 40px rgba(0,0,0,0.55)",
        cardBg: "rgba(255,255,255,0.05)",
        cardBorder: "rgba(255,255,255,0.07)",
        text: "#f1f5f9",
        textSub: "rgba(241,245,249,0.48)",
        textMuted: "rgba(241,245,249,0.26)",
        btnBg: "#38bdf8",
        btnText: "#0a0f1a",
        badgeBg: "rgba(56,189,248,0.1)",
        badgeBorder: "rgba(56,189,248,0.2)",
        badgeText: "#7dd3fc",
        accentText: "#7dd3fc",
        toggleBg: "rgba(255,255,255,0.06)",
        toggleBorder: "rgba(255,255,255,0.1)",
        inputBg: "rgba(255,255,255,0.04)",
        inputBorder: "rgba(255,255,255,0.08)",
        navBg: "rgba(10,15,26,0.88)",
        statsBg: "rgba(255,255,255,0.03)",
    },
    light: {
        name: "Daylight Open Air",
        label: "☀️ Daylight Open Air (Light)",
        bg: "#F0F7FF",
        orb1: "rgba(186, 230, 253, 0.7)",   // sky blue
        orb2: "rgba(254, 240, 138, 0.5)",   // sunshine yellow
        orb3: "rgba(167, 243, 208, 0.45)",  // fresh mint
        glass: "rgba(255,255,255,0.75)",
        glassBorder: "rgba(0,0,0,0.08)",
        glassShadow: "0 4px 32px rgba(0,0,0,0.08)",
        cardBg: "rgba(255,255,255,0.8)",
        cardBorder: "rgba(0,0,0,0.06)",
        text: "#0f172a",
        textSub: "rgba(15,23,42,0.55)",
        textMuted: "rgba(15,23,42,0.35)",
        btnBg: "#0ea5e9",
        btnText: "#ffffff",
        badgeBg: "rgba(14,165,233,0.08)",
        badgeBorder: "rgba(14,165,233,0.2)",
        badgeText: "#0369a1",
        accentText: "#0369a1",
        toggleBg: "rgba(0,0,0,0.04)",
        toggleBorder: "rgba(0,0,0,0.1)",
        inputBg: "rgba(255,255,255,0.9)",
        inputBorder: "rgba(0,0,0,0.1)",
        navBg: "rgba(240,247,255,0.88)",
        statsBg: "rgba(255,255,255,0.6)",
    },
};

const mockEvents = [
    { name: "TechConf 2024", photos: "2,487", date: "Nov 12", status: "Active", matched: 34 },
    { name: "Vogue Gala Night", photos: "5,109", date: "Nov 15", status: "Done", matched: 217 },
    { name: "Rooftop Sunset Run", photos: "892", date: "Nov 20", status: "Active", matched: 12 },
];

const features = [
    { icon: ScanFace, title: "AI Face Recognition", desc: "Matches your face across thousands of event photos instantly." },
    { icon: Zap, title: "Instant Event Codes", desc: "6-character codes for organized photo management." },
    { icon: Download, title: "Personalized Downloads", desc: "Get all your event photos in one ZIP." },
    { icon: Shield, title: "Secure & Private", desc: "OAuth, rate-limited APIs, and role-based access." },
];

/* ─── Main Component ─────────────────────────────────────────────────── */
export default function ThemePreviewPage() {
    const [mode, setMode] = useState<"dark" | "light">("dark");
    const t = themes[mode];

    return (
        <div
            style={{ background: t.bg, minHeight: "100vh", fontFamily: "'Inter', system-ui, sans-serif", transition: "background 0.5s ease" }}
        >
            {/* ── Ambient Background Orbs ── */}
            <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
                <div style={{ position: "absolute", top: "-10%", left: "20%", width: 700, height: 700, borderRadius: "50%", background: t.orb1, filter: "blur(130px)", transition: "background 0.5s ease" }} />
                <div style={{ position: "absolute", top: "40%", right: "5%", width: 600, height: 600, borderRadius: "50%", background: t.orb2, filter: "blur(120px)", transition: "background 0.5s ease" }} />
                <div style={{ position: "absolute", bottom: "0%", left: "10%", width: 500, height: 500, borderRadius: "50%", background: t.orb3, filter: "blur(110px)", transition: "background 0.5s ease" }} />
                {/* Grid overlay */}
                <div style={{ position: "absolute", inset: 0, opacity: mode === "dark" ? 0.025 : 0.04, backgroundImage: "linear-gradient(rgba(0,0,0,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.15) 1px, transparent 1px)", backgroundSize: "56px 56px" }} />
            </div>

            {/* ── Nav ── */}
            <nav style={{ position: "sticky", top: 0, zIndex: 50, backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", background: t.navBg, borderBottom: `1px solid ${t.glassBorder}`, padding: "0 32px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all 0.5s ease" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Camera size={20} color={t.accentText} />
                    <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.02em", color: t.text }}>Eventsnap</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    {(["Events", "About", "Contact"] as const).map((item) => (
                        <span key={item} style={{ fontSize: 14, color: t.textSub, cursor: "pointer", fontWeight: 500 }}>{item}</span>
                    ))}
                    {/* Toggle */}
                    <button
                        onClick={() => setMode(mode === "dark" ? "light" : "dark")}
                        style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 24, background: t.toggleBg, border: `1px solid ${t.toggleBorder}`, color: t.text, cursor: "pointer", fontSize: 13, fontWeight: 600, transition: "all 0.3s ease", backdropFilter: "blur(8px)" }}
                    >
                        {mode === "dark" ? <Sun size={15} /> : <Moon size={15} />}
                        {mode === "dark" ? "Daylight" : "Prismatic"}
                    </button>
                    <button style={{ padding: "7px 18px", borderRadius: 12, background: t.btnBg, color: t.btnText, border: "none", fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 0.3s ease" }}>
                        Sign In
                    </button>
                </div>
            </nav>

            {/* ── Content ── */}
            <div style={{ position: "relative", zIndex: 10, maxWidth: 1100, margin: "0 auto", padding: "0 24px 80px" }}>

                {/* ── Hero ── */}
                <section style={{ textAlign: "center", padding: "96px 0 72px" }}>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 30, background: t.badgeBg, border: `1px solid ${t.badgeBorder}`, color: t.badgeText, fontSize: 13, fontWeight: 500, marginBottom: 28 }}>
                        <ScanFace size={14} />
                        AI-Powered Photo Matching
                    </div>
                    <h1 style={{ fontSize: "clamp(2.2rem, 5.5vw, 4.5rem)", fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1.08, color: t.text, marginBottom: 20 }}>
                        Find Your{" "}
                        <span style={{ background: mode === "dark" ? "linear-gradient(135deg, #7dd3fc, #a78bfa)" : "linear-gradient(135deg, #0ea5e9, #38bdf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Event Photos</span>
                        {" "}Instantly
                    </h1>
                    <p style={{ fontSize: 17, color: t.textSub, maxWidth: 480, margin: "0 auto 36px", lineHeight: 1.65 }}>
                        Upload event photos, share a code, and let attendees find their personalized shots using AI face recognition.
                    </p>
                    <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                        <button style={{ display: "flex", alignItems: "center", gap: 8, padding: "13px 28px", borderRadius: 14, background: t.btnBg, color: t.btnText, border: "none", fontSize: 15, fontWeight: 600, cursor: "pointer", transition: "all 0.2s ease" }}>
                            Get Started Free <ArrowRight size={16} />
                        </button>
                        <button style={{ padding: "13px 28px", borderRadius: 14, background: t.cardBg, color: t.text, border: `1px solid ${t.cardBorder}`, fontSize: 15, fontWeight: 500, cursor: "pointer", backdropFilter: "blur(12px)", transition: "all 0.2s ease" }}>
                            See How It Works
                        </button>
                    </div>
                </section>

                {/* ── Stats Row ── */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 56 }}>
                    {[{ label: "Events Hosted", value: "12,400+", icon: Camera }, { label: "Photos Matched", value: "2.8M+", icon: ScanFace }, { label: "Happy Attendees", value: "340K+", icon: Users }].map(({ label, value, icon: Icon }) => (
                        <div key={label} style={{ padding: "24px 28px", borderRadius: 18, background: t.statsBg, border: `1px solid ${t.glassBorder}`, backdropFilter: "blur(20px)", textAlign: "center", transition: "all 0.5s ease" }}>
                            <Icon size={22} color={t.accentText} style={{ marginBottom: 10 }} />
                            <div style={{ fontSize: 28, fontWeight: 800, color: t.text, letterSpacing: "-0.03em" }}>{value}</div>
                            <div style={{ fontSize: 13, color: t.textMuted, marginTop: 4 }}>{label}</div>
                        </div>
                    ))}
                </div>

                {/* ── Feature Grid ── */}
                <section style={{ marginBottom: 56 }}>
                    <h2 style={{ fontSize: "clamp(1.5rem, 3vw, 2.2rem)", fontWeight: 700, letterSpacing: "-0.025em", color: t.text, marginBottom: 8 }}>Everything You Need</h2>
                    <p style={{ fontSize: 15, color: t.textSub, marginBottom: 32 }}>Powerful tools for organizers and attendees alike.</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
                        {features.map(({ icon: Icon, title, desc }) => (
                            <div key={title} style={{ padding: "24px 28px", borderRadius: 18, background: t.glass, border: `1px solid ${t.glassBorder}`, boxShadow: t.glassShadow, backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", transition: "all 0.5s ease" }}>
                                <div style={{ width: 40, height: 40, borderRadius: 12, background: mode === "dark" ? "rgba(125,211,252,0.1)" : "rgba(14,165,233,0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                                    <Icon size={18} color={t.accentText} />
                                </div>
                                <div style={{ fontSize: 15, fontWeight: 600, color: t.text, marginBottom: 6 }}>{title}</div>
                                <div style={{ fontSize: 14, color: t.textSub, lineHeight: 1.6 }}>{desc}</div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── Dashboard Preview (Events Table) ── */}
                <section>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                        <div>
                            <h2 style={{ fontSize: "clamp(1.4rem, 2.5vw, 2rem)", fontWeight: 700, letterSpacing: "-0.025em", color: t.text, marginBottom: 4 }}>Your Events</h2>
                            <p style={{ fontSize: 14, color: t.textSub }}>Manage your events and track photo matching progress.</p>
                        </div>
                        <button style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 20px", borderRadius: 12, background: t.btnBg, color: t.btnText, border: "none", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                            + New Event
                        </button>
                    </div>
                    <div style={{ borderRadius: 20, background: t.glass, border: `1px solid ${t.glassBorder}`, boxShadow: t.glassShadow, backdropFilter: "blur(24px)", overflow: "hidden" }}>
                        {/* Table header */}
                        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", padding: "14px 24px", borderBottom: `1px solid ${t.glassBorder}`, fontSize: 12, fontWeight: 600, color: t.textMuted, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                            <span>Event</span><span>Photos</span><span>Matched</span><span>Date</span><span>Status</span>
                        </div>
                        {mockEvents.map((ev, i) => (
                            <div key={ev.name} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", padding: "18px 24px", borderBottom: i < mockEvents.length - 1 ? `1px solid ${t.glassBorder}` : "none", alignItems: "center", transition: "background 0.15s" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                    <div style={{ width: 36, height: 36, borderRadius: 10, background: mode === "dark" ? "rgba(125,211,252,0.08)" : "rgba(14,165,233,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        <ImageIcon size={15} color={t.accentText} />
                                    </div>
                                    <span style={{ fontSize: 14, fontWeight: 600, color: t.text }}>{ev.name}</span>
                                </div>
                                <span style={{ fontSize: 14, color: t.textSub }}>{ev.photos}</span>
                                <span style={{ fontSize: 14, color: t.text, fontWeight: 600 }}>{ev.matched}</span>
                                <span style={{ fontSize: 13, color: t.textMuted }}>{ev.date}</span>
                                <div>
                                    <span style={{ display: "inline-block", padding: "3px 10px", borderRadius: 8, fontSize: 12, fontWeight: 600, background: ev.status === "Active" ? (mode === "dark" ? "rgba(74,222,128,0.12)" : "rgba(22,163,74,0.1)") : t.badgeBg, color: ev.status === "Active" ? (mode === "dark" ? "#4ade80" : "#16a34a") : t.textMuted, border: `1px solid ${ev.status === "Active" ? (mode === "dark" ? "rgba(74,222,128,0.2)" : "rgba(22,163,74,0.2)") : t.cardBorder}` }}>
                                        {ev.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ── CTA ── */}
                <section style={{ marginTop: 64, padding: "56px 40px", borderRadius: 24, background: t.glass, border: `1px solid ${t.glassBorder}`, boxShadow: t.glassShadow, backdropFilter: "blur(32px)", textAlign: "center", transition: "all 0.5s ease" }}>
                    <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
                        {[...Array(5)].map((_, i) => <Star key={i} size={18} fill={mode === "dark" ? "#fbbf24" : "#f59e0b"} color={mode === "dark" ? "#fbbf24" : "#f59e0b"} style={{ marginRight: 2 }} />)}
                    </div>
                    <h2 style={{ fontSize: "clamp(1.6rem, 3.5vw, 2.5rem)", fontWeight: 800, letterSpacing: "-0.03em", color: t.text, marginBottom: 12 }}>
                        Start Finding Your Photos Today
                    </h2>
                    <p style={{ fontSize: 16, color: t.textSub, maxWidth: 400, margin: "0 auto 32px", lineHeight: 1.6 }}>
                        Join thousands of event organizers who use Eventsnap to deliver magical moments.
                    </p>
                    <button style={{ padding: "14px 32px", borderRadius: 14, background: t.btnBg, color: t.btnText, border: "none", fontSize: 16, fontWeight: 700, cursor: "pointer", transition: "all 0.2s ease" }}>
                        Get Started Free
                    </button>
                </section>

                {/* ── Theme Label ── */}
                <div style={{ textAlign: "center", marginTop: 40, fontSize: 13, color: t.textMuted }}>
                    Currently viewing: <strong style={{ color: t.accentText }}>{t.name}</strong> theme
                </div>
            </div>
        </div>
    );
}
