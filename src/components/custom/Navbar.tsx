"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Menu, X, Sun, Moon, Camera, LayoutDashboard, LogOut, ScanFace } from "lucide-react";

const NAV_LINKS = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
];

export default function Navbar() {
    const pathname = usePathname();
    const { data: session } = useSession();
    const { theme, toggle } = useTheme();
    const isOrganizer = (session?.user as any)?.role === "organizer";
    const [mobileOpen, setMobileOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const userMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => { setMobileOpen(false); setUserMenuOpen(false); }, [pathname]);
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node))
                setUserMenuOpen(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const initials = session?.user?.name
        ?.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
    const isDark = theme === "dark";
    const dashHref = isOrganizer ? "/organizer/dashboard" : "/attendee/dashboard";

    return (
        <header style={{
            position: "sticky", top: 0, zIndex: 50,
            background: "var(--nav-bg)",
            borderBottom: "1px solid var(--glass-border)",
            backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
            boxShadow: scrolled ? "0 1px 20px rgba(0,0,0,0.08)" : "none",
            transition: "box-shadow 0.3s ease",
        }}>
            <div style={{
                width: "100%", padding: "0 5%",
                height: 58, display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>

                {/* ── Logo — plain icon + text, matching theme-preview ── */}
                <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
                    <Camera size={20} color="var(--accent)" strokeWidth={2} />
                    <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.02em", color: "var(--foreground)" }}>
                        Eventsnap
                    </span>
                </Link>

                {/* ── Desktop: Nav links + actions ── */}
                <div className="hidden md:flex" style={{ alignItems: "center", gap: 4 }}>
                    {NAV_LINKS.map((link) => {
                        const active = pathname === link.href;
                        return (
                            <Link key={link.href} href={link.href} style={{
                                padding: "5px 12px", borderRadius: 8,
                                fontSize: 15, fontWeight: active ? 600 : 400,
                                color: active ? "var(--foreground)" : "var(--foreground-sub)",
                                textDecoration: "none",
                                transition: "color 0.15s ease",
                            }}
                                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--foreground)"; }}
                                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = active ? "var(--foreground)" : "var(--foreground-sub)"; }}
                            >
                                {link.label}
                            </Link>
                        );
                    })}

                    {/* Spacer */}
                    <div style={{ width: 8 }} />

                    {/* Theme toggle — icon only */}
                    <button onClick={toggle} title={isDark ? "Switch to Light" : "Switch to Dark"} style={{
                        width: 34, height: 34, borderRadius: 9,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        background: "var(--glass-bg)",
                        border: "1px solid var(--glass-border)",
                        color: "var(--foreground-sub)",
                        cursor: "pointer", transition: "all 0.2s ease",
                    }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--foreground)"; (e.currentTarget as HTMLElement).style.borderColor = "var(--card-border)"; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--foreground-sub)"; (e.currentTarget as HTMLElement).style.borderColor = "var(--glass-border)"; }}
                    >
                        {isDark ? <Sun size={15} /> : <Moon size={15} />}
                    </button>

                    {/* Sign In / Avatar dropdown */}
                    {session ? (
                        <div ref={userMenuRef} style={{ position: "relative", marginLeft: 4 }}>
                            <button onClick={() => setUserMenuOpen(!userMenuOpen)} style={{
                                display: "flex", alignItems: "center",
                                background: "none", border: "none", cursor: "pointer", padding: 0,
                            }}>
                                {session.user?.image ? (
                                    <Image src={session.user.image} alt="" width={30} height={30}
                                        style={{ borderRadius: "50%", border: `2px solid ${userMenuOpen ? "var(--accent)" : "var(--glass-border)"}`, transition: "border-color 0.2s" }} />
                                ) : (
                                    <div style={{
                                        width: 30, height: 30, borderRadius: "50%",
                                        background: "var(--btn-primary-bg)",
                                        display: "flex", alignItems: "center", justifyContent: "center",
                                        fontSize: 11, fontWeight: 700, color: "var(--btn-primary-text)",
                                    }}>{initials}</div>
                                )}
                            </button>

                            {userMenuOpen && (
                                <div style={{
                                    position: "absolute", top: "calc(100% + 10px)", right: 0,
                                    minWidth: 200, borderRadius: 14, padding: 6,
                                    background: "var(--nav-bg)",
                                    border: "1px solid var(--glass-border)",
                                    boxShadow: "0 8px 40px rgba(0,0,0,0.15)",
                                    backdropFilter: "blur(24px)", zIndex: 100,
                                    animation: "fadeIn 0.15s ease",
                                }}>
                                    <div style={{ padding: "8px 12px 10px", borderBottom: "1px solid var(--glass-border)", marginBottom: 4 }}>
                                        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--foreground)" }}>{session.user?.name}</div>
                                        <div style={{ fontSize: 12, color: "var(--foreground-muted)" }}>{session.user?.email}</div>
                                    </div>
                                    {isOrganizer && (
                                        <Link href="/organizer/dashboard" style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 12px", borderRadius: 9, fontSize: 13, fontWeight: 500, color: "var(--foreground-sub)", textDecoration: "none", transition: "all 0.15s" }}
                                            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--glass-bg)"; (e.currentTarget as HTMLElement).style.color = "var(--foreground)"; }}
                                            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "var(--foreground-sub)"; }}>
                                            <LayoutDashboard size={14} /> Organizer Dashboard
                                        </Link>
                                    )}
                                    <Link href="/attendee/dashboard" style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 12px", borderRadius: 9, fontSize: 13, fontWeight: 500, color: "var(--foreground-sub)", textDecoration: "none", transition: "all 0.15s" }}
                                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "var(--glass-bg)"; (e.currentTarget as HTMLElement).style.color = "var(--foreground)"; }}
                                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "var(--foreground-sub)"; }}>
                                        <ScanFace size={14} /> Find My Photos
                                    </Link>
                                    <div style={{ borderTop: "1px solid var(--glass-border)", marginTop: 4, paddingTop: 4 }}>
                                        <button onClick={() => signOut({ callbackUrl: "/" })} style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", padding: "9px 12px", borderRadius: 9, fontSize: 13, fontWeight: 500, color: "#f87171", background: "transparent", border: "none", cursor: "pointer", transition: "background 0.15s" }}
                                            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.07)"; }}
                                            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
                                            <LogOut size={14} /> Sign Out
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link href="/signin" style={{
                            marginLeft: 4, padding: "8px 20px", borderRadius: 10,
                            fontSize: 14, fontWeight: 600,
                            background: "var(--btn-primary-bg)", color: "var(--btn-primary-text)",
                            textDecoration: "none", transition: "filter 0.2s ease",
                        }}
                            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.filter = "brightness(1.08)"; }}
                            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.filter = "none"; }}
                        >
                            Sign In
                        </Link>
                    )}
                </div>

                {/* ── Mobile Hamburger ── */}
                <div className="md:hidden">
                    <button onClick={() => setMobileOpen(!mobileOpen)} style={{
                        width: 34, height: 34, borderRadius: 9,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        background: "var(--glass-bg)", border: "1px solid var(--glass-border)",
                        color: "var(--foreground-sub)", cursor: "pointer",
                    }}>
                        {mobileOpen ? <X size={16} /> : <Menu size={16} />}
                    </button>
                </div>
            </div>

            {/* ── Mobile Menu ── */}
            {mobileOpen && (
                <div className="md:hidden animate-slide-up" style={{
                    background: "var(--nav-bg)", borderTop: "1px solid var(--glass-border)", backdropFilter: "blur(24px)",
                }}>
                    <div style={{ padding: "12px 20px 16px", display: "flex", flexDirection: "column", gap: 2 }}>
                        {NAV_LINKS.map((link) => (
                            <Link key={link.href} href={link.href} style={{
                                padding: "10px 14px", borderRadius: 10, fontSize: 14, fontWeight: 500,
                                color: pathname === link.href ? "var(--foreground)" : "var(--foreground-sub)",
                                textDecoration: "none",
                            }}>
                                {link.label}
                            </Link>
                        ))}
                        {session && (
                            <>
                                {isOrganizer && <Link href="/organizer/dashboard" style={{ padding: "10px 14px", borderRadius: 10, fontSize: 14, fontWeight: 500, color: "var(--foreground-sub)", textDecoration: "none" }}>Dashboard</Link>}
                                <Link href="/attendee/dashboard" style={{ padding: "10px 14px", borderRadius: 10, fontSize: 14, fontWeight: 500, color: "var(--foreground-sub)", textDecoration: "none" }}>Find My Photos</Link>
                            </>
                        )}
                        <div style={{ borderTop: "1px solid var(--glass-border)", marginTop: 8, paddingTop: 12, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <button onClick={toggle} style={{
                                display: "flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRadius: 10,
                                background: "var(--glass-bg)", border: "1px solid var(--glass-border)",
                                color: "var(--foreground-sub)", fontSize: 13, fontWeight: 500, cursor: "pointer",
                            }}>
                                {isDark ? <Sun size={14} /> : <Moon size={14} />}
                                {isDark ? "Light Mode" : "Dark Mode"}
                            </button>
                            {session ? (
                                <button onClick={() => signOut({ callbackUrl: "/" })} style={{
                                    display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 10, fontSize: 13, fontWeight: 500,
                                    background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)", color: "#f87171", cursor: "pointer",
                                }}>
                                    <LogOut size={14} /> Sign Out
                                </button>
                            ) : (
                                <Link href="/signin" style={{ padding: "8px 20px", borderRadius: 10, fontSize: 14, fontWeight: 600, background: "var(--btn-primary-bg)", color: "var(--btn-primary-text)", textDecoration: "none" }}>
                                    Sign In
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
