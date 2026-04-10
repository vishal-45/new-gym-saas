import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Calendar } from "lucide-react";
import { getSchedulesForMember } from "@/app/actions/classes";
import MemberClassSchedule from "./MemberClassSchedule";

export default async function MemberClassesPage() {
    const { userId } = await auth();
    if (!userId) redirect("/sign-in");

    const schedules = await getSchedulesForMember();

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
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                    }}>
                        <Calendar size={24} />
                    </div>
                    <div>
                        <h1 style={{ fontSize: '1.875rem', fontWeight: '800', letterSpacing: '-0.025em' }}>Class Schedule</h1>
                        <p style={{ color: 'var(--muted-foreground)', fontSize: '0.875rem' }}>Browse and book your spots in group sessions</p>
                    </div>
                </div>
            </div>

            <MemberClassSchedule initialSchedules={schedules} />
        </div>
    );
}
