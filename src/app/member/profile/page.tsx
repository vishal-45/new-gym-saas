import { UserProfile } from "@clerk/nextjs";

export default function MemberProfilePage() {
    return (
        <div className="dashboard-content">
            <div className="page-header">
                <h1>My Profile</h1>
                <p>Manage your account settings.</p>
            </div>
            <div className="card" style={{ padding: 0, boxShadow: 'none', border: 'none', background: 'transparent' }}>
                <UserProfile routing="hash" />
            </div>
        </div>
    );
}
