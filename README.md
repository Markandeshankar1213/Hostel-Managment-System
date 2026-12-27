# Amarkantak Boys Hostel Management System (ABH)

<p align="center">
  <img src="./src/components/static/abh-rocket.jpg" alt="Amarkantak Boys Hostel Logo" width="180" />
</p>

<p align="center">
  A full-stack hostel management platform built for <strong>Amarkantak Boys Hostel (ABH)</strong> featuring a modern React web app (installable as a mobile PWA), a Node.js/Express + MongoDB backend, and a Python Flask AI face verification & anti-spoofing microservice.
</p>

---

## Key Features

### Student Portal
- **Unified Sign-In & Registration:** Single login page (`/signin`) automatically routes students to the student dashboard and admins to the admin dashboard based on account role.
- **Room Booking & Overview:** Interactive room availability grid with real-time booking and room allotment status.
- **Live Mess Bill Card:** Real-time mess bill balance, total/used/remaining amounts, status, active date, and usage progress bar synced with admin updates.
- **Live Hostel Announcements:** Notice board on the dashboard displaying the latest announcements posted by the hostel administration.
- **QR-Based Gate Pass System:** Students can apply for leave passes, view active pass status (`Expected Return`, `Out Time`, `In Time`, `Status`), and download a shareable PNG gate pass with an embedded QR code.
- **AI Face Attendance & Interactive Calendar:**
  - Selfie-based attendance verified against the student's registered photo using `face_recognition` + **MiniFASNet anti-spoofing** (optional geofence check via `ENABLE_GEOFENCE`).
  - Checks whether the student is currently on an approved leave pass before marking attendance.
  - Pure React **monthly Attendance Calendar** (IST `Asia/Kolkata`) with Present/Absent/Rate summary, month navigation, Today shortcut, and click-to-inspect timestamps.
- **Complaints & Feedback:** Submit, edit, track, and delete hostel complaints, plus submit hostel/mess feedback.

### Admin Dashboard
- **Live KPI Overview:** Summary stats from MongoDB (`/api/ad/stats`) and a clean room allotment table.
- **Gate Pass Management (`/adminpasses`):**
  - Live camera QR scanner powered by `html5-qrcode` with scan locking.
  - Manual Token ID entry to record **Out Time** and **In Time**.
  - One-click row actions (`Mark Out` / `Mark In`) with validation preventing duplicate punches or In-before-Out entries.
- **Announcements Manager (`/adminannouncements`):** Create and delete live notices pushed straight to student dashboards.
- **Mess Bill Manager (`/adminmess`):** View KPIs and inline-edit student mess bills and statuses.
- **Attendance Records (`/adminattendance`):** Inspect attendance logs with date filtering.
- **Complaints & Feedback Monitoring:** Review student complaints (`/admincomplains`) and feedback (`/adminfeedback`).

### Installable Mobile App (PWA)
- Configured with `manifest.json`, mobile/iOS meta tags, and a production service worker (`public/sw.js` that bypasses `/api/` calls).
- Includes an **Install App Banner** (Android `beforeinstallprompt` + iOS Safari instructions) and a responsive **Mobile Bottom Navigation** bar (`<= 1000px`) for Home, Pass, Issues, Attend, and Feedback.
- Automatically derives the backend host from `window.location.hostname` so students on the same Wi-Fi LAN can test from their phones.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, React Router v6, Tailwind CSS, Bootstrap 5, Material UI, Flowbite, `html5-qrcode`, `qrcode`, `html2canvas`, Axios |
| **Backend** | Node.js, Express.js, MongoDB, Mongoose, GridFS (`multer-gridfs-storage`), JWT (`jsonwebtoken`), `bcrypt`, `express-validator`, `moment-timezone`, `cors` |
| **AI / Face Service** | Python 3.12, Flask, `face_recognition`, `dlib`, PyTorch (MiniFASNet V1SE & V2 anti-spoofing), OpenCV (Widerface-RetinaFace detection), NumPy `< 2.0`, Pillow |

---

## Project Structure

