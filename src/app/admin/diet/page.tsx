import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Utensils } from "lucide-react";
import DietLibrary from "@/components/Diet/DietLibrary";
import { getDietPlans } from "@/app/actions/diet";

export const dynamic = "force-dynamic";

export default async function AdminDietPage() {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) redirect("/sign-in");

    const dietPlans = await getDietPlans();

    return (
        <div className="dashboard-content">
            <div className="page-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        boxShadow: 'var(--shadow)'
                    }}>
                        <Utensils size={24} />
                    </div>
                    <div>
                        <h1>Diet Plans Architecture</h1>
                        <p>Manage the nutritional framework available to your trainers and members</p>
                    </div>
                </div>
            </div>

            <DietLibrary initialDietPlans={dietPlans} />
        </div>
    );
}
