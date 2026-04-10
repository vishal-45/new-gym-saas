import { SignIn } from "@clerk/nextjs";
import { getPublicSettings } from "@/app/actions/global-settings";

export default async function SignInPage() {
    let platformName = "GymFlow Pro";
    try {
        const settings = await getPublicSettings();
        if (settings?.platformName) platformName = settings.platformName;
    } catch (e) { }

    return (
        <div className="auth-layout" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ textAlign: 'center' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem' }}>{platformName}</h1>
                <p style={{ color: 'var(--muted-foreground)' }}>Sign in to access your dashboard</p>
            </div>
            <div className="auth-container">
                <SignIn
                    appearance={{
                        elements: {
                            rootBox: {
                                boxShadow: "none",
                                width: "100%"
                            },
                            card: {
                                border: "1px solid var(--border)",
                                boxShadow: "var(--shadow-lg)",
                                borderRadius: "1rem"
                            }
                        }
                    }}
                />
            </div>
        </div>
    );
}
