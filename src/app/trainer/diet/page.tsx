import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Utensils } from "lucide-react";
import DietLibrary from "@/components/Diet/DietLibrary";
import { getDietPlans } from "@/app/actions/diet";

export default async function TrainerDietPage() {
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
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        boxShadow: 'var(--shadow)'
                    }}>
                        <Utensils size={24} />
                    </div>
                    <div>
                        <h1>Diet Plans</h1>
                        <p>Create and manage nutritional guides for your clients</p>
                    </div>
                </div>
            </div>

            <DietLibrary initialDietPlans={dietPlans} />
        </div>
    );
}
