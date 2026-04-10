import { getPublicSettings } from "@/app/actions/global-settings";

export default async function DynamicTheme() {
    const settings = await getPublicSettings();
    if (!settings || !settings.primaryColor) return null;

    const primaryColor = settings.primaryColor;

    // Create a brightness-adjusted version for the glow effect if needed, 
    // but for now, we'll just override the core variables.
    return (
        <style dangerouslySetInnerHTML={{
            __html: `
                :root {
                    --primary: ${primaryColor} !important;
                    --ring: ${primaryColor} !important;
                    --grad-primary: linear-gradient(135deg, ${primaryColor} 0%, ${adjustColor(primaryColor, -20)} 100%) !important;
                }
                
                .logo-icon, .brand-icon {
                    color: ${primaryColor} !important;
                }

                .nav-item.active {
                    background: ${primaryColor} !important;
                }

                .btn-premium {
                    background: ${primaryColor} !important;
                }
            `
        }} />
    );
}

// Helper to darken/lighten hex colors for the gradient
function adjustColor(hex: string, percent: number) {
    var num = parseInt(hex.replace("#", ""), 16),
        amt = Math.round(2.55 * percent),
        R = (num >> 16) + amt,
        G = (num >> 8 & 0x00FF) + amt,
        B = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R < 255 ? R < 0 ? 0 : R : 255) * 0x10000 + (G < 255 ? G < 0 ? 0 : G : 255) * 0x100 + (B < 255 ? B < 0 ? 0 : B : 255)).toString(16).slice(1);
}