```text
Hostel_minor_project/
├── Backend/
│   ├── config.js                   # Centralized env configuration
│   ├── db.js                       # MongoDB connection
│   ├── index.js                    # Express entry point & route mounting
│   ├── .env.example                # Environment variable template
│   ├── middleware/                 # JWT auth, register verify, GridFS uploads
│   ├── models/                     # Mongoose schemas (User, Admins, Room, MessBill, Announcement, Attend, Stoken, Complains, Feedback)
│   └── routes/
│       ├── auth.js                 # Signup, unified login, getuser
│       ├── room_allot.js           # Room booking & availability
│       ├── mess.js                 # Student bill & admin mess management
│       ├── gate_stoken.js          # Student gate passes & QR data
│       ├── attendence.js           # Attendance verification & GridFS photo routes
│       ├── complains_route.js      # Complaints CRUD
│       ├── feedback.js             # Feedback submit/list
│       ├── announcements.js        # Public feed & admin announcement CRUD
│       └── admin_routes/
│           ├── admin_auth.js       # Bootstrap/protected newadmin, adminlogin, getadmin
│           ├── getallusers.js      # Users, complaints, passes, attendance, stats
│           └── updates.js          # Admin Out/In time updates
├── Python/
│   ├── python.py                   # Flask microservice (port 8085)
│   ├── test.py                     # Anti-spoofing inference pipeline
│   ├── requirements.txt            # Python dependencies (pinned for compatibility)
│   ├── resources/                  # Pretrained MiniFASNet & RetinaFace models
│   └── src/                        # Anti-spoof model definitions & predictor
├── public/
│   ├── index.html                  # App metadata & mobile/PWA tags
│   ├── manifest.json               # PWA manifest (ABH Hostel)
│   ├── roclogo.png                 # App icon (512x512)
│   └── sw.js                       # Service worker
└── src/
    ├── App.js                      # Route-based shell (Auth / Student / Admin)
    ├── modern.css                  # Slate + Indigo/Violet theme & layout styles
    ├── context/                    # React Context state & dynamic backend URL
    └── components/                 # Student & Admin pages, AttendanceCalendar, MobileBottomNav, InstallAppBanner, static/
```

---

## Installation & Setup (Windows PowerShell)

### 1. Clone the Repository

```powershell
git clone https://github.com/Markandeshankar1213/Hostel-Managment-System.git
cd Hostel-Managment-System
```

### 2. Start MongoDB

Make sure MongoDB is running locally (or prepare a MongoDB Atlas URI):

```powershell
Start-Service MongoDB
```

### 3. Setup & Run Backend (Port `5000`)

```powershell
cd Backend
Copy-Item .env.example .env
# Edit .env with your MONGO_URI and strong JWT secrets
npm install
node index.js
```

Backend runs at `http://localhost:5000`.

### 4. Setup & Run Frontend (Port `3000`)

Open a new PowerShell window in the project root:

```powershell
npm install --legacy-peer-deps
npm start
```

> **Note:** `--legacy-peer-deps` is required because `react-qr-reader@2.2.1` (still listed in `package.json`) declares a peer dependency on React 16 while the project runs React 18. The active admin scanner uses `html5-qrcode`.
>
> **Tip:** `npm start` may display harmless source-map warnings from `flowbite`. You can hide them by adding `GENERATE_SOURCEMAP=false` to a `.env` file in the project root.

Frontend runs at `http://localhost:3000`.

### 5. Setup & Run Python Face Verification Service (Port `8085`)

Open a new PowerShell window in the `Python` directory:

```powershell
cd Python
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install "setuptools<81"
```

> **Windows Python 3.12 Note for `dlib`:** Building `dlib` from source requires Visual Studio C++ Build Tools. To avoid that on Windows 64-bit with Python 3.12, install a prebuilt `dlib` wheel (for example `dlib-19.24.99-cp312-cp312-win_amd64.whl`) before running `pip install -r requirements.txt`:
>
> ```powershell
> pip install path\to\dlib-19.24.99-cp312-cp312-win_amd64.whl
> ```

Then install the remaining requirements and start the Flask service using the virtual environment interpreter:

```powershell
pip install -r requirements.txt
.\.venv\Scripts\python.exe python.py
```

Python microservice runs at `http://127.0.0.1:8085`.

---

## Configuration

### Backend (`Backend/.env`)

Copy `Backend/.env.example` to `Backend/.env` and configure:

| Variable | Default / Example | Description |
| --- | --- | --- |
| `PORT` | `5000` | Express server port |
| `CORS_ORIGIN` | `http://localhost:3000` | Allowed frontend origin for CORS |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/app` | MongoDB connection string |
| `JWT_SECRET` | *(change in prod)* | Secret key for student JWT tokens |
| `ADMIN_JWT_SECRET` | *(change in prod)* | Secret key for admin JWT tokens |
| `JWT_EXPIRES_IN` | `7d` | JWT expiration duration |
| `PYTHON_SERVICE_URL` | `http://127.0.0.1:8085` | Base URL for the Flask face service |
| `ENABLE_GEOFENCE` | `false` | Enable/disable GPS geofence enforcement on attendance |

