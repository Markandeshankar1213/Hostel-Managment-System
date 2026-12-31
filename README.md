# Amarkantak Boys Hostel Management System (ABH)

<p align="center">
  <img src="./src/components/static/abh-rocket.jpg" alt="Amarkantak Boys Hostel Logo" width="160" style="border-radius: 24px;" />
</p>

<p align="center">
  A full-stack, mobile-ready hostel management platform for <strong>Amarkantak Boys Hostel (ABH)</strong> — Chhattisgarh Institute of Technology. Designed with a <strong>Campus Executive (Oxford Slate &amp; Deep Teal)</strong> UI, installable as a Progressive Web App (PWA), backed by Node.js/Express + MongoDB Atlas (GridFS), and paired with a Python Flask AI face verification &amp; anti-spoofing microservice.
</p>

<p align="center">
  <a href="https://hostel-managment-system-pink.vercel.app"><strong>Live Web App (Vercel)</strong></a> ·
  <a href="https://hostel-managment-system-61pp.onrender.com"><strong>Backend API (Render)</strong></a> ·
  <a href="https://github.com/Markandeshankar1213/Hostel-Managment-System"><strong>GitHub Repo</strong></a>
</p>

---

## Live Deployment Architecture

| Layer | Platform | URL / Notes |
| --- | --- | --- |
| **Frontend (React PWA)** | Vercel | `https://hostel-managment-system-pink.vercel.app` |
| **Backend (Node/Express)** | Render (`Node 20 LTS`) | `https://hostel-managment-system-61pp.onrender.com` |
| **Database & Photo Storage** | MongoDB Atlas (M0 + GridFS) | `app` database, `photos` bucket for Student & Admin avatars |
| **AI Face Service** *(Optional)* | Local / Docker (Hugging Face Spaces) | Flask microservice (`Python/python.py`, dynamic `$PORT`, default `8085`) |

