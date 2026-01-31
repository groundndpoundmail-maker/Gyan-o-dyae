# 🎓 Gyan-o-daya Study Space Management System

A complete, free-to-deploy study space management system with attendance tracking, fee management, and streak-based gamification.

## ✨ Features

- ✅ **Check-in/Check-out System**: Admin-managed entry/exit with exact timestamps
- 🔥 **Streak Tracking**: Duolingo-style daily streaks to motivate students
- 💰 **Fee Management**: Track payments, due dates, and defaulters
- 👥 **Multi-role Access**: Separate dashboards for Admin, Students, and Guardians
- 💵 **Expense Tracking**: Admin-only section for WiFi, furniture, and other costs
- 🆔 **Digital ID Cards**: Auto-generated QR code ID cards for students
- 📊 **Reports & Analytics**: Attendance, financial, and streak reports
- 📱 **Mobile Responsive**: Works on phones, tablets, and desktops

## 🚀 Tech Stack

- **Frontend**: React 18
- **Backend & Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth with Row Level Security
- **Hosting**: Vercel
- **Cost**: 100% FREE

## 📦 What's Included

```
gyan-o-daya/
├── src/
│   ├── components/
│   │   ├── AdminDashboard.js      # Admin main dashboard
│   │   ├── CheckInOut.js          # Check-in/out interface
│   │   ├── StudentManagement.js   # Add/manage students
│   │   ├── FeeManagement.js       # Fee tracking
│   │   ├── ExpenseManagement.js   # Expense tracking
│   │   ├── Reports.js             # Analytics & reports
│   │   ├── StudentDashboard.js    # Student view
│   │   ├── GuardianDashboard.js   # Guardian view
│   │   └── Login.js               # Authentication
│   ├── App.js                     # Main app component
│   ├── index.js                   # Entry point
│   ├── index.css                  # Global styles
│   └── supabaseClient.js          # Supabase configuration
├── public/
│   └── index.html                 # HTML template
├── database-schema.sql            # Database setup
├── package.json                   # Dependencies
├── DEPLOYMENT_GUIDE.md            # Step-by-step setup guide
└── README.md                      # This file
```

## 🎯 Quick Start

**Full deployment instructions in [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)**

### Prerequisites
1. GitHub account
2. Supabase account
3. Vercel account

### Setup Overview
1. Create Supabase project and run SQL schema
2. Upload code to GitHub
3. Deploy to Vercel with environment variables
4. Create admin account
5. Start adding students!

Total setup time: ~20 minutes

## 👤 User Roles

### Admin
- Check students in/out
- Add/manage students
- Track fees and mark as paid
- View defaulters
- Manage expenses (WiFi, furniture, etc.)
- Generate reports
- View all student data

### Student
- View their own attendance history
- See current and longest streak
- Check fee status
- View/download digital ID card
- Track study hours

### Guardian
- View their child's attendance
- Monitor fee payments
- See streak progress
- Track overall performance

## 💡 How It Works

### Daily Workflow
1. Student arrives and shows ID card
2. Admin searches for student and clicks "Check In"
3. System records timestamp and updates streak
4. Student studies
5. Admin clicks "Check Out" when student leaves
6. System calculates duration

### Streak System
- Checked in today = Streak +1
- Missed a day = Streak resets to 0
- Multiple check-ins same day = Still only +1 streak
- Motivates consistent attendance!

## 📊 Database Schema

Main tables:
- `students` - Student information
- `attendance` - Check-in/out records
- `fees` - Fee tracking
- `expenses` - Study space expenses
- `users` - Authentication & roles

All secured with Row Level Security (RLS) policies.

## 🔒 Security

- Role-based access control
- Encrypted data in Supabase
- Row Level Security policies
- Students can only see their own data
- Guardians can only see their child's data
- Admin has full access

## 🌐 Free Forever

All services used have generous free tiers:
- **Supabase**: 500MB database, 50MB file storage, 2GB bandwidth
- **Vercel**: Unlimited deployments, 100GB bandwidth
- **GitHub**: Free for public repositories

Perfect for study spaces with up to 500-1000 students!

## 🛠️ Built With

- [React](https://reactjs.org/) - UI framework
- [Supabase](https://supabase.com/) - Backend & database
- [Vercel](https://vercel.com/) - Deployment
- [React Router](https://reactrouter.com/) - Navigation
- [QRCode.react](https://github.com/zpao/qrcode.react) - QR code generation
- [date-fns](https://date-fns.org/) - Date utilities

## 📝 License

Free to use for educational purposes. No attribution required.

## 🤝 Contributing

This is a complete project ready to deploy. Feel free to fork and customize for your needs!

## ⭐ Features Coming Soon

- Export data to CSV
- Email/SMS notifications (requires paid services)
- Bulk student import
- Custom fee plans
- Parent mobile app

## 📞 Support

For deployment help, see [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)

For issues:
1. Check Supabase logs
2. Check Vercel deployment logs
3. Check browser console (F12)

---

Made with ❤️ for study spaces everywhere
