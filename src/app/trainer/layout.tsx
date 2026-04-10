import TrainerSidebar from "@/components/TrainerSidebar";
import { UserButton } from "@clerk/nextjs";
import { getGymProfile } from "@/app/actions/gym";
import { getPublicSettings } from "@/app/actions/global-settings";
import { Building2 } from "lucide-react";
import { NavigationProvider } from "@/components/NavigationContext";
import SidebarToggle from "@/components/SidebarToggle";
import SidebarOverlay from "@/components/SidebarOverlay";

export const dynamic = "force-dynamic";

export default async function TrainerLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    let gymName = "My Gym";
    let platformName = "GymFlow Pro";

    try {
        const [gym, settings] = await Promise.all([
            getGymProfile(),
            getPublicSettings()
        ]);
        if (gym?.name) gymName = gym.name;
        if (settings?.platformName) platformName = settings.platformName;
    } catch (error) {
        console.warn("Failed to fetch trainer layout data:", error);
    }

    return (
        <NavigationProvider>
            <div className="admin-layout">
                <TrainerSidebar platformName={gymName} />
                <SidebarOverlay />
                <main className="admin-main">
                    <header className="admin-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <SidebarToggle />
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
