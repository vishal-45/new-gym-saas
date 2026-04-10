"use client";

import { useState } from "react";
import { Dumbbell, Plus, Trash2, CheckCircle2, Utensils } from "lucide-react";
import AssignWorkoutModal from "./AssignWorkoutModal";
import AssignDietModal from "./AssignDietModal";

interface Workout {
    id: string;
    name: string;
}

interface DietPlan {
    id: string;
    name: string;
}

interface Member {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    status: string;
    subscriptions: { plan: { name: string } }[];
    workoutAssignments: { workout: { name: string } }[];
    dietPlanAssignments: { dietPlan: { name: string } }[];
}

export default function ClientList({ initialMembers, workouts, dietPlans }: { initialMembers: any[], workouts: Workout[], dietPlans: DietPlan[] }) {
    const [members, setMembers] = useState<Member[]>(initialMembers);
    const [selectedMember, setSelectedMember] = useState<Member | null>(null);
    const [showWorkoutModal, setShowWorkoutModal] = useState(false);
    const [showDietModal, setShowDietModal] = useState(false);

    const handleAssignWorkout = (member: Member) => {
        setSelectedMember(member);
        setShowWorkoutModal(true);
    };

    const handleAssignDiet = (member: Member) => {
        setSelectedMember(member);
        setShowDietModal(true);
    };

    return (
        <>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="premium-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Status</th>
                            <th>Current Plan</th>
                            <th>Workouts & Diet</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {members.map((member) => (
                            <tr key={member.id}>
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
                                            {member.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: '600' }}>{member.name}</div>
                                            <div style={{ fontSize: '0.75rem', color: 'var(--muted-foreground)' }}>{member.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    <span className={`status-badge ${member.status?.toLowerCase()}`}>
                                        {member.status}
                                    </span>
                                </td>
                                <td>
                                    {member.subscriptions.length > 0
                                        ? member.subscriptions[0].plan.name
                                        : 'No active plan'}
                                </td>
                                <td>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        {member.workoutAssignments.length > 0 ? (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)' }}>
                                                <CheckCircle2 size={14} />
                                                <span style={{ fontSize: '0.8125rem', fontWeight: 500 }}>
                                                    {member.workoutAssignments[0].workout.name}
                                                </span>
                                            </div>
                                        ) : (
                                            <span style={{ fontSize: '0.8125rem', color: 'var(--muted-foreground)' }}>No workout</span>
                                        )}
                                        {member.dietPlanAssignments?.length > 0 ? (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#059669' }}>
                                                <CheckCircle2 size={14} />
                                                <span style={{ fontSize: '0.8125rem', fontWeight: 500 }}>
                                                    {member.dietPlanAssignments[0].dietPlan.name}
                                                </span>
                                            </div>
                                        ) : (
                                            <span style={{ fontSize: '0.8125rem', color: 'var(--muted-foreground)' }}>No diet plan</span>
                                        )}
                                    </div>
                                </td>
                                <td style={{ textAlign: 'right' }}>
                                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                        <button
                                            onClick={() => handleAssignWorkout(member)}
                                            className="btn-premium"
                                            style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                                            title="Assign Workout"
                                        >
                                            <Dumbbell size={14} /> Workout
                                        </button>
                                        <button
                                            onClick={() => handleAssignDiet(member)}
                                            className="btn-premium"
                                            style={{
                                                padding: '0.5rem 0.75rem',
                                                fontSize: '0.75rem',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '0.4rem',
                                                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                                            }}
                                            title="Assign Diet"
                                        >
                                            <Utensils size={14} /> Diet
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showWorkoutModal && selectedMember && (
                <AssignWorkoutModal
                    member={selectedMember}
                    workouts={workouts}
                    onClose={() => {
                        setShowWorkoutModal(false);
                        setSelectedMember(null);
                    }}
                    onSuccess={() => {
                        window.location.reload();
                    }}
                />
            )}

            {showDietModal && selectedMember && (
                <AssignDietModal
                    member={selectedMember}
                    dietPlans={dietPlans}
                    onClose={() => {
                        setShowDietModal(false);
                        setSelectedMember(null);
                    }}
                    onSuccess={() => {
                        window.location.reload();
                    }}
                />
            )}
        </>
    );
}
