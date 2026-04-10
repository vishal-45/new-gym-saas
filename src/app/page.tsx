import { isSuperAdmin } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { currentUser } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import LandingPage from "@/components/LandingPage";

export default async function Home() {
  const user = await currentUser();

  // If user is logged in, handle redirections
  if (user) {
    // Priority 1: Check if Super Admin
    if (await isSuperAdmin()) {
      redirect("/super-admin");
    }

    const userEmail = user.emailAddresses[0]?.emailAddress;

    if (userEmail) {
      // Check for Member account
      const member = await prisma.member.findFirst({
        where: { email: userEmail }
      });

      if (member) {
        // Link Clerk ID if not already linked
        if (member.clerkId !== user.id) {
          await prisma.member.update({
            where: { id: member.id },
            data: { clerkId: user.id }
          });
        }
        redirect("/member");
      }

      // Check for Staff account (Trainer, Manager, etc.)
      const staff = await prisma.staff.findFirst({
        where: { email: userEmail }
      });

      if (staff) {
        // Link Clerk ID if not already linked
        if (staff.id !== user.id) {
          await prisma.staff.update({
            where: { id: staff.id },
            data: { id: user.id } // Update the Staff ID to be the Clerk User ID
          });
        }

        // Redirect based on role
        if (staff.role === "TRAINER") {
          redirect("/trainer");
        } else {
          redirect("/admin");
        }
      }
    }

    // Default for logged in users without a record: Onboarding or Admin
    redirect("/admin");
  }

  // Default for guests: Show Landing Page
  return <LandingPage />;
}
