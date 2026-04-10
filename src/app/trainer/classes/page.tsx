import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { ClipboardCheck } from "lucide-react";
import { getTrainerClasses } from "@/app/actions/classes";
import TrainerClassRoster from "./TrainerClassRoster";

export default async function TrainerClassesPage() {
    const { userId } = await auth();
    if (!userId) redirect("/sign-in");

    const classes = await getTrainerClasses();

    return (
        <div className="dashboard-content">
            <div className="page-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                    }}>
                        <ClipboardCheck size={24} />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '1.875rem', fontWeight: '800', letterSpacing: '-0.025em' }}>My Classes</h1>
                        <p style={{ color: 'var(--muted-foreground)', fontSize: '0.875rem' }}>
                            View your assigned sessions and mark attendance
                        </p>
                    </div>
                </div>
            </div>

            <TrainerClassRoster initialClasses={classes} />
        </div>
    );
}