### Frontend (Optional `.env` in project root)

| Variable | Default | Description |
| --- | --- | --- |
| `REACT_APP_BACKEND_HOST` | `window.location.hostname` | Override backend host/IP |
| `REACT_APP_BACKEND_PORT` | `5000` | Override backend port |
| `GENERATE_SOURCEMAP` | `true` | Set `false` to silence `flowbite` source-map warnings |

---

## Creating the First Admin Account

`POST /api/admin_auth/newadmin` allows creating the **initial** admin account when the `admins` collection is empty (`count === 0`). Once at least one admin exists, the endpoint requires a valid admin auth token.

Run this in PowerShell while the backend is running:

```powershell
$body = @{
  name     = "Hostel Admin"
  email    = "admin@example.com"
  role     = "admin"
  password = "YourStrongPassword123"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/admin_auth/newadmin" -Method Post -ContentType "application/json" -Body $body
```

After creation, sign in via the same unified login page at `http://localhost:3000/signin` — admin accounts are automatically redirected to `/adminhome`.

---

## API Endpoints Overview

### Auth & Room Booking
- `POST /api/auth/createuser` — Register a student account
- `POST /api/auth/login` — Unified login for students & admins (returns `role` + JWT)
- `GET /api/auth/getuser` — Get logged-in student details
- `POST /api/b/bookroom` — Book a hostel room
- `GET /api/b/detailsroom` — Get booked room details
- `GET /api/b/roomnumbers` — List room numbers/occupancy

### Gate Pass, Attendance, Mess, Complaints, Feedback & Announcements
- **Gate Pass (`/api/g`):** `POST /gatetoken`, `GET /gatetoken`, `GET /fetchlasttoken`, `POST /updateouttime`, `POST /updateintime`
- **Attendance (`/api/a`):** `POST /attend` (selfie + Python verification), `GET /attend`, `POST /newupload`, `GET /newupload/:filename`, `GET /tempupload/:filename`
- **Mess (`/api/m`):** `GET /mybill` (student), `GET /all` (admin), `PUT /update` (admin)
- **Complaints (`/api/c`):** `POST /newcomplain`, `GET /newcomplain`, `PATCH /newcomplain`, `DELETE /newcomplain`
- **Feedback (`/api/f`):** `POST /feedback` (student), `GET /feedback` (admin)
- **Announcements (`/api/an`):** `GET /all` (public), `POST /new` (admin), `DELETE /:id` (admin)

### Admin Routes
- **Admin Auth (`/api/admin_auth`):** `POST /newadmin`, `POST /adminlogin`, `GET /getadmin`
- **Admin Data (`/api/ad`):** `GET /getallusers`, `GET /allcomplains`, `GET /getallpasses`, `GET /allattendance`, `GET /stats`
- **Gate Updates (`/api/ud`):** `POST /updateouttime`, `POST /updateintime`

### Python Microservice (`http://127.0.0.1:8085`)
- `GET /` — Health check
- `POST / GET /check` — Face recognition + anti-spoofing check

---

## Mobile App (PWA) Usage

1. Connect your mobile phone and PC to the same Wi-Fi network.
2. Set `CORS_ORIGIN` in `Backend/.env` to match your PC's LAN URL if needed, and start the backend and frontend.
3. Open `http://<YOUR_PC_IP>:3000` in your phone's browser.
4. For **full PWA installation, camera scanning, and GPS geofencing**, serve the production build (`npm run build`) over **HTTPS** (modern mobile browsers restrict camera, geolocation, and install prompts on plain HTTP except `localhost`).

---

## Security Notes

- Always replace the placeholder `JWT_SECRET` and `ADMIN_JWT_SECRET` values in `Backend/.env` with strong random strings before deploying.
- Never commit `.env` files, `node_modules/`, or `Python/.venv/` (already excluded via `.gitignore`).
- Admin-only routes enforce role verification (`role === 'admin'`) using `ADMIN_JWT_SECRET`.

---

## Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m "Add your feature"`)
4. Push to your branch (`git push origin feature/your-feature`)
5. Open a Pull Request

---

## License

This project is intended for educational and hostel management use. See [Python/LICENSE](./Python/LICENSE) for license details covering the bundled anti-spoofing module.
