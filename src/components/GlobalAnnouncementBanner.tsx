import { getPublicSettings } from "@/app/actions/global-settings";
import { Megaphone, AlertTriangle, CheckCircle2 } from "lucide-react";

export default async function GlobalAnnouncementBanner() {
    const settings = await getPublicSettings();

    if (!settings || !settings.showAnnouncement) return null;

    const styles = {
        INFO: { bg: '#eff6ff', border: '#bfdbfe', color: '#1e40af', icon: Megaphone },
        WARNING: { bg: '#fffbeb', border: '#fde68a', color: '#92400e', icon: AlertTriangle },
        SUCCESS: { bg: '#f0fdf4', border: '#bbf7d0', color: '#166534', icon: CheckCircle2 }
    }[settings.announcementType as 'INFO' | 'WARNING' | 'SUCCESS'] || { bg: '#eff6ff', border: '#bfdbfe', color: '#1e40af', icon: Megaphone };

    const Icon = styles.icon;

    return (
        <div style={{
            background: styles.bg,
            borderBottom: `1px solid ${styles.border}`,
            color: styles.color,
            padding: '0.75rem 1rem',
            textAlign: 'center',
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            position: 'sticky',
            top: 0,
            zIndex: 1000
        }}>
            <Icon size={18} />
            <div style={{ fontWeight: 500 }}>
                <strong style={{ marginRight: '0.5rem' }}>{settings.announcementTitle}:</strong>
                {settings.announcementMessage}
            </div>
        </div>
    );
}
