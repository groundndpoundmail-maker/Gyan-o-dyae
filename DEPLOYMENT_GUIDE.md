# Gyan-o-daya Study Space Management System
## Complete Setup Guide

This guide will walk you through deploying your study space management system completely free.

---

## 📋 What You're Getting

✅ Check-in/Check-out system with exact timestamps  
✅ Streak tracking (like Duolingo)  
✅ Fee management with defaulter tracking  
✅ Admin/Student/Guardian logins  
✅ Expense tracking (WiFi, furniture, etc.)  
✅ Digital ID cards with QR codes  
✅ Reports and analytics  

---

## 🚀 Step 1: Create Accounts (5 minutes)

You'll need these 3 free accounts:

### 1. GitHub Account
- Go to https://github.com/signup
- Create a free account
- Verify your email

### 2. Supabase Account  
- Go to https://supabase.com
- Click "Start your project"
- Sign up with GitHub (click "Continue with GitHub")

### 3. Vercel Account
- Go to https://vercel.com/signup
- Sign up with GitHub (click "Continue with GitHub")

---

## 🗄️ Step 2: Set Up Database (10 minutes)

### Create Supabase Project

1. In Supabase dashboard, click **"New Project"**
2. Fill in:
   - **Project name**: gyan-o-daya
   - **Database password**: Create a strong password (save this!)
   - **Region**: Choose closest to your location (e.g., Mumbai for India)
3. Click **"Create new project"**
4. Wait 2-3 minutes for setup to complete

### Set Up Database Tables

1. In your Supabase project, click **"SQL Editor"** in the left sidebar
2. Click **"New query"**
3. Open the file `database-schema.sql` from your downloaded code
4. Copy ALL the content from that file
5. Paste it into the Supabase SQL editor
6. **IMPORTANT**: Before running, change this line at the very bottom:
   ```sql
   INSERT INTO users (email, role) VALUES ('admin@gyanodaya.com', 'admin');
   ```
   Replace `admin@gyanodaya.com` with YOUR email address
7. Click **"Run"** button
8. You should see "Success. No rows returned"

### Create Admin Account

1. In Supabase, click **"Authentication"** → **"Users"** in sidebar
2. Click **"Add user"** → **"Create new user"**
3. Enter:
   - **Email**: Same email you used in the SQL above
   - **Password**: admin123 (or your preferred password)
   - Check **"Auto Confirm User"**
4. Click **"Create user"**

### Get Your Supabase Keys

1. In Supabase, click **"Project Settings"** (gear icon) → **"API"**
2. You'll see:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public** key (long string of characters)
3. **Keep this tab open** - you'll need these in Step 4

---

## 💻 Step 3: Upload Code to GitHub (5 minutes)

