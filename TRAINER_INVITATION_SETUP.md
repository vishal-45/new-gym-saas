# 📧 Trainer Invitation System - Setup Guide

## 🎯 Overview
The trainer invitation system allows gym admins to create trainer accounts and automatically send invitation emails. Trainers receive a professional email with a link to set up their account.

---

## 🚀 Setup Instructions

### Step 1: Sign Up for Resend (Free)

1. Go to **https://resend.com**
2. Click **"Sign Up"** and create a free account
3. Verify your email address
4. You get **3,000 emails/month FREE** (more than enough for most gyms)

### Step 2: Get Your API Key

1. After logging in, go to **API Keys** in the dashboard
2. Click **"Create API Key"**
3. Give it a name (e.g., "GymFlow Invitations")
4. Copy the API key (starts with `re_`)

### Step 3: Configure Your .env File

Open your `.env` file and update these values:

```bash
# Replace with your actual Resend API key
RESEND_API_KEY="re_your_actual_api_key_here"

# Replace with your verified domain email (or use onboarding@resend.dev for testing)
RESEND_FROM_EMAIL="onboarding@resend.dev"

# Your app URL (use localhost for development)
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### Step 4: (Optional) Verify Your Domain

For production, you should verify your own domain:

1. In Resend dashboard, go to **Domains**
2. Click **"Add Domain"**
3. Enter your domain (e.g., `yourgym.com`)
4. Add the DNS records shown
5. Wait for verification (usually 5-10 minutes)
6. Update `RESEND_FROM_EMAIL` to use your domain (e.g., `noreply@yourgym.com`)

**For testing**, you can use `onboarding@resend.dev` (Resend's test email)

---

## 📝 How It Works

### For Gym Admins:

1. Go to **Admin Dashboard** → **Staff**
2. Click **"Add Staff Member"**
3. Fill in trainer details:
   - Name
   - Email
   - Phone (optional)
   - Role: Select **"TRAINER"**
4. Click **"Add Staff"**
5. ✅ **Invitation email sent automatically!**

### For Trainers:

1. Receive email: **"You've been invited to join [Gym Name]"**
2. Click **"Accept Invitation"** button in email
3. Set a password (minimum 8 characters)
4. Click **"Accept Invitation & Create Account"**
5. ✅ **Automatically logged in to Trainer Portal!**

---

## 🎨 Email Template

Trainers receive a beautiful, branded email with:
- 🎉 Welcome message with gym name
- 💼 Their role (Trainer)
- 🔗 Secure invitation link
- ⏰ 7-day expiration notice
- 📱 Mobile-friendly design

---

## 🔒 Security Features

- ✅ **Unique tokens** - Each invitation has a cryptographically secure token
- ✅ **7-day expiration** - Links expire after 7 days
- ✅ **One-time use** - Tokens can only be used once
- ✅ **Email verification** - Only the invited email can accept
- ✅ **Password requirements** - Minimum 8 characters

---

## 🛠️ Troubleshooting

### Email not sending?

1. **Check API key** - Make sure `RESEND_API_KEY` is correct
2. **Check from email** - Use `onboarding@resend.dev` for testing
3. **Check console** - Look for error messages in terminal
4. **Verify Resend account** - Make sure your Resend account is active

### Invitation link not working?

1. **Check expiration** - Links expire after 7 days
2. **Check if already used** - Each link can only be used once
3. **Resend invitation** - Admin can resend from Staff page

### Trainer can't log in?

1. **Check if invitation was accepted** - They must complete the signup process
2. **Check email** - Make sure they're using the correct email
3. **Try password reset** - Use Clerk's password reset if needed

---

## 📊 Features

### Current Features:
- ✅ Automatic invitation emails
- ✅ Secure token-based system
- ✅ Beautiful HTML email templates
- ✅ 7-day expiration
- ✅ One-time use tokens
- ✅ Automatic account linking

### Future Enhancements:
- 🔄 Resend invitation button in UI
- 📧 Email customization options
- 📊 Invitation tracking dashboard
- 🔔 Reminder emails for pending invitations

---

## 💰 Pricing

**Resend Free Tier:**
- 3,000 emails/month
- 100 emails/day
- Perfect for most gyms!

**If you need more:**
- Pro: $20/month - 50,000 emails
- Business: $80/month - 100,000 emails

---

## 🎉 You're All Set!

The invitation system is now ready to use. Just add your Resend API key to `.env` and start inviting trainers!

**Need help?** Check the Resend documentation at https://resend.com/docs
