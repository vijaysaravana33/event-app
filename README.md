# Full-Stack Event Management Web App

A comprehensive event management system built with React/Next.js frontend and Node.js/Express backend, featuring admin panel, user registration, Firebase notifications, and payment integration.

## 🚀 Tech Stack

- **Frontend**: React 18 + Next.js 14, Tailwind CSS
- **Backend**: Node.js + Express.js
- **Database**: MySQL with Sequelize ORM
- **Authentication**: JWT
- **Notifications**: Firebase Cloud Messaging (FCM)
- **Payment**: Razorpay
- **Charts**: Chart.js

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn
- Firebase account (for notifications)
- Razorpay account (optional, for payments)

## 📁 Project Structure

```
event-management-app/
├── backend/
│   ├── config/
│   │   ├── database.js
│   │   └── firebase.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── upload.js
│   ├── models/
│   │   ├── Admin.js
│   │   ├── Event.js
│   │   └── Attendee.js
│   ├── routes/
│   │   ├── admin.js
│   │   ├── events.js
│   │   ├── attendees.js
│   │   ├── reports.js
│   │   └── payment.js
│   ├── uploads/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── login/
│   │   │   ├── dashboard/
│   │   │   ├── events/
│   │   │   └── attendees/
│   │   ├── events/
│   │   │   └── [id]/
│   │   ├── layout.js
│   │   ├── page.js
│   │   └── globals.css
│   ├── lib/
│   │   ├── api.js
│   │   └── firebase.js
│   └── package.json
└── database/
    └── schema.sql
```

## 🛠️ Setup Instructions

### Step 1: Database Setup

1. Create a MySQL database:
```sql
CREATE DATABASE event_management;
```

2. Update database credentials in `backend/.env` (see Step 3)

### Step 2: Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file in `backend/` directory:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=event_management
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
FIREBASE_SERVICE_ACCOUNT_PATH=./config/firebase-service-account.json
UPLOAD_DIR=./uploads
```

4. Set up Firebase Cloud Messaging:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project or use existing one
   - Enable Cloud Messaging
   - Generate Service Account Key:
     - Go to Project Settings > Service Accounts
     - Click "Generate new private key"
     - Save the JSON file as `backend/config/firebase-service-account.json`

5. Create `uploads` directory:
```bash
mkdir uploads
```

6. Start the backend server:
```bash
npm run dev
```

The backend will automatically:
- Create database tables using Sequelize
- Create a default admin user (username: `admin`, password: `admin123`)

### Step 3: Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

If you encounter the SWC binary error, try:
```bash
# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Clear npm cache
npm cache clean --force

# Reinstall
npm install
```

3. Create `.env.local` file in `frontend/` directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
NEXT_PUBLIC_FIREBASE_VAPID_KEY=your_vapid_key
```

To get Firebase config:
- Go to Firebase Console > Project Settings > General
- Scroll to "Your apps" section
- Click on Web app icon (</>)
- Copy the config values

To get VAPID Key:
- Go to Firebase Console > Project Settings > Cloud Messaging
- Scroll to "Web configuration"
- Copy the "Key pair" (VAPID key)

4. Start the frontend development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## 🔐 Default Admin Credentials

- **Username**: `admin`
- **Password**: `admin123`

**⚠️ Important**: Change these credentials after first login in production!

## 📱 Features

### Admin Panel (`/admin/login`)
- ✅ Secure login/logout
- ✅ Dashboard with statistics and charts
- ✅ Create, edit, and delete events
- ✅ Manage attendees (approve/reject/delete)
- ✅ Generate PDF/CSV reports
- ✅ View revenue and analytics

### User Side (`/`)
- ✅ Browse upcoming events
- ✅ View event details
- ✅ Register for events (online/offline mode)
- ✅ Payment integration (Razorpay)
- ✅ Receive push notifications

## 🧪 API Endpoints

### Admin
- `POST /api/admin/login` - Admin login
- `GET /api/admin/me` - Get current admin (protected)

### Events
- `GET /api/events` - Get all events (supports query params: status, type, upcoming)
- `GET /api/events/:id` - Get single event
- `POST /api/events` - Create event (admin only)
- `PUT /api/events/:id` - Update event (admin only)
- `DELETE /api/events/:id` - Delete event (admin only)

### Attendees
- `POST /api/attendees` - Register for event
- `GET /api/attendees` - Get all attendees (admin only)
- `GET /api/attendees/:id` - Get single attendee (admin only)
- `PUT /api/attendees/:id` - Update attendee (admin only)
- `DELETE /api/attendees/:id` - Delete attendee (admin only)

### Reports
- `GET /api/reports/stats` - Get dashboard statistics (admin only)
- `GET /api/reports/pdf` - Download PDF report (admin only)
- `GET /api/reports/csv` - Download CSV report (admin only)

### Payment
- `POST /api/payment/create-order` - Create payment order
- `POST /api/payment/verify` - Verify payment

## 🔔 Firebase Push Notifications

The app sends notifications for:
- New event announcements
- Registration confirmations
- Approval/rejection updates

Users need to allow browser notifications when prompted.

## 💳 Payment Integration

Razorpay is integrated for event registration fees. To enable:

1. Sign up at [Razorpay](https://razorpay.com/)
2. Get your API keys from Dashboard
3. Add keys to `.env` files (backend and frontend)
4. For testing, use Razorpay test keys

## 🐛 Troubleshooting

### SWC Binary Error (Next.js)
```bash
# Solution: Clean install
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### Database Connection Error
- Verify MySQL is running
- Check database credentials in `.env`
- Ensure database exists

### Firebase Notifications Not Working
- Verify service account JSON is in correct path
- Check Firebase config in `.env.local`
- Ensure browser notifications are enabled

### Image Upload Issues
- Ensure `uploads` directory exists in backend
- Check file size limits (5MB max)
- Verify multer configuration

## 📝 Notes

- All file uploads are stored in `backend/uploads/`
- JWT tokens expire after 7 days (configurable)
- Default admin is created automatically on first server start
- Database tables are auto-created using Sequelize sync

## 🚀 Production Deployment

1. Update `.env` with production values
2. Set `NODE_ENV=production`
3. Use strong JWT_SECRET
4. Configure proper CORS settings
5. Use environment variables for all secrets
6. Set up SSL/HTTPS
7. Use production database
8. Configure Firebase for production domain

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Development

For development:
- Backend: `npm run dev` (uses nodemon)
- Frontend: `npm run dev` (Next.js dev server)

For production:
- Backend: `npm start`
- Frontend: `npm run build` then `npm start`

---

**Happy Coding! 🎉**

