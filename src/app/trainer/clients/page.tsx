import { auth, currentUser } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Users } from "lucide-react";

import ClientList from "./ClientList";

export default async function TrainerClientsPage() {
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
                    <h1>My Clients</h1>
                    <p>Manage your assigned clients</p>
                </div>
                <div className="card">
                    <p className="placeholder-text">Trainer account not found.</p>
                </div>
            </div>
        );
    }

    // Get all members from the gym
    const members = await prisma.member.findMany({
        where: { gymId: trainer.gymId },
        include: {
            subscriptions: {
                where: { status: 'ACTIVE' },
                include: { plan: true }
            },
            workoutAssignments: {
                include: { workout: true }
            },
            dietPlanAssignments: {
                include: { dietPlan: true }
            }
        },
        orderBy: { name: 'asc' }
    });

    const [workouts, dietPlans] = await Promise.all([
        prisma.workout.findMany({ where: { gymId: trainer.gymId } }),
        prisma.dietPlan.findMany({ where: { gymId: trainer.gymId } })
    ]);

    return (
        <div className="dashboard-content">
            <div className="page-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '12px',
                        background: 'var(--grad-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        boxShadow: 'var(--shadow)'
                    }}>
                        <Users size={24} />
                    </div>
                    <div>
                        <h1>My Clients</h1>
                        <p>View and manage your gym members</p>
                    </div>
                </div>
            </div>

            {members.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                    <Users size={48} style={{ color: 'var(--muted-foreground)', marginBottom: '1rem', opacity: 0.5 }} />
                    <p className="placeholder-text">No members found in your gym yet.</p>
                </div>
            ) : (
                <ClientList initialMembers={members} workouts={workouts} dietPlans={dietPlans} />
            )}
        </div>
    );
}
