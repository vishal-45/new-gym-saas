import { auth, currentUser } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Calendar, Users, Clock } from "lucide-react";

export default async function MemberSchedulePage() {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) redirect("/sign-in");

    // Find the member
    const member = await prisma.member.findFirst({
        where: {
            OR: [
                { clerkId: userId },
                { email: user.emailAddresses[0]?.emailAddress }
            ]
        },
        include: { gym: true }
    });

    if (!member) {
        return (
            <div className="dashboard-content">
                <div className="page-header">
                    <h1>Class Schedule</h1>
                    <p>View and join upcoming classes.</p>
                </div>
                <div className="card">
                    <p className="placeholder-text">Member account not found.</p>
                </div>
            </div>
        );
    }

    // Fetch classes for this gym
    const classes = await prisma.gymClass.findMany({
        where: { gymId: member.gymId },
        orderBy: { createdAt: 'desc' }
    });

    return (
        <div className="dashboard-content">
            <div className="page-header">
                <h1>Class Schedule</h1>
                <p>Browse and join classes at {member.gym.name}</p>
            </div>

            {classes.length === 0 ? (
                <div className="card">
                    <p className="placeholder-text">No classes available at the moment. Check back soon!</p>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                    {classes.map((gymClass) => (
                        <div key={gymClass.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {/* Class Header */}
                            <div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>
                                    {gymClass.name}
                                </h3>
                                {gymClass.description && (
                                    <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>
                                        {gymClass.description}
                                    </p>
                                )}
                            </div>

                            {/* Class Details */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>


                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <Users size={18} style={{ color: 'var(--primary)' }} />
                                    <span style={{ fontSize: '0.875rem' }}>
                                        Capacity: {gymClass.capacity} members
                                    </span>
                                </div>


                            </div>

                            {/* Action Button */}
                            <button
                                className="btn-premium"
                                style={{ marginTop: 'auto', width: '100%' }}
                                disabled
                            >
                                View Details
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
