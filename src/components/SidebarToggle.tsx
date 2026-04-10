"use client";

import { Menu, X } from "lucide-react";
import { useNavigation } from "./NavigationContext";

export default function SidebarToggle() {
    const { isOpen, toggle } = useNavigation();

    return (
        <button
            onClick={toggle}
            className="sidebar-toggle-btn"
            aria-label="Toggle Menu"
            style={{
                display: 'none', // Hidden on desktop via CSS if we use media queries, but let's be explicit
                background: 'none',
                border: 'none',
                padding: '0.5rem',
                cursor: 'pointer',
                color: 'var(--foreground)',
                zIndex: 60,
                alignItems: 'center',
                justifyContent: 'center'
            }}
        >
            {isOpen ? <X size={24} /> : <Menu size={24} />}

            <style jsx>{`
                @media (max-width: 1024px) {
                    .sidebar-toggle-btn {
                        display: flex !important;
                    }
                }
            `}</style>
        </button>
    );
}