> **Note:** Render free tier sleeps after 15 minutes of inactivity, so the first API request can take ~30–50 seconds to wake up. (Tip: use a free [UptimeRobot](https://uptimerobot.com) HTTP ping every 10 minutes to keep it warm.)

---

## Key Features

### Unified Authentication Experience
- Single login page (`/signin`) automatically detects **Admin** vs **Student** accounts and redirects to `/adminhome` or `/home`.
- **Smoked-glass card UI** over an animated Ken Burns campus background, top-left floating `ABH` glass brand pill with glossy shimmer sweep, password show/hide toggle, and smoothly fading bottom tagline pill.
- Auth pages omit the install banner and legacy third-party scripts for clean browser trust and security hygiene.

### Student Portal
- **Executive Dashboard (`/home`):** Personalized time-of-day greeting, IST date, live room allotment status badge, and quick-action pills (*Apply Gate Pass*, *Mark Attendance*, *Report Issue*, *Share Feedback*).
- **Room Booking & Overview:** Interactive 90-room grid with availability legend (`Available`, `Selected`, `Booked`) and instant booking confirmation.
- **Mess Account Ledger:** Live dining card with header overlay, utilization progress bar, and INR breakdown (`Last`, `Used`, `Left`, `Total`) synced directly with admin updates.
- **Live Hostel Notices:** Real-time announcements posted by the warden with category badges (`Urgent`, `Mess`, `Event`, `Maintenance`, `General`).
- **QR-Based Gate Pass (`/vichla`):** Apply for leave, view active pass status, download a PNG gate pass with embedded QR code, and track Out / In timings.
- **AI Face Attendance & Calendar (`/attendance`):** Selfie verification with **MiniFASNet anti-spoofing** (optional geofence via `ENABLE_GEOFENCE`), leave-pass check, and a pure React monthly **Attendance Calendar** (IST `Asia/Kolkata`) with Present/Absent/Rate summary and clickable timestamps.
- **Profile Photo Upload:** Upload/update student profile picture via **live camera capture OR gallery file picker** (`PNG`, `JPG`, `WebP`, max `5 MB`), stored permanently in MongoDB GridFS.
- **Complaints & Feedback:** Create, edit, track, and delete complaints (`/complains`), and submit resident feedback (`/temp`).

### Admin Portal (Warden Console)
Consistent executive header (`exec-topbar`), live status pills, initials avatars, `tabular-nums`, IST formatting, and responsive `2×2` KPI grids across **all 7 admin pages**:
- **Warden Command Center (`/adminhome`):** Live KPIs (Rooms Left, Attendance, Gate Passes, Pending Complaints) + searchable **Room Allotment Directory**.
- **Gate Pass Control (`/adminpasses`):** Live camera QR scanner (`html5-qrcode`) with scan lock, manual Token ID Out/In card, clickable **`Copy ID`** pills, search bar, and one-click row `Mark Out` / `Mark In` actions.
- **Complaints Desk (`/admincomplains`):** Newest-first pending complaints with search filter and dynamic status badges.
- **Attendance Logs (`/adminattendance`):** IST date & time records, date filter, and clickable **`View Map`** links for GPS coordinates.
- **Mess Billing Manager (`/adminmess`):** Summary KPIs, search filter, inline edit/save for `Last`, `Used`, `Total`, and `Status`.
- **Hostel Announcements (`/adminannouncements`):** Publish categorized notices live to all student dashboards, with delete confirmation.
- **Resident Feedback (`/adminfeedback`):** Clean review table of student suggestions.
- **Admin Profile Modal & Photo Upload:** View warden profile details and upload/replace profile picture (`POST /api/admin_auth/uploadphoto`, stored in MongoDB GridFS).

### Mobile-First & Installable PWA
- Slim fixed **Mobile Topbar** with hamburger drawer toggle, dark tappable backdrop, and auto-close on navigation for **both** Student and Admin portals.
- **5-tab Mobile Bottom Navigation Bar** on both portals:
  - Student: `Home` · `Pass` · `Issues` · `Attend` · `Feedback`
  - Admin: `Home` · `Passes` · `Issues` · `Mess` · `Notices`
- Centered single-column cards, `2×2` Mess & KPI grids, touch-scrollable tables, `16px` input font size (prevents iOS auto-zoom), and Service Worker (`public/sw.js`, cache `abh-hostel-v3`).

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, React Router v6, Tailwind CSS, Bootstrap 5, Material UI, Flowbite, `html5-qrcode`, `qrcode`, `html2canvas`, Axios |
| **Backend** | Node.js (20 LTS), Express.js, MongoDB Atlas, Mongoose, GridFS (`multer-gridfs-storage`), JWT (`jsonwebtoken`), `bcrypt`, `express-validator`, `moment-timezone`, `cors` |
| **AI / Face Service** | Python 3.12, Flask, `face_recognition`, `dlib`, PyTorch (MiniFASNet V1SE & V2 anti-spoofing), OpenCV (Widerface-RetinaFace), NumPy `< 2.0`, Pillow |

---

## Project Structure

```text
Hostel_minor_project/
├── Backend/
│   ├── config.js                   # Centralized env config (PORT, MONGO_URI, CORS_ORIGIN, PUBLIC_BACKEND_URL)
│   ├── db.js                       # MongoDB connection
│   ├── index.js                    # Express server, trust proxy & comma-separated CORS
│   ├── .env.example                # Environment variable template
│   ├── middleware/                 # fetchuser, fetchadmin, register_verify, GridFS upload (PNG/JPG/WebP, 5 MB)
│   ├── models/                     # User, Admins, Room, MessBill, Announcement, Attend, Stoken, Complains, Feedback
│   └── routes/
│       ├── auth.js                 # Signup, unified login (admin + student), getuser
│       ├── room_allot.js           # Room booking & availability
│       ├── mess.js                 # Student bill & admin mess management
│       ├── gate_stoken.js          # Student gate passes & QR data
│       ├── attendence.js           # Attendance verification & GridFS photo serve/upload
│       ├── complains_route.js      # Complaints CRUD
│       ├── feedback.js             # Feedback submit/list
│       ├── announcements.js        # Public feed & admin announcement CRUD
│       └── admin_routes/
│           ├── admin_auth.js       # newadmin (bootstrap/protected), adminlogin, getadmin, uploadphoto
│           ├── getallusers.js      # Users, complaints (newest-first), passes, attendance, stats
│           └── updates.js          # Admin Out/In time updates
├── Python/
│   ├── python.py                   # Flask microservice (reads $PORT, default 8085)
│   ├── test.py                     # Anti-spoofing inference pipeline
│   ├── requirements.txt            # Pinned Python dependencies
│   ├── resources/                  # Pretrained MiniFASNet & RetinaFace models
│   └── src/                        # Anti-spoof model definitions & predictor
├── public/
│   ├── index.html                  # App metadata & mobile/PWA tags (cleaned legacy scripts)
│   ├── manifest.json               # PWA manifest (ABH Hostel, #0f1d2e theme)
│   ├── roclogo.png                 # 512×512 isometric H app icon & favicon
│   └── sw.js                       # Service worker (abh-hostel-v3, bypasses /api/)
├── vercel.json                     # SPA rewrites + security headers
└── src/
    ├── App.js                      # Route-based shell (Auth / Student / Admin)
    ├── modern.css                  # Campus Executive design system, glass auth & mobile layer
    ├── context/noteState.js        # Centralized REACT_APP_API_URL + Student/Admin profile state
    └── components/                 # Student & Admin pages, AttendanceCalendar, MobileBottomNav, InstallAppBanner, static/
```

---

## Local Setup (Windows PowerShell)

### 1. Clone the Repository

```powershell
git clone https://github.com/Markandeshankar1213/Hostel-Managment-System.git
cd Hostel-Managment-System
```

### 2. Start MongoDB (or use MongoDB Atlas)

```powershell
Start-Service MongoDB
```

### 3. Run Backend (Port `5000`)

```powershell
cd Backend
Copy-Item .env.example .env
# Update MONGO_URI and JWT secrets in .env
npm install
node index.js
```

### 4. Run Frontend (Port `3000`)

Open a new PowerShell window in the project root:

```powershell
npm install --legacy-peer-deps
npm start
```

> **Note:** `--legacy-peer-deps` is required because `react-qr-reader@2.2.1` (still listed in `package.json`) declares a React 16 peer dependency while the project uses React 18. The active scanner uses `html5-qrcode`.
>
> **Tip:** Set `GENERATE_SOURCEMAP=false` in a root `.env` file to suppress harmless `flowbite` source-map warnings.

### 5. Run Python Face Verification Service (Optional, Port `8085`)

```powershell
cd Python
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install "setuptools<81"
# On Windows Python 3.12, install a prebuilt dlib cp312 wheel first to avoid needing Visual C++ Build Tools
pip install -r requirements.txt
.\.venv\Scripts\python.exe python.py
```

---

## Environment Variables

### Backend (`Backend/.env` / Render)

| Variable | Example / Default | Description |
| --- | --- | --- |
| `NODE_VERSION` | `20` | **Required on Render** (Node 25/26 breaks `buffer-equal-constant-time` in `jsonwebtoken@9.0.0`) |
| `PORT` | `5000` | Express server port (Render injects this automatically) |
| `MONGO_URI` | `mongodb+srv://.../app?retryWrites=true&w=majority` | MongoDB / Atlas connection string |
| `CORS_ORIGIN` | `https://your-app.vercel.app` | Single origin or comma-separated list (**no trailing `/`**) |
| `PUBLIC_BACKEND_URL` | *(optional)* | Public backend URL override (auto-detected via proxy headers if blank) |
| `JWT_SECRET` | *(strong random string)* | Secret for student JWT tokens |
| `ADMIN_JWT_SECRET` | *(strong random string)* | Secret for admin JWT tokens |
| `JWT_EXPIRES_IN` | `7d` | JWT expiration duration |
| `PYTHON_SERVICE_URL` | `http://127.0.0.1:8085` | Base URL for the Flask face service |
| `ENABLE_GEOFENCE` | `false` | Enable/disable GPS geofence check on attendance |

### Frontend (Root `.env` / Vercel)

| Variable | Example / Value | Description |
| --- | --- | --- |
| `REACT_APP_API_URL` | `https://your-backend.onrender.com` | Production backend URL (**no trailing `/`**; unset locally to auto-use host:5000) |
| `REACT_APP_BACKEND_HOST` | `window.location.hostname` | Optional local LAN override |
| `REACT_APP_BACKEND_PORT` | `5000` | Optional local port override |
| `CI` | `false` | Prevents ESLint warnings from failing Vercel builds |
| `GENERATE_SOURCEMAP` | `false` | Hides third-party `flowbite` source-map warnings |

---

## Production Deployment Summary (Free Tier)

1. **MongoDB Atlas:** Create an M0 Free cluster, add a DB user, allow IP `0.0.0.0/0`, and copy the connection string with `/app` before `?retryWrites=...`.
2. **Render (Backend):** New Web Service → Root Directory: `Backend` → Build: `npm install` → Start: `node index.js` → Add env vars above **including `NODE_VERSION=20`**.
3. **Vercel (Frontend):** Import repo → **Application Preset: `Create React App`** → Install Command: `npm install --legacy-peer-deps` → Build: `npm run build` → Output: `build` → Add `REACT_APP_API_URL`, `CI=false`, `GENERATE_SOURCEMAP=false`.
4. **Update Render `CORS_ORIGIN`** to your exact Vercel URL (no trailing `/`) and redeploy.
5. **Create First Admin** (below) and sign in at `/signin`.

---

## Creating the First Admin Account

`POST /api/admin_auth/newadmin` allows creating the initial admin account when the **`Admins`** collection (note capital **`A`**) is empty. Once an admin exists, the endpoint requires a valid admin token.

```powershell
$body = @{
  name     = "Hostel Admin"
  email    = "admin@example.com"
  role     = "admin"
  password = "YourStrongPassword123"
} | ConvertTo-Json

Invoke-RestMethod -Uri "https://hostel-managment-system-61pp.onrender.com/api/admin_auth/newadmin" -Method Post -ContentType "application/json" -Body $body
```

To reset an admin password without a UI endpoint, delete the old document in **MongoDB Atlas → Data Explorer → `app` → `Admins`**, then re-run the command above with a new password.

---

## API Endpoints Overview

- **Auth (`/api/auth`):** `POST /createuser`, `POST /login` (unified student & admin), `GET /getuser`
- **Rooms (`/api/b`):** `POST /bookroom`, `GET /detailsroom`, `GET /roomnumbers`
- **Mess (`/api/m`):** `GET /mybill` (student), `GET /all` (admin), `PUT /update` (admin)
- **Gate Pass (`/api/g`):** `POST /gatetoken`, `GET /gatetoken`, `GET /fetchlasttoken`, `POST /updateouttime`, `POST /updateintime`
- **Attendance & Photos (`/api/a`):** `POST /attend`, `GET /attend`, `POST /newupload` (student photo), `GET /newupload/:filename` (serves student & admin GridFS photos), `GET /tempupload/:filename`
- **Complaints (`/api/c`):** `POST /newcomplain`, `GET /newcomplain`, `PATCH /newcomplain`, `DELETE /newcomplain`
- **Feedback (`/api/f`):** `POST /feedback` (student), `GET /feedback` (admin)
- **Announcements (`/api/an`):** `GET /all` (public), `POST /new` (admin), `DELETE /:id` (admin)
- **Admin Auth (`/api/admin_auth`):** `POST /newadmin`, `POST /adminlogin`, `GET /getadmin`, `POST /uploadphoto` (admin avatar)
- **Admin Data (`/api/ad`):** `GET /getallusers`, `GET /allcomplains`, `GET /getallpasses`, `GET /allattendance`, `GET /stats`
- **Gate Updates (`/api/ud`):** `POST /updateouttime`, `POST /updateintime`
- **Python Face Service:** `GET /`, `POST / GET /check`

---

## Security Notes

- Always use strong, unique values for `JWT_SECRET` and `ADMIN_JWT_SECRET` in production and never commit `.env` files or real passwords.
- Admin-only endpoints enforce `role === 'admin'` using `ADMIN_JWT_SECRET`.
- Profile photo uploads restrict MIME types (`PNG`, `JPG`, `JPEG`, `WebP`) and enforce a `5 MB` size limit.
- `vercel.json` sends `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, and `Referrer-Policy: strict-origin-when-cross-origin`.

---

## Contributing & License

Contributions are welcome via Fork → Feature Branch → Pull Request.
This project is intended for educational and hostel management use. See [Python/LICENSE](./Python/LICENSE) for license details covering the bundled anti-spoofing module.



## Developed By Umashanker Markande