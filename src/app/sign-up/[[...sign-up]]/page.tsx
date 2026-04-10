import { SignUp } from "@clerk/nextjs";
import { getPublicSettings } from "@/app/actions/global-settings";

export default async function SignUpPage() {
    let platformName = "GymFlow Pro";
    try {
        const settings = await getPublicSettings();
        if (settings?.platformName) platformName = settings.platformName;
    } catch (e) { }

    return (
        <div className="auth-layout" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ textAlign: 'center' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '0.5rem' }}>Join {platformName}</h1>
                <p style={{ color: 'var(--muted-foreground)' }}>Start managing your gym professionally</p>
            </div>
            <div className="auth-container">
                <SignUp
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
