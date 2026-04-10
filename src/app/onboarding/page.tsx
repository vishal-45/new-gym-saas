import { OrganizationSwitcher, CreateOrganization } from "@clerk/nextjs";
import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { onboardGym } from "@/app/actions/onboarding";
import { getPublicSettings } from "@/app/actions/global-settings";
import prisma from "@/lib/prisma";

export default async function OnboardingPage() {
    const { userId, orgId } = await auth();
    const user = await currentUser();
    let platformName = "GymFlow Pro";

    if (!userId || !user) {
        redirect("/sign-in");
    }

    try {
        const settings = await getPublicSettings();
        if (settings?.platformName) platformName = settings.platformName;
    } catch (e) {
        // Fallback
    }

    // Check if this user is a Member (Customer)
    const userEmail = user.emailAddresses[0]?.emailAddress;
    if (userEmail) {
        const member = await prisma.member.findFirst({
            where: { email: userEmail }
        });

        if (member) {
            // Link ONLY if not already linked (or re-link to be safe)
            if (member.clerkId !== userId) {
                await prisma.member.update({
                    where: { id: member.id },
                    data: { clerkId: userId }
                });
            }
            redirect("/member");
        }
    }

    // Use the first organization if available and not selected
    if (!orgId && user.organizationMemberships.length > 0) {
        // Force selection of the first org? 
        // Or just let them pick.
        // If they have memberships, maybe they just need to select one?
        // But for onboarding, we usually want them to create one or activate.
    }

    // If orgId is present, we need to ensure our DB is in sync
    if (orgId) {
        // Check if gym exists
        const gym = await prisma.gym.findUnique({ where: { id: orgId } });

        // If gym doesn't exist, create it (onboard)
        if (!gym) {
            const orgName = user.organizationMemberships?.find(m => m.organization.id === orgId)?.organization.name || "My Gym";
            await onboardGym(orgName);
        } else {
            // Check if THIS user is staff there
            const staff = await prisma.staff.findUnique({ where: { id: userId } });
            if (!staff) {
                // Add them as staff/owner if missing (or handle based on role)
                // For simplicity, if they are in the Clerk Org, let's ensure they are in DB
                await onboardGym(gym.name);
            }
        }

        redirect("/admin");
    }

    // If no Org selected, show organization creation
    return (
        <div style={{
            display: "flex",
            minHeight: "100vh",
            alignItems: "center",
            justifyContent: "center",
            background: "var(--background)",
            padding: "2rem"
        }}>
            <div style={{ maxWidth: "500px", width: "100%", textAlign: "center" }}>
                <h1 style={{ fontSize: "2rem", fontWeight: "700", marginBottom: "1rem" }}>Welcome to {platformName}</h1>
                <p style={{ color: "var(--muted-foreground)", marginBottom: "2rem" }}>
                    To get started, please create an organization for your gym.<br />
                    <small style={{ fontSize: "0.85rem", opacity: 0.8 }}>
                        (If an admin set this up for you, create an organization with your gym's name to claim it.)
                    </small>
                </p>

                <div style={{
                    background: "white",
                    padding: "2rem",
                    borderRadius: "1rem",
                    boxShadow: "var(--shadow-lg)",
                    border: "1px solid var(--border)",
                    display: "flex",
                    justifyContent: "center"
                }}>
                    <CreateOrganization afterCreateOrganizationUrl="/onboarding" />
                </div>
            </div>
        </div>
    );
}
