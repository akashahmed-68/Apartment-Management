# Dwellio — Software Requirements Specification (SRS)

**Version:** 2.1  
**Last Updated:** April 2026  
**Project:** Dwellio — Multi-Tenant Apartment Management SaaS  
**Stack:** PHP (Backend REST API) + React.js (Frontend) + MySQL  
**Status:** Active Development

---

## 1. Project Overview

Dwellio is a multi-tenant SaaS platform for apartment management. Multiple property owners or management companies (organizations) can manage their buildings, apartments, residents, payments, expenses, and operational workflows — all with complete data isolation between organizations.

### Goals
- Standardize role-based access control (RBAC)
- Separate platform-level and organization-level access
- Support Bangladesh-specific workflows (bKash, Nagad, Rocket payments)
- Provide self-service tools for residents

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js + Vite, Bootstrap 5, React Query, React Router v6 |
| Backend | PHP 8 (custom REST API, no framework) |
| Database | MySQL 8 |
| Auth | Bearer Token (stored in DB) |
| Deployment | XAMPP (local), Apache + MySQL |

---

## 3. Role Hierarchy

```
Platform Level
├── Super Admin (Root)       — full platform control
└── Platform Admin (Support) — read-only + limited assist

Organization Level  (Owner > Manager > Staff)
├── Owner                    — full org control
│   └── Manager              — daily operations + accountant work
│       └── Staff
│           ├── Technician   — complaints + maintenance
│           ├── Security     — visitors
│           └── Accountant   — payments + expenses (optional)
└── Resident                 — self-service
```

---

## 4. Permission Matrix

| Permission | Super Admin | Platform Admin | Owner | Manager | Technician | Security | Accountant | Resident |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| view-apartments | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ |
| manage-apartments | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| manage-tenants | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| view-payments | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ |
| manage-rent | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ |
| manage-expenses | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ |
| view-reports | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| billing-access | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| submit-complaint | ✅ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ |
| manage-complaints | ✅ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| manage-maintenance | ✅ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| manage-buildings | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| manage-visitors | ✅ | ❌ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ |
| view-notifications | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| manage-users | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| manage-staff | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| view-org-data | ❌ | ✅ | — | — | — | — | — | — |

---

## 5. Modules & Features

### Module 1: Super Admin Panel ✅
- Login / Logout / Profile
- Platform dashboard (orgs, users, revenue stats)
- Organization management (activate/suspend, plan change, delete)
- User management (role change, activate/suspend)
- Super Admin management (create, toggle)
- Platform Admin management (create, list)

### Module 2: Platform Admin ✅
- Separate login portal (`/platform-admin/login`)
- Read-only view of all organizations and their users
- Cannot delete orgs or change billing

### Module 3: Authentication ✅
- Register (creates organization + owner user)
- Login with Bearer token (24h expiry)
- Logout, Profile, Update Profile
- Change Password, Forgot Password, Reset Password
- Login response includes `staff_type` + `permissions` array

### Module 4: Building Management ✅
- CRUD for buildings
- Each building linked to an organization

### Module 5: Apartment Management ✅
- CRUD for apartments (number, floor, rent, status)
- Status: `available` / `occupied` / `maintenance`
- Bulk status update
- Statistics (occupancy rate)

### Module 6: Resident Management ✅
- CRUD for residents
- Assign to apartment + create lease
- Deactivate (frees apartment, expires lease)

### Module 7: Payment Management ✅
- Record payments (cash/bKash/Nagad/Rocket/bank/card)
- Payment status update
- Receipt view
- CSV export
- Late fee tracking

### Module 8: Invoice Automation ✅
- Bulk generate invoices for all active leases
- Duplicate prevention (same lease + same month)
- Mark invoice as paid → auto-creates payment record
- Bulk overdue marking
- Monthly summary stats

### Module 9: Expense Tracking ✅
- Expense CRUD with categories
- Category management (name + color)
- Monthly income vs expense summary
- Category-wise breakdown

### Module 10: Complaint & Maintenance ✅
- Submit complaints with priority (low/medium/high/urgent)
- Status flow: open → assigned → in_progress → resolved
- Technician assign (from org users)
- 1–5 star rating after resolution
- Soft delete

### Module 11: Reports & Analytics ✅
- Monthly revenue chart (last 12 months)
- Occupancy rate (donut chart)
- Payment method breakdown
- Collection rate
- Maintenance summary by priority
- CSV export

### Module 12: Visitor Management ✅
- Visitor entry (name, phone, purpose, apartment)
- Pre-approve with 6-digit pass code
- Approve / Deny / Check-in / Check-out
- Today's stats (inside now, pending, denied)

