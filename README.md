# 💻 Laptop Asset Management System

Sistem manajemen aset laptop perusahaan berbasis web, dibangun dengan **React.js + Node.js + MySQL**.

---

## 🚀 Fitur Utama

- **Dashboard** – Statistik aset, grafik merk, OS, antivirus, status laptop
- **Asset Laptop** – CRUD lengkap dengan search, filter, pagination
- **History Pemakaian** – Timeline siapa saja yang pernah pakai laptop
- **Laporan** – Report fleksibel dengan export CSV & Print
- **Manajemen User** – Multi-role (Admin & Staff), CRUD user
- **Dark Mode** – Toggle tema gelap/terang
- **JWT Authentication** – Login aman dengan token

---

## 📁 Struktur Project

```
laptop-asset-management/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # Skema database Prisma
│   │   └── migrations/init.sql   # SQL manual (opsional)
│   ├── src/
│   │   ├── config/prisma.js       # Prisma client
│   │   ├── controllers/           # Logic bisnis
│   │   ├── middleware/            # Auth & validasi
│   │   ├── routes/                # Endpoint API
│   │   └── utils/seed.js          # Dummy data
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── layout/            # Sidebar, Header, Layout
    │   │   └── ui/                # Modal, Badge, Pagination, dll
    │   ├── contexts/              # AuthContext, ThemeContext
    │   ├── pages/                 # Dashboard, Laptops, History, Reports, Users
    │   ├── services/api.js        # Axios API service
    │   └── App.jsx
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## ⚙️ Cara Install & Menjalankan

### Prasyarat
- Node.js v18+
- MySQL 8.0+
- npm atau yarn

---

### 1️⃣ Setup Database MySQL

```bash
# Masuk ke MySQL
mysql -u root -p

# Buat database
CREATE DATABASE laptop_asset_db;
EXIT;
```

Atau jalankan file SQL:
```bash
mysql -u root -p < backend/prisma/migrations/init.sql
```

---

### 2️⃣ Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Copy file .env
cp .env.example .env

# Edit .env sesuai konfigurasi database Anda
nano .env
```

**Isi file `.env`:**
```env
DATABASE_URL="mysql://root:PASSWORD@localhost:3306/laptop_asset_db"
JWT_SECRET="ganti-dengan-secret-key-acak-yang-panjang"
JWT_EXPIRES_IN="7d"
PORT=5000
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

```bash
# Generate Prisma client
npx prisma generate

# Jalankan migrasi database
npx prisma migrate dev --name init

# Isi data dummy (opsional tapi disarankan)
npm run db:seed

# Jalankan server
npm run dev
```

Backend berjalan di: `http://localhost:5000`

---

### 3️⃣ Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Jalankan frontend
npm run dev
```

Frontend berjalan di: `http://localhost:3000`

---

## 🔑 Akun Default (Setelah Seed)

| Role  | Email                  | Password   |
|-------|------------------------|------------|
| Admin | admin@company.com      | admin123   |
| Staff | staff@company.com      | staff123   |

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint              | Deskripsi          |
|--------|-----------------------|--------------------|
| POST   | /api/auth/login       | Login user         |
| POST   | /api/auth/register    | Register (Admin only) |
| GET    | /api/auth/profile     | Profil user login  |
| PUT    | /api/auth/change-password | Ganti password |

### Laptop
| Method | Endpoint              | Deskripsi          |
|--------|-----------------------|--------------------|
| GET    | /api/laptops          | List semua laptop  |
| GET    | /api/laptops/:id      | Detail laptop      |
| POST   | /api/laptops          | Tambah laptop      |
| PUT    | /api/laptops/:id      | Update laptop      |
| DELETE | /api/laptops/:id      | Hapus (Admin only) |
| GET    | /api/laptops/stats    | Statistik laptop   |

### History
| Method | Endpoint                      | Deskripsi           |
|--------|-------------------------------|---------------------|
| GET    | /api/histories                | Semua history       |
| GET    | /api/histories/laptop/:id     | History per laptop  |
| POST   | /api/histories/laptop/:id     | Tambah history      |
| PUT    | /api/histories/:id            | Update history      |
| DELETE | /api/histories/:id            | Hapus (Admin only)  |

### Reports
| Method | Endpoint                 | Deskripsi              |
|--------|--------------------------|------------------------|
| GET    | /api/reports/assets      | Laporan semua aset     |
| GET    | /api/reports/by-user     | Laporan per user       |
| GET    | /api/reports/active-usage| Laptop aktif digunakan |
| GET    | /api/reports/history     | Laporan history        |

### Dashboard
| Method | Endpoint              | Deskripsi              |
|--------|-----------------------|------------------------|
| GET    | /api/dashboard/stats  | Statistik dashboard    |

---

## 🛡️ Keamanan

- **JWT Authentication** – Token expires 7 hari
- **Bcrypt** – Password di-hash dengan salt 12
- **Helmet.js** – HTTP security headers
- **Rate Limiting** – 100 req/15 menit per IP
- **CORS** – Dibatasi ke FRONTEND_URL
- **Input Validation** – express-validator di semua endpoint
- **SQL Injection Protection** – Prisma ORM parameterized queries
- **Role-based Access** – Admin vs Staff

---

## 🌐 Deploy ke VPS

### Backend (PM2)
```bash
npm install -g pm2
cd backend
npm run build   # jika ada
pm2 start src/index.js --name "laptop-asset-api"
pm2 save
pm2 startup
```

### Frontend (Build static)
```bash
cd frontend
npm run build
# Upload folder dist/ ke Nginx/Apache web server
```

### Nginx Config (contoh)
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    root /var/www/laptop-asset/frontend/dist;
    index index.html;
    location / { try_files $uri $uri/ /index.html; }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 📦 Tech Stack

| Layer      | Teknologi                        |
|------------|----------------------------------|
| Frontend   | React 18, Vite, Tailwind CSS     |
| Charts     | Recharts                         |
| Backend    | Node.js, Express.js              |
| Database   | MySQL 8.0                        |
| ORM        | Prisma                           |
| Auth       | JWT + Bcrypt                     |
| HTTP       | Axios                            |

---

## 🔧 Script Berguna

```bash
# Backend
npm run dev          # Development server
npm run db:seed      # Isi data dummy
npm run db:studio    # Buka Prisma Studio (GUI database)
npm run db:reset     # Reset + seed ulang database

# Frontend
npm run dev          # Development server
npm run build        # Build untuk production
npm run preview      # Preview hasil build
```
