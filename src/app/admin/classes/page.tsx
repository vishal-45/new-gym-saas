import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Calendar, Plus } from "lucide-react";
import { getGymClasses } from "@/app/actions/classes";
import ClassList from "./ClassList";

export default async function AdminClassesPage() {
    const { userId } = await auth();
    if (!userId) redirect("/sign-in");

    const classes = await getGymClasses();

    return (
        <div className="dashboard-content">
            <div className="page-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                    }}>
                        <Calendar size={24} />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '1.875rem', fontWeight: '800', letterSpacing: '-0.025em' }}>Gym Classes</h1>
                        <p style={{ color: 'var(--muted-foreground)', fontSize: '0.875rem' }}>Organize group sessions and manage schedules</p>
                    </div>
                </div>
            </div>

            <ClassList initialClasses={classes} />
        </div>
    );
}
