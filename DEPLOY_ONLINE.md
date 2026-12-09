# 100% Online Deployment & Setup Guide

---

## Step 1: Set Up Your Free Cloud Backend (Supabase)
1. Go to [https://supabase.com](https://supabase.com) and sign in with GitHub/Google.
2. Click **New Project** (e.g., `cse-csbs-portal`) and choose a region near you (e.g., Mumbai / Singapore).
3. Open **SQL Editor** in the left sidebar -> **New Query** -> paste the entire contents of `supabase/schema.sql` and click **Run**.
4. Create your Admin Login:
   - Go to **Authentication** -> **Users** -> **Add User** -> **Create new user** (enter your HOD/Admin email and password).
5. Copy your Project Keys:
   - Go to **Project Settings** -> **API**.
   - Copy **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`) and **anon public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`).

---

## Step 2: Push Code to GitHub
1. Create a free repository at [https://github.com/new](https://github.com/new) named `cse-csbs-department-portal`.
2. Open PowerShell in `c:\Users\Guest Users\OneDrive\Desktop\cse-csbs-department-portal` and run:
   ```powershell
   git init
   git add .
   git commit -m "Initial CSE & CSBS Department Portal"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/cse-csbs-department-portal.git
   git push -u origin main
   ```

---

## Step 3: Build, Test & Host Live Online (Vercel — Free)
1. Go to [https://vercel.com](https://vercel.com) and log in with **GitHub**.
2. Click **Add New...** -> **Project** -> import `cse-csbs-department-portal`.
3. Expand **Environment Variables** and add:
   - `NEXT_PUBLIC_SUPABASE_URL` = *(your Supabase Project URL)*
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = *(your Supabase anon public key)*
4. Click **Deploy**! Vercel will automatically run `npm install` and `npm run build` and give you a live HTTPS URL that works on **both Desktop and Mobile**.
5. Open `https://your-site.vercel.app/admin`, sign in with the email/password you created in Step 1, and click **"Initialize Cloud DB with Starter Data"** to populate all tables in one click!