### Module 13: Staff Attendance ✅
- Staff CRUD (name, role, salary)
- Daily attendance: Present / Absent / Half Day / Leave
- Monthly salary report (pro-rated calculation)

### Module 14: Notice Board & Community ✅
- Publish notices (normal / urgent)
- Notice expiry date
- Community polls with multiple options
- One vote per user, results shown after voting

### Module 15: Dashboard ✅
- Total apartments, occupied, vacant
- Active residents, monthly revenue
- Pending complaints, overdue payments
- Recent activity feed
- Quick actions, plan usage indicator

---

## 6. Database Schema

### Core Tables (dwellio.sql)
| Table | Description |
|---|---|
| `plans` | Subscription plans (Free/Standard/Premium) |
| `tenants` | Organizations (multi-tenant root) |
| `subscriptions` | Org subscription records |
| `super_admins` | Platform root admins |
| `super_admin_tokens` | Auth tokens for super admins |
| `users` | Org-level users (owner/manager/staff/resident) |
| `auth_tokens` | Auth tokens for org users |
| `password_resets` | Password reset tokens |
| `roles` | RBAC roles (global + per-org) |
| `permissions` | Permission definitions |
| `user_roles` | User ↔ Role mapping |
| `role_permissions` | Role ↔ Permission mapping |
| `buildings` | Buildings per org |
| `apartments` | Apartments per building |
| `residents` | Residents per apartment |
| `leases` | Lease agreements |
| `invoices` | Rent invoices |
| `payments` | Payment records |
| `maintenance_requests` | Complaints & maintenance tickets |
| `files` | File uploads |
| `notifications` | System notifications |
| `activity_logs` | Audit trail |
| `rent_history` | Rent change history |

### Migration Tables
| Table | Migration File |
|---|---|
| `expense_categories`, `expenses` | `expense_tracking_migration.sql` |
| `maintenance_requests` (rating columns) | `complaint_enhancement_migration.sql` |
| `visitors` | `visitor_management_migration.sql` |
| `staff`, `staff_attendance` | `staff_attendance_migration.sql` |
| `notices`, `polls`, `poll_options`, `poll_votes` | `notice_board_migration.sql` |
| `platform_admins`, `platform_admin_tokens`, `staff_type` column | `role_system_update_migration.sql` |

---

## 7. API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/login | Login |
| POST | /auth/register | Register new org + owner |
| POST | /auth/logout | Logout |
| GET | /auth/profile | Get profile |
| PUT | /auth/profile | Update profile |
| PUT | /auth/password | Change password |
| POST | /auth/forgot-password | Request reset link |
| POST | /auth/reset-password | Reset password |

### Buildings
| Method | Endpoint | Description |
|---|---|---|
| GET | /buildings | List buildings |
| POST | /buildings | Create building |
| PUT | /buildings/{id} | Update building |
| DELETE | /buildings/{id} | Delete building |

### Apartments
| Method | Endpoint | Description |
|---|---|---|
| GET | /apartments | List apartments |
| POST | /apartments | Create apartment |
| GET | /apartments/{id} | Get apartment |
| PUT | /apartments/{id} | Update apartment |
| DELETE | /apartments/{id} | Delete apartment |
| GET | /apartments/statistics | Occupancy stats |
| POST | /apartments/bulk-update-status | Bulk status update |
| GET | /apartments/{id}/tenants | List residents |
| POST | /apartments/{id}/tenants | Assign resident |

### Residents
| Method | Endpoint | Description |
|---|---|---|
| GET | /tenants | List residents |
| POST | /tenants | Create resident |
| GET | /tenants/{id} | Get resident |
| PUT | /tenants/{id} | Update resident |
| DELETE | /tenants/{id} | Deactivate resident |

### Payments
| Method | Endpoint | Description |
|---|---|---|
| GET | /payments | List payments |
| POST | /payments | Record payment |
| GET | /payments/{id} | Get payment |
| PUT | /payments/{id}/status | Update status |
| GET | /payments/{id}/receipt | Get receipt |
| GET | /payments/export | Export CSV |

### Invoices
| Method | Endpoint | Description |
|---|---|---|
| GET | /invoices | List invoices |
| GET | /invoices/summary | Monthly summary |
| POST | /invoices/generate | Bulk generate |
| POST | /invoices/{id}/mark-paid | Mark as paid |
| PUT | /invoices/{id}/status | Update status |
| POST | /invoices/mark-overdue | Bulk overdue |
| DELETE | /invoices/{id} | Delete invoice |

