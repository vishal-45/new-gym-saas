import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Dumbbell } from "lucide-react";
import WorkoutLibrary from "@/components/Workouts/WorkoutLibrary";
import { getWorkoutLibrary } from "@/app/actions/workouts";

export default async function TrainerWorkoutsPage() {
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) redirect("/sign-in");

    const workouts = await getWorkoutLibrary();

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
                        <Dumbbell size={24} />
                    </div>
                    <div>
                        <h1>Workout Plans</h1>
                        <p>Create and manage workout plans for your clients</p>
                    </div>
                </div>
            </div>

            <WorkoutLibrary initialWorkouts={workouts} />
        </div>
    );
}
