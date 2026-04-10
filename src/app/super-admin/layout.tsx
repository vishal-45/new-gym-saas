import SuperAdminSidebar from "@/components/SuperAdminSidebar";
import { UserButton } from "@clerk/nextjs";
import { getUserRole, Role, isSuperAdmin } from "@/lib/rbac";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { NavigationProvider } from "@/components/NavigationContext";
import SidebarToggle from "@/components/SidebarToggle";
import SidebarOverlay from "@/components/SidebarOverlay";

export const dynamic = "force-dynamic";

export default async function SuperAdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    let role: Role | null = null;
    let superAdmin = false;
    try {
        role = await getUserRole();
        superAdmin = await isSuperAdmin();
    } catch (e) {
        console.warn("Failed to fetch user permissions during build:", e);
    }

    return (
        <NavigationProvider>
            <div className="admin-layout">
                <SuperAdminSidebar />
                <SidebarOverlay />
                <main className="admin-main">
                    <header className="admin-header" style={{ background: "linear-gradient(to right, #1e293b, #0f172a)", borderBottom: "1px solid #334155", padding: "0 1rem" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                            <div className="super-admin-toggle-wrapper" style={{ color: "white" }}>
                                <SidebarToggle />
                            </div>
                            <div className="header-search">
                                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#60a5fa", fontWeight: "600", fontSize: "0.8125rem" }}>
                                    <ShieldCheck size={18} />
                                    <span className="mobile-hide">SUPER ADMIN MODE</span>
                                    <span className="mobile-only">ROOT</span>
                                </div>
                            </div>
                        </div>
                        <div className="header-actions" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                            <Link href="/admin" className="mobile-hide" style={{ fontSize: "0.8125rem", color: "#cbd5e1", textDecoration: "none" }}>
                                Exit to Gym
                            </Link>
                            <UserButton afterSignOutUrl="/" />
                        </div>
                    </header>
                    <div className="admin-content">
                        {children}
                    </div>
                </main>
            </div>
        </NavigationProvider>
    );
}