### Expenses
| Method | Endpoint | Description |
|---|---|---|
| GET | /expenses | List expenses |
| GET | /expenses/summary | Monthly summary |
| POST | /expenses | Create expense |
| PUT | /expenses/{id} | Update expense |
| DELETE | /expenses/{id} | Delete expense |
| GET | /expenses/categories | List categories |
| POST | /expenses/categories | Create category |
| DELETE | /expenses/categories/{id} | Delete category |

### Complaints
| Method | Endpoint | Description |
|---|---|---|
| GET | /complaints | List complaints |
| POST | /complaints | Submit complaint |
| GET | /complaints/{id} | Get complaint |
| PUT | /complaints/{id} | Update complaint |
| PUT | /complaints/{id}/status | Update status |
| PUT | /complaints/{id}/assign | Assign technician |
| POST | /complaints/{id}/rate | Rate resolution |
| GET | /complaints/staff | List assignable staff |
| DELETE | /complaints/{id} | Delete complaint |

### Visitors
| Method | Endpoint | Description |
|---|---|---|
| GET | /visitors | List visitors |
| GET | /visitors/stats | Today's stats |
| POST | /visitors | Create entry |
| PUT | /visitors/{id}/checkin | Check in |
| PUT | /visitors/{id}/checkout | Check out |
| PUT | /visitors/{id}/approve | Approve |
| PUT | /visitors/{id}/deny | Deny |
| DELETE | /visitors/{id} | Delete record |

### Staff
| Method | Endpoint | Description |
|---|---|---|
| GET | /staff | List staff |
| POST | /staff | Create staff |
| PUT | /staff/{id} | Update staff |
| DELETE | /staff/{id} | Deactivate staff |
| GET | /staff/attendance | Get attendance by date |
| POST | /staff/attendance | Save attendance |
| GET | /staff/attendance/report | Monthly salary report |

### Notices & Polls
| Method | Endpoint | Description |
|---|---|---|
| GET | /notices | List notices |
| POST | /notices | Create notice |
| DELETE | /notices/{id} | Delete notice |
| GET | /polls | List polls |
| POST | /polls | Create poll |
| POST | /polls/{id}/vote | Vote |
| PUT | /polls/{id}/close | Close poll |
| DELETE | /polls/{id} | Delete poll |

### Reports
| Method | Endpoint | Description |
|---|---|---|
| GET | /reports | Get all report data |

### Super Admin
| Method | Endpoint | Description |
|---|---|---|
| POST | /admin/login | Super admin login |
| POST | /admin/logout | Logout |
| GET | /admin/profile | Profile |
| GET | /admin/stats | Platform stats |
| GET | /admin/organizations | List orgs |
| PUT | /admin/organizations/{id}/toggle | Activate/Suspend |
| PUT | /admin/organizations/{id}/plan | Change plan |
| DELETE | /admin/organizations/{id} | Delete org |
| GET | /admin/users | List all users |
| PUT | /admin/users/{id}/role | Change role |
| PUT | /admin/users/{id}/toggle | Activate/Suspend |
| GET | /admin/super-admins | List super admins |
| POST | /admin/super-admins | Create super admin |
| PUT | /admin/super-admins/{id}/toggle | Toggle status |
| GET | /admin/platform-admins | List platform admins |
| POST | /admin/platform-admins | Create platform admin |

### Platform Admin
| Method | Endpoint | Description |
|---|---|---|
| POST | /platform-admin/login | Login |
| POST | /platform-admin/logout | Logout |
| GET | /platform-admin/profile | Profile |
| GET | /platform-admin/organizations | List orgs (read-only) |
| GET | /platform-admin/organizations/{id}/users | List org users |

---

## 8. Subscription Plans

| Plan | Price | Max Apartments | Reports | Support |
|---|---|---|---|---|
| Free | ৳0/month | 5 | ❌ | Community |
| Standard | ৳1,000/month | 60 | ✅ | Email |
| Premium | ৳1,500/month | Unlimited | ✅ | Priority |

---

## 9. Migration Run Order

For a fresh installation, run SQL files in this order:

```
1. dwellio.sql
2. expense_tracking_migration.sql
3. complaint_enhancement_migration.sql
4. visitor_management_migration.sql
5. staff_attendance_migration.sql
6. notice_board_migration.sql
7. role_system_update_migration.sql
```

---

## 10. Demo Credentials

| Role | Email | Password |
|---|---|---|
| Owner | owner@demo.com | password |
| Super Admin | superadmin@dwellio.com | password |
| Platform Admin | (create via Super Admin panel) | — |
