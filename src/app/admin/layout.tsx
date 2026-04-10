import Sidebar from "@/components/Sidebar";
import { UserButton } from "@clerk/nextjs";
import { getUserRole, Role, isSuperAdmin } from "@/lib/rbac";
import { getPublicSettings } from "@/app/actions/global-settings";
import { getGymProfile } from "@/app/actions/gym";
import { Building2 } from "lucide-react";
import { NavigationProvider } from "@/components/NavigationContext";
import SidebarToggle from "@/components/SidebarToggle";
import SidebarOverlay from "@/components/SidebarOverlay";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    let role: Role | null = null;
    let superAdmin = false;
    let platformName = "GymFlow Pro";
    let gymName = "";

    try {
        role = await getUserRole();
        superAdmin = await isSuperAdmin();
        const [settings, gym] = await Promise.all([
            getPublicSettings(),
            getGymProfile()
        ]);
        if (settings?.platformName) platformName = settings.platformName;
        if (gym?.name) gymName = gym.name;
    } catch (e) {
        console.warn("Failed to fetch user permissions during build:", e);
    }

    return (
        <NavigationProvider>
            <div className="admin-layout">
                <Sidebar role={role} isSuperAdmin={superAdmin} platformName={gymName || platformName} />
                <SidebarOverlay />
                <main className="admin-main">
                    <header className="admin-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <SidebarToggle />
                            {gymName && (
                                <div className="gym-badge-responsive" style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.75rem',
                                    padding: '0.4rem 0.8rem',
                                    background: 'var(--secondary)',
                                    borderRadius: '100px',
                                    border: '1px solid var(--border)',
                                }}>
                                    <div style={{
                                        width: '28px',
                                        height: '28px',
                                        borderRadius: '6px',
                                        background: 'var(--grad-primary)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        flexShrink: 0
                                    }}>
                                        <Building2 size={16} />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.1' }}>
                                        <span style={{ fontSize: '0.6rem', fontWeight: '700', color: 'var(--muted-foreground)', textTransform: 'uppercase' }}>Branch</span>
                                        <span style={{ fontSize: '0.8125rem', fontWeight: '700', color: 'var(--foreground)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '120px' }}>{gymName}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="header-actions">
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
