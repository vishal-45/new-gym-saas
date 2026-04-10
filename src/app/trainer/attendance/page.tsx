import { auth, currentUser } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { ClipboardList } from "lucide-react";

export default async function TrainerAttendancePage() {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) redirect("/sign-in");

    // Find the trainer
    const trainer = await prisma.staff.findFirst({
        where: {
            OR: [
                { id: userId },
                { email: user.emailAddresses[0]?.emailAddress }
            ]
        }
    });

    if (!trainer) {
        return (
            <div className="dashboard-content">
                <div className="page-header">
                    <h1>Attendance</h1>
                    <p>Track member attendance</p>
                </div>
                <div className="card">
                    <p className="placeholder-text">Trainer account not found.</p>
                </div>
            </div>
        );
    }

    // Get today's attendance
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayAttendance = await prisma.attendance.findMany({
        where: {
            gymId: trainer.gymId,
            date: { gte: today }
        },
        include: {
            member: true
        },
        orderBy: {
            createdAt: 'desc'
        }
    });

    return (
        <div className="dashboard-content">
            <div className="page-header">
                <h1>Attendance Tracking</h1>
                <p>Today's member check-ins</p>
            </div>

            <div className="card">
                <div style={{ marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '700' }}>
                        Today's Check-ins ({todayAttendance.length})
                    </h2>
                </div>

                {todayAttendance.length === 0 ? (
                    <p className="placeholder-text">No members have checked in today yet.</p>
                ) : (
                    <table className="premium-table">
                        <thead>
                            <tr>
                                <th>Member</th>
                                <th>Email</th>
                                <th>Check-in Time</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {todayAttendance.map((record) => (
                                <tr key={record.id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div style={{
                                                width: '32px',
                                                height: '32px',
                                                borderRadius: '50%',
                                                background: 'var(--grad-primary)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: 'white',
                                                fontWeight: '600',
                                                fontSize: '0.875rem'
                                            }}>
                                                {record.member.name.charAt(0).toUpperCase()}
                                            </div>
                                            <span style={{ fontWeight: '600' }}>{record.member.name}</span>
                                        </div>
                                    </td>
                                    <td>{record.member.email || 'N/A'}</td>
                                    <td>
                                        {new Date(record.createdAt).toLocaleTimeString('en-US', {
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </td>
                                    <td>
                                        <span className="status-badge active">
                                            {record.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
