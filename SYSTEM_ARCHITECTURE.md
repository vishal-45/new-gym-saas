# 🏗️ GYMBRO SaaS Architecture & Workflow Guide

GYMBRO is a multi-tenant **Gym Management Software-as-a-Service (SaaS)** platform. This document explains the system from the initial setup to the core business logic and global management.

---

## 1. 📂 Core Infrastructure (From the Bottom Up)

### **The Database (Prisma & PostgreSQL)**
Everything starts with our `schema.prisma`. We use a **Single Database, Multi-Tenant** approach:
- **`Gym` Model:** This is the Central Tenant. Every organization that signs up gets a unique `Gym` record.
- **Gym ID (Clerk Org ID):** We link everything (Members, Staff, Workouts, Payments) to a `gymId`. This ensures data isolation—Gym A cannot see Gym B's data.

### **Authentication (Clerk)**
We use Clerk for identity management.
- **Individuals:** Users sign in with their personal accounts.
- **Organizations:** Each "Gym" is a Clerk Organization. This automatically handles team roles (Admin, Member) and gives us a secure way to switch between different gym environments.

---

## 2. 🚀 The Three-Tier Portal System

The app is divided into three distinct worlds:

### **Level 1: The Super Admin Dashboard (`/super-admin`)**
*The "God Mode" of the platform.*
- **Platform Management:** Control the global branding (colors, names), maintenance mode, and announcements.
- **Tenant Control:** View all registered gyms globally, change their subscription plans (Free/Pro/Enterprise), or delete them.
- **Global Analytics:** Track MRR (Monthly Recurring Revenue) and global gym growth trends.
- **Help Desk:** Resolve inquiries sent from gym owners.

### **Level 2: The Gym Admin Dashboard (`/admin`)**
*Where Gym Owners manage their business.*
- **Membership Management:** Enroll members, track their status (Active/Expired), and take payments.
- **Staffing:** Invite trainers and staff members to join the gym's organization.
- **Operations:** Create membership plans, schedule classes, and manage the facility.
- **Support:** Raise tickets directly to the platform owners (Super Admins).

### **Level 3: The Member/Trainer Portal (`/member` & `/trainer`)**
*The end-user experience.*
- **Members:** View their attendance history, check class schedules, and see assigned workouts.
- **Trainers:** Create workout libraries, assign exercises to specific members, and track client progress.

---

## 3. 🔄 Key Logic Workflows

### **A. Onboarding Flow**
1. User signs up via Clerk.
2. User creates a "Clerk Organization" (their Gym).
3. System triggers a `createGym` action that initializes the `Gym` record in our PostgreSQL database.
4. User is redirected to the `/admin` dashboard.

### **B. Payment & Subscription Flow**
- Gyms can be on different plans.
- Members pay the Gym (handled in the `/admin` portal).
- Gyms pay the Platform (tracked in the `/super-admin` portal).

### **C. Workout Assignment Flow**
1. **Trainer** creates a `Workout` with multiple `Exercise` items.
2. **Trainer** selects a member and assigns the workout via a `WorkoutAssignment` record.
3. **Member** logs into their dashboard and instantly sees their personalized routine.

---

## 4. 🎨 Design & Theme Engine
We have a **Dynamic Branding Engine**:
- The Super Admin sets a `primaryColor` in Global Settings.
- The `DynamicTheme.tsx` component fetches this color and injects it into the CSS variables (`--primary`, `--grad-primary`) of every user's browser.
- This creates a **White-Label** feel—the platform looks like the owner's own brand.

---

## 5. 🛠️ Technical Stack
- **Framework:** Next.js (App Router)
- **Database:** PostgreSQL with Prisma ORM
- **Auth:** Clerk (Organizations & RBAC)
- **Styling:** Vanilla CSS + Lucide Icons
- **Server Actions:** Secure, type-safe data handling without needing a separate API.

---

## 📝 Current Status
The platform is fully mission-ready with:
- ✅ Multi-tenant isolation
- ✅ Super Admin control center
- ✅ Platform-wide Analytics
- ✅ Integrated Support Ticket System
- ✅ Dynamic Branding & SEO controls

**This is a professional-grade SaaS system built for scale.** 🦾💎⚙️
