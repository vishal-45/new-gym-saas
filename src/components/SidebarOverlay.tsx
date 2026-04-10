"use client";

import { useNavigation } from "./NavigationContext";

export default function SidebarOverlay() {
    const { isOpen, close } = useNavigation();

    if (!isOpen) return null;

    return (
        <div
            className="sidebar-overlay active"
            onClick={close}
        />
    );
}
