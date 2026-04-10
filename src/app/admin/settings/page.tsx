import { getGymProfile, updateGymProfile } from "@/app/actions/gym";
import { redirect } from "next/navigation";
import PaymentSettings from "./PaymentSettings";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
    let gym: any = null;
    try {
        gym = await getGymProfile();
    } catch (error) {
        console.warn("Failed to fetch gym profile during build:", error);
    }

    async function handleUpdate(formData: FormData) {
        "use server";

        const data = {
            name: formData.get("name") as string,
            address: formData.get("address") as string,
            contact: formData.get("contact") as string,
            email: formData.get("email") as string,
        };

        await updateGymProfile(data, true);
    }

    return (
        <div className="settings-page">
            <div className="page-header">
                <h1>Gym Configuration</h1>
                <p>Manage your gym's branding and contact information.</p>
            </div>

            <div className="card" style={{ maxWidth: "600px" }}>
                <form action={handleUpdate}>
                    <div className="form-group">
                        <label className="form-label">Gym Name</label>
                        <input
                            name="name"
                            className="form-input"
                            defaultValue={gym?.name || ""}
                            required
                            placeholder="e.g. Iron Paradise Gym"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input
                            name="email"
                            type="email"
                            className="form-input"
                            defaultValue={gym?.email || ""}
                            placeholder="contact@gym.com"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Contact Number</label>
                        <input
                            name="contact"
                            className="form-input"
                            defaultValue={gym?.contact || ""}
                            placeholder="+91 98765 43210"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Address</label>
                        <textarea
                            name="address"
                            className="form-input"
                            rows={3}
                            defaultValue={gym?.address || ""}
                            placeholder="123 Gym Street, Fitness City"
                            style={{ resize: "none" }}
                        />
                    </div>

                    <button type="submit" className="btn-premium" style={{ width: "100%" }}>
                        Save Changes
                    </button>
                </form>
            </div>

            <PaymentSettings gym={gym} />
        </div>
    );
}