1. Download all the code files I created (they're in `/home/claude/gyan-o-daya/`)
2. Go to https://github.com/new
3. Create a new repository:
   - **Repository name**: gyan-o-daya
   - **Visibility**: Public
   - Click **"Create repository"**
4. On the next page, scroll down to **"uploading an existing file"** and click it
5. Drag and drop ALL the folders and files into the upload area:
   - `src` folder
   - `public` folder
   - `package.json`
   - `.gitignore` (create a file with this content):
     ```
     node_modules
     build
     .env
     .DS_Store
     ```
6. Click **"Commit changes"**

---

## 🌐 Step 4: Deploy to Vercel (5 minutes)

### Import Project

1. Go to https://vercel.com
2. Click **"Add New..."** → **"Project"**
3. Click **"Import"** next to your `gyan-o-daya` repository
4. Vercel will detect it's a React app automatically

### Add Environment Variables

1. Before clicking Deploy, scroll to **"Environment Variables"**
2. Add these two variables:

   **Variable 1:**
   - Name: `REACT_APP_SUPABASE_URL`
   - Value: Your Supabase Project URL (from Step 2)

   **Variable 2:**
   - Name: `REACT_APP_SUPABASE_ANON_KEY`
   - Value: Your Supabase anon public key (from Step 2)

3. Click **"Deploy"**
4. Wait 2-3 minutes for deployment to complete
5. Once done, you'll see "🎉 Congratulations!"
6. Click **"Continue to Dashboard"**
7. Copy your deployment URL (looks like: `gyan-o-daya.vercel.app`)

---

## ✅ Step 5: Test Your App (2 minutes)

1. Open your Vercel URL in a browser
2. You should see the login page for "Gyan-o-daya"
3. Login with your admin credentials:
   - Email: Your admin email
   - Password: admin123 (or what you set)
4. You should see the Admin Dashboard!

---

## 🎓 Step 6: Add Your First Student

1. In Admin Dashboard, click **"Students"** tab
2. Click **"+ Add Student"**
3. Fill in the form:
   - Name, email, phone
   - Guardian details
   - Address (optional)
   - Photo URL (optional - can use any image URL)
4. Click **"Add Student"**
5. **IMPORTANT**: Save the generated Student ID and password
6. The student can now login with their email and that password
7. Click **"View ID Card"** to see their digital ID

---

## 📱 How to Use Daily

### For Admin (You):

1. Keep the app open on your phone/laptop at the desk
2. When student arrives:
   - Go to **"Check In/Out"** tab
   - Search for student name or ID
   - Click **"Check In"**
3. When student leaves:
   - Find them in the "Currently Inside" section
   - Click **"Check Out"**

### For Students:

1. Login with their email and password
2. See their streak, attendance history, and pending fees
3. Show their digital ID card at entry

### For Guardians:

1. Login with their email (if you provided one when adding student)
2. Password is same as student's ID
3. See their child's complete attendance and fees

---

## 💰 Managing Fees

1. Go to **"Fees"** tab
2. Click **"+ Add Fee"**
3. Select student
4. Enter amount, due date, description
5. Click **"Add Fee"**
6. Students/guardians will see it in their dashboard
7. When paid, click **"Mark Paid"**

---

## 💵 Tracking Expenses

1. Go to **"Expenses"** tab (admin only)
2. Click **"+ Add Expense"**
3. Choose category (WiFi, furniture, etc.)
4. Enter amount, description, date
5. Track all your study space costs here

---

## 📊 Viewing Reports

1. Go to **"Reports"** tab
2. Choose report type:
   - **Attendance Report**: See who's coming regularly
   - **Financial Report**: Revenue vs expenses
   - **Streak Leaderboard**: Top consistent students
3. Select time period
4. Click **"Generate Report"**

---

## 🔒 Security Notes

- Only admins can see expenses
- Students only see their own data
- Guardians only see their child's data
- All data is encrypted and secure in Supabase
- Change default passwords after first login

---

## 🆘 Troubleshooting

**"Cannot read properties of undefined"**
- Check if you added environment variables correctly in Vercel
- Redeploy: Vercel Dashboard → Deployments → ⋯ → Redeploy

**"Student not found" when logging in**
- Make sure you created the user in both Authentication AND added them through the Students tab

**Database errors**
- Check if you ran the SQL schema correctly
- Verify RLS policies are enabled

**Can't check in students**
- Verify you're logged in as admin
- Check browser console for errors (F12)

---

## 📞 Support

If you get stuck:
1. Check Supabase logs (Project → Logs)
2. Check Vercel deployment logs
3. Check browser console (F12)
4. Make sure all environment variables are set correctly

---

## 🎉 You're All Set!

Your study space management system is now live at: `your-app.vercel.app`

Share this URL with students and guardians. They can login from any device!

**Next Steps:**
- Add all your students
- Set up monthly fees for everyone
- Start checking in students daily
- Watch their streaks grow! 🔥

---

## 💡 Tips

- Students can screenshot their ID card and keep it on their phone
- Check the Reports regularly to see attendance patterns
- Use the Streak Leaderboard to motivate students
- Export data by copying from tables (we can add CSV export later if needed)

Enjoy your new study space management system! 🚀
