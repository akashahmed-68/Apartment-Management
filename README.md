# 🏢 Dwellio — Apartment Management System

> A full-featured, multi-tenant SaaS platform for managing apartment buildings, tenants, payments, staff, complaints, and more.

---

## 📋 Table of Contents

1. [Application Overview](#1-application-overview)
2. [Total Features](#2-total-features)
3. [Detailed Features](#3-detailed-features)
4. [User Roles & Login Process](#4-user-roles--login-process)
5. [Local Setup & Running Guide](#5-local-setup--running-guide)
6. [Deployment Guide on cPanel (Separate Frontend & Backend)](#6-deployment-guide-on-cpanel-separate-frontend--backend)
7. [Troubleshooting](#7-troubleshooting)

---

## 1. Application Overview

**Dwellio** is a multi-tenant SaaS Apartment Management System built with:

| Layer     | Technology                                                  |
|-----------|-------------------------------------------------------------|
| Frontend  | React 18 + Vite, React Router v6, React Query, Bootstrap 5  |
| Backend   | PHP 8.2 (Vanilla, no framework), PDO, Custom REST API       |
| Database  | MySQL / MariaDB                                             |
| Auth      | Bearer Token (24-hour expiry), Role-Based Access Control    |

The system supports multiple organizations (tenants) on a single installation. Each organization gets its own isolated data, users, buildings, and apartments. A Super Admin manages the entire platform from a separate admin panel.

---

## 2. Total Features

**Total: 13 Core Feature Modules**

| # | Feature Module         | Description                                              |
|---|------------------------|----------------------------------------------------------|
| 1 | Authentication         | Login, Register, Forgot/Reset Password                   |
| 2 | Buildings Management   | Add/edit/delete buildings per organization               |
| 3 | Apartments Management  | Manage apartment units, status, rent amounts             |
| 4 | Tenant/Resident Mgmt   | Add residents, assign to apartments, manage leases       |
| 5 | Payments & Rent        | Record payments, multiple payment methods, receipts      |
| 6 | Invoice Management     | Generate, track, and mark invoices paid/overdue          |
| 7 | Expense Tracking       | Log building expenses with categories and summaries      |
| 8 | Complaints & Maintenance | Submit, assign, track, and rate maintenance requests   |
| 9 | Staff Management       | Add staff, track attendance, calculate salary            |
| 10 | Visitor Management     | Register visitors, pre-approve, check-in/check-out       |
| 11 | Notice Board & Polls   | Post notices, create polls, collect votes                |
| 12 | Reports & Dashboard    | Analytics, revenue reports, occupancy stats              |
| 13 | Platform Admin Panel   | Super Admin & Platform Admin manage all organizations    |

---

## 3. Detailed Features

### 3.1 Authentication

- **Registration:** A new building owner registers with name, email, and password. The system automatically creates an organization (tenant) with a unique subdomain and assigns the `owner` role. A free-plan subscription is created automatically.
- **Login:** Email + password authentication. Returns a Bearer token valid for 24 hours.
- **Forgot Password:** User requests a reset link via email. A token is generated and stored in `password_resets` table.
- **Reset Password:** User submits new password using the reset token.
- **Profile Management:** Any logged-in user can update their name, phone, and notification preferences, or change their password.
- **Roles involved:** All roles use this module.

---

### 3.2 Buildings Management

- Building owners and managers can **create multiple buildings** under their organization.
- Each building has a name, address, and total floor count.
- Buildings can be **edited or soft-deleted** (data is preserved).
- Apartments are linked to buildings.
- **Roles:** Owner, Manager.

---

### 3.3 Apartments Management

- Each apartment belongs to a building and has: unit number, floor, rent amount, status, and description.
- **Status options:** `available`, `occupied`, `maintenance`.
- Supports **bulk status update** for multiple apartments at once.
- **Apartment statistics** endpoint shows occupancy rates.
- Tenants can be **assigned to or removed from** apartments.
- **Roles:** Owner, Manager (full access); Resident (view only).

---

### 3.4 Tenant / Resident Management

- Add residents with name, email, phone, and lease details.
- Assign residents to specific apartments with lease start/end dates.
- **Lease policy** can be configured (minimum stay in months).
- Toggle resident active/inactive status.
- View full resident profile including payment and complaint history.
- **Roles:** Owner, Manager (full CRUD); Resident (view own profile).

---

### 3.5 Payments & Rent

- Record rent payments with amount, date, and payment method.
- **Supported payment methods:** Cash, Card, Bank Transfer, bKash, Nagad, Rocket.
- Update payment status (pending → paid → failed).
- Generate and download **payment receipts**.
- Export payment records.
- View full payment history per tenant or per apartment.
- **Roles:** Owner, Manager, Accountant Staff (view/manage); Resident (pay rent, view own payments).

---

### 3.6 Invoice Management

- **Generate invoices** for one or multiple tenants at once.
- Track invoice status: `pending`, `paid`, `overdue`.
- Mark invoices as paid manually.
- **Bulk mark overdue** for all unpaid past-due invoices.
- View invoice summary (total billed, collected, outstanding).
- Delete invoices.
- **Roles:** Owner, Manager, Accountant Staff.

---

### 3.7 Expense Tracking

- Log building expenses with amount, date, category, and description.
- Create and manage **custom expense categories** (e.g., Utilities, Repairs, Cleaning).
- View **expense summary** by category and date range.
- Edit or delete expense records.
- **Roles:** Owner, Manager, Accountant Staff.

---

### 3.8 Complaints & Maintenance

- Any user can **submit a complaint/maintenance request** with title, description, and priority level.
- **Priority levels:** Low, Medium, High, Urgent.
- **Status flow:** `open` → `assigned` → `in_progress` → `completed` → `closed`.
- Managers/Owners can **assign complaints to staff** members.
- Maintenance cost can be tracked per request.
- After resolution, residents can **rate the service** (1–5 stars).
- **Roles:** Owner, Manager (full management); Technician Staff (manage assigned complaints); Resident (submit and view own complaints).

---

### 3.9 Staff Management

- Add staff members with name, email, phone, and staff type.
- **Staff types:** Technician, Security, Accountant.
- Assign staff to specific buildings.
- **Attendance tracking:** Mark daily attendance as `present`, `absent`, `half_day`, or `leave`.
- Generate **monthly attendance reports** with salary calculations.
- Deactivate staff accounts without deleting records.
- **Roles:** Owner, Manager.

---

### 3.10 Visitor Management

- Register visitors with name, contact, host resident, and purpose of visit.
- **Pre-approval system:** Residents can pre-approve expected visitors.
- Security staff can **check visitors in and out**.
- Approve or deny visitor entry.
- **Pass code generation** for pre-approved visitors.
- View visitor statistics (daily/weekly counts).
- **Roles:** Owner, Manager (full access); Security Staff (check-in/check-out); Resident (pre-approve visitors).

---

### 3.11 Notice Board & Polls

- Post **notices** visible to all users in the organization.
- Create **polls** with multiple options for community voting.
- Residents and staff can **vote on polls**.
- Managers/Owners can **close polls** to stop voting.
- Delete notices and polls.
- **Roles:** Owner, Manager (create/delete); All roles (view and vote).

---

### 3.12 Reports & Dashboard

- **Dashboard** shows key metrics: total apartments, occupied units, monthly revenue, pending complaints, active tenants.
- **Reports module** provides detailed breakdowns of revenue, expenses, occupancy, and payment history.
- Data is scoped per organization (multi-tenant isolation).
- **Roles:** Owner, Manager (full reports); Staff (limited view based on type).

---

### 3.13 Platform Admin Panel

- **Super Admin** has a completely separate login at `/admin/login`.
- Manages all organizations: activate/deactivate, change subscription plan, delete.
- Manages all users across organizations: change roles, toggle status.
- Creates and manages other Super Admins and Platform Admins.
- Views platform-wide statistics.
- **Platform Admin** has a separate login at `/platform-admin/login` with read-only access to organizations and their users.

---

## 4. User Roles & Login Process

### Role Hierarchy

```
Super Admin (Platform Level)
    └── Platform Admin (Support Level)
            └── Building Owner (Organization Owner)
                    ├── Manager
                    │       └── Staff (Technician / Security / Accountant)
                    └── Resident / Tenant
```

---

### 4.1 Super Admin

| Field       | Value                        |
|-------------|------------------------------|
| Login URL   | `http://your-app.com/admin/login` |
| Email       | `superadmin@dwellio.com`     |
| Password    | `Admin@1234` *(default seed)* |

**Permissions:**
- Full platform control
- Create/manage Platform Admins
- Activate/deactivate any organization
- Change organization subscription plans
- View all users across all organizations
- Delete organizations

> ⚠️ **Change the default password immediately after first login.**

---

### 4.2 Platform Admin

| Field       | Value                              |
|-------------|------------------------------------|
| Login URL   | `http://your-app.com/platform-admin/login` |
| Email       | `support@dwellio.com`              |
| Password    | `Support@1234` *(default seed)*    |

**Permissions:**
- View all organizations (read-only)
- View users within any organization
- Cannot modify data or settings

> ⚠️ **Change the default password immediately after first login.**

---

### 4.3 Building Owner

| Field       | Value                                      |
|-------------|--------------------------------------------|
| Login URL   | `http://your-app.com/login`                |
| How to get  | Register a new account at `/register`      |
| Demo Email  | `owner@elinahouse.com`                     |
| Demo Password | `Admin@1234` *(from seed data)*          |

**Permissions:** Full access to their organization — buildings, apartments, tenants, payments, invoices, expenses, complaints, staff, visitors, notices, reports, settings.

---

### 4.4 Manager

| Field       | Value                                      |
|-------------|--------------------------------------------|
| Login URL   | `http://your-app.com/login`                |
| How to get  | Created by the Building Owner from Settings → Users |

**Permissions:**
- Manage apartments, tenants, payments, rent, expenses, complaints, visitors, staff
- Cannot access billing/subscription settings
- Cannot create other managers (only staff accounts)

---

### 4.5 Staff

| Field       | Value                                      |
|-------------|--------------------------------------------|
| Login URL   | `http://your-app.com/login`                |
| How to get  | Created by Owner or Manager from Staff page |
| Demo (Technician) | `tech@demo.com` / `Tech@1234`      |
| Demo (Security)   | `security@demo.com` / `Security@1234` |

**Permissions by Staff Type:**

| Staff Type   | Permissions                                              |
|--------------|----------------------------------------------------------|
| Technician   | Manage complaints, manage maintenance, submit complaints, view notifications |
| Security     | Manage visitors (check-in/out), view notifications       |
| Accountant   | View payments, manage rent, manage expenses, view notifications |

---

### 4.6 Resident / Tenant

| Field       | Value                                      |
|-------------|--------------------------------------------|
| Login URL   | `http://your-app.com/login`                |
| How to get  | Created by Owner or Manager from Tenants page |

**Permissions:**
- View their assigned apartment
- Pay rent and view payment history
- Submit and track their own complaints
- Pre-approve visitors
- View notices and vote on polls

---

### Login Steps (All Roles)

1. Open the application in your browser.
2. Navigate to the appropriate login URL (see table above for each role).
3. Enter your **Email** and **Password**.
4. Click **Login**.
5. On success, you are redirected to your role-specific dashboard.
6. The auth token is stored in `localStorage` and sent as `Authorization: Bearer <token>` with every API request.
7. Token expires after **24 hours** — you will be automatically logged out.

---

## 5. Local Setup & Running Guide

### Prerequisites

Make sure you have the following installed:

- **PHP 8.1+** (with PDO and PDO_MySQL extensions enabled)
- **MySQL 5.7+ / MariaDB 10.4+**
- **Node.js 18+** and **npm**
- **XAMPP / Laragon / WAMP** (for local PHP server) or Apache/Nginx
- **Composer** (optional, not required for this vanilla PHP project)

---

### Step 1 — Clone the Repository

```bash
git clone https://github.com/your-username/dwellio.git
cd dwellio
```

---

### Step 2 — Set Up the Database

1. Open **phpMyAdmin** or your MySQL client.
2. Create a new database named `dwellio`:
   ```sql
   CREATE DATABASE dwellio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. Import the SQL dump file:
   - In phpMyAdmin: Select the `dwellio` database → **Import** → choose `dwellio.sql` → click **Go**.
   - Or via CLI:
     ```bash
     mysql -u root -p dwellio < dwellio.sql
     ```

---

### Step 3 — Configure the Backend

Open `backend/config/database.php` and update the credentials to match your local setup:

```php
$host   = '127.0.0.1';
$port   = '3306';
$dbname = 'dwellio';
$user   = 'root';
$pass   = '';          // your MySQL password
```

---

### Step 4 — Serve the Backend

**Option A — XAMPP:**
1. Copy the `backend` folder to `C:/xampp/htdocs/apartment-management-api`.
2. Start Apache and MySQL from the XAMPP Control Panel.
3. Backend will be available at: `http://localhost/apartment-management-api`

**Option B — PHP Built-in Server:**
```bash
cd backend
php -S localhost:8000
```
Backend will be available at: `http://localhost:8000`

---

### Step 5 — Configure the Frontend

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
VITE_API_URL=http://localhost/apartment-management-api
VITE_APP_NAME="Dwellio"
VITE_APP_URL=http://localhost:5173
VITE_ENABLE_REGISTRATION=true
VITE_ENABLE_FORGOT_PASSWORD=true
VITE_MOCK_AUTH=false
```

> If you used PHP built-in server on port 8000, set `VITE_API_URL=http://localhost:8000`

---

### Step 6 — Install Frontend Dependencies & Run

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at: **`http://localhost:5173`**

---

### Step 7 — Verify Everything Works

1. Open `http://localhost:5173` in your browser.
2. Go to `/login` and log in with a demo account:
   - **Owner:** `owner@elinahouse.com` / `Admin@1234`
   - **Super Admin:** Go to `/admin/login` → `superadmin@dwellio.com` / `Admin@1234`
3. You should see the dashboard with sample data.

---

### CORS Note

The backend automatically allows any `localhost` origin. If you change the frontend port, no additional CORS configuration is needed for local development.

---

## 6. Deployment Guide on cPanel (Separate Frontend & Backend)

This guide deploys:
- **Frontend (React)** → your main domain or subdomain (e.g., `app.yourdomain.com`)
- **Backend (PHP API)** → a separate subdomain (e.g., `api.yourdomain.com`)

---

### Part A — Deploy the PHP Backend

#### A1. Create a Subdomain for the API

1. Log in to **cPanel**.
2. Go to **Domains** → **Subdomains**.
3. Create subdomain: `api` → Document Root: `public_html/api` (or a custom path like `dwellio-api`).
4. Click **Create**.

---

#### A2. Upload Backend Files

1. Go to **File Manager** in cPanel.
2. Navigate to the subdomain's document root (e.g., `public_html/api`).
3. Upload all files from your local `backend/` folder here.
   - You can zip the `backend` folder locally, upload the zip, then extract it in File Manager.
4. Make sure `index.php` is directly inside `public_html/api/`.

---

#### A3. Create the Database

1. In cPanel, go to **MySQL Databases**.
2. Create a new database, e.g., `yourusername_dwellio`.
3. Create a new MySQL user with a strong password.
4. Add the user to the database with **All Privileges**.
5. Go to **phpMyAdmin**, select the new database, click **Import**, and upload `dwellio.sql`.

---

#### A4. Update Database Configuration

In File Manager, open `public_html/api/config/database.php` and update:

```php
$host   = 'localhost';          // always 'localhost' on cPanel
$port   = '3306';
$dbname = 'yourusername_dwellio';
$user   = 'yourusername_dbuser';
$pass   = 'your_strong_password';
```

---

#### A5. Configure .htaccess for Clean URLs

Make sure `public_html/api/.htaccess` contains:

```apache
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ index.php [QSA,L]
```

> The project already includes this file. Verify it is present after upload.

---

#### A6. Update CORS for Production

Open `public_html/api/index.php` and update the CORS section to allow your frontend domain:

```php
$allowedOrigins = [
    'https://app.yourdomain.com',
    'https://yourdomain.com',
];

if (in_array($origin, $allowedOrigins)) {
    header('Access-Control-Allow-Origin: ' . $origin);
} else {
    header('Access-Control-Allow-Origin: https://app.yourdomain.com');
}
```

---

#### A7. Test the Backend

Visit `https://api.yourdomain.com/auth/profile` in your browser. You should get a JSON response (likely a 401 Unauthorized error — that means the API is working correctly).

---

### Part B — Deploy the React Frontend

#### B1. Build the Frontend Locally

On your local machine:

```bash
cd frontend
```

Create a production `.env` file:

```env
VITE_API_URL=https://api.yourdomain.com
VITE_APP_NAME="Dwellio"
VITE_APP_URL=https://app.yourdomain.com
VITE_ENABLE_REGISTRATION=true
VITE_ENABLE_FORGOT_PASSWORD=true
VITE_MOCK_AUTH=false
```

Then build:

```bash
npm install
npm run build
```

This creates a `frontend/dist/` folder with all static files.

---

#### B2. Create a Subdomain for the Frontend

1. In cPanel → **Domains** → **Subdomains**.
2. Create subdomain: `app` → Document Root: `public_html/app`.
3. Click **Create**.

> Alternatively, deploy to the root domain by uploading to `public_html/` directly.

---

#### B3. Upload the Build Files

1. Go to **File Manager** → navigate to `public_html/app`.
2. Upload all contents of your local `frontend/dist/` folder here.
   - Zip the `dist` folder, upload, and extract.
3. Make sure `index.html` is directly inside `public_html/app/`.

---

#### B4. Configure .htaccess for React Router

React uses client-side routing. Without this, refreshing any page other than `/` will give a 404. Create a `.htaccess` file inside `public_html/app/`:

```apache
Options -MultiViews
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^ index.html [QSA,L]
```

---

#### B5. Enable HTTPS (SSL)

1. In cPanel → **SSL/TLS** → **Let's Encrypt SSL** (or AutoSSL).
2. Issue certificates for both `app.yourdomain.com` and `api.yourdomain.com`.
3. Make sure all URLs in your `.env` use `https://`.

---

#### B6. Test the Full Deployment

1. Open `https://app.yourdomain.com` — you should see the Dwellio home page.
2. Go to `/login` and log in with your credentials.
3. Check the browser's Network tab to confirm API calls go to `https://api.yourdomain.com`.

---

### Deployment Checklist

- [ ] Database created and SQL imported on cPanel
- [ ] `database.php` updated with production DB credentials
- [ ] Backend uploaded to API subdomain
- [ ] `.htaccess` present in backend root
- [ ] CORS updated with production frontend URL
- [ ] Frontend built with production `VITE_API_URL`
- [ ] Frontend `dist/` uploaded to frontend subdomain
- [ ] React Router `.htaccess` added to frontend root
- [ ] SSL certificates issued for both subdomains
- [ ] Default admin passwords changed

---

## 7. Troubleshooting

### ❌ "Database connection failed"

- Check `backend/config/database.php` — ensure host, dbname, user, and password are correct.
- On cPanel, the host is always `localhost`, not `127.0.0.1`.
- Make sure the MySQL user has been granted privileges on the database.

---

### ❌ "CORS error" in browser console

- The frontend origin is not in the backend's allowed list.
- Open `backend/index.php` and add your frontend URL to the allowed origins.
- Make sure there are no trailing slashes in the origin URL.

---

### ❌ 404 on page refresh (React Router)

- The `.htaccess` file for React Router is missing or not working.
- Make sure `mod_rewrite` is enabled on the server (it is on most cPanel hosts).
- Verify the `.htaccess` file is in the same folder as `index.html`.

---

### ❌ API returns 404 for all routes

- The backend `.htaccess` is missing or `mod_rewrite` is not enabled.
- Check that `index.php` is in the document root of the API subdomain.
- Verify the `RewriteRule` in `.htaccess` is pointing to `index.php`.

---

### ❌ "Invalid or expired token" after login

- The auth token expires after 24 hours. Log in again.
- If it happens immediately, check that the server clock is correct (token expiry is time-based).

---

### ❌ Blank page after deploying frontend

- Open browser DevTools → Console tab for errors.
- Most likely cause: `VITE_API_URL` was not set correctly before running `npm run build`.
- Rebuild with the correct `.env` values and re-upload the `dist/` folder.

---

### ❌ "Organization is inactive" error on login

- The organization (tenant) has been deactivated by the Super Admin.
- Log in to `/admin/login` as Super Admin and reactivate the organization from the Organizations page.

---

### ❌ Staff/Resident cannot log in

- Make sure the user account is active (`is_active = 1` in the `users` table).
- The Owner or Manager can toggle user status from the Staff or Tenants page.

---

### ❌ Images or assets not loading on cPanel

- Make sure all files from `dist/assets/` were uploaded correctly.
- Check file permissions — files should be `644`, folders should be `755`.
- In cPanel File Manager, select all files → **Change Permissions**.

---

*Built with ❤️ — Dwellio Apartment Management System*
