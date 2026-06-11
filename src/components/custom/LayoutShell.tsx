"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/custom/Navbar";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

const HIDE_NAVBAR_ROUTES = [
    "/organizer/upload",
    "/signin",
    "/attendee/sort",
    "/theme-preview",
];

export default function LayoutShell({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const showNavbar = !HIDE_NAVBAR_ROUTES.some((route) => pathname.startsWith(route));

    return (
        <ThemeProvider>
            {/* ── Global ambient background orbs (all pages) ── */}
            <div style={{ position: "fixed", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
                <div style={{ position: "absolute", top: "-10%", left: "20%", width: 800, height: 800, borderRadius: "50%", background: "var(--orb1)", filter: "blur(150px)", transition: "background 0.5s ease" }} />
                <div style={{ position: "absolute", top: "40%", right: "0%", width: 700, height: 700, borderRadius: "50%", background: "var(--orb2)", filter: "blur(140px)", transition: "background 0.5s ease" }} />
                <div style={{ position: "absolute", bottom: "5%", left: "5%", width: 600, height: 600, borderRadius: "50%", background: "var(--orb3)", filter: "blur(130px)", transition: "background 0.5s ease" }} />
                {/* Subtle grid */}
                <div style={{ position: "absolute", inset: 0, opacity: 0.02, backgroundImage: "linear-gradient(rgba(128,128,128,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(128,128,128,0.2) 1px, transparent 1px)", backgroundSize: "64px 64px" }} />
            </div>

            {/* ── App shell — transparent so orbs show through ── */}
            <div style={{ position: "relative", zIndex: 1, minHeight: "100vh" }}>
                {showNavbar && <Navbar />}
                <main>{children}</main>
            </div>
        </ThemeProvider>
    );
}
