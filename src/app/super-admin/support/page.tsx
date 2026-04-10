import { MessageSquare } from "lucide-react";
import { getAllTickets } from "@/app/actions/support";
import TicketManager from "./TicketManager";

export default async function SupportPage() {
    const tickets = await getAllTickets();

    return (
        <div style={{ padding: '2rem' }}>
            <div className="page-header" style={{ marginBottom: '2.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                    <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '10px',
                        background: 'var(--grad-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white'
                    }}>
                        <MessageSquare size={24} />
                    </div>
                    <h1>Inquiry Management</h1>
                </div>
                <p style={{ color: 'var(--muted-foreground)' }}>Resolve inquiries from gym owners and monitor platform health reports.</p>
            </div>

            <div style={{ maxWidth: '1000px' }}>
                <TicketManager tickets={tickets} />
            </div>
        </div>
    );
}
