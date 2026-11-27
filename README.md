# FairForce365 🌟
> **Fair shifts. Balanced teams. Better workdays.**

FairForce365 is a production-grade, full-stack intelligent workforce and shift scheduling platform built with **React**, **TypeScript**, **Express**, and **MongoDB**. It features an advanced **3-Tier AI Scheduling Engine** designed to ensure organizational fairness, fatigue prevention, and employee preference satisfaction.

---

## 🚀 Key Features

### 1. 🤖 Advanced Multi-Tier AI Scheduling Engine
- **Priority 1 (First Priority) — Fairness First**:
  - Target 40 hours/week (5 shifts x 8h, 2 rest days) per employee.
  - Workload variance minimization across the entire team.
  - Mandatory 2 rest days per week, staggered using 7-pattern rotational groups for continuous 24/7 team operational coverage.
  - Fair rotation of night shifts (anti-fatigue limit of 1–2 nights/week).
  - Balanced weekend duties across team members.
  - Dynamic multidimensional fairness scoring stored in MongoDB.
- **Priority 2 (Second Priority) — Conflict Resolution (Hard Constraints)**:
  - Zero leave overlaps: Strict validation against approved leave requests.
  - 16-Hour minimum rest interval: No Morning shift (06:00-14:00) after a Night shift (22:00-06:00).
  - Maximum 5 consecutive workdays (mandatory rest on day 6).
  - Maximum 2 consecutive night shifts.
  - Zero double shifts or overlapping allocations.
- **Priority 3 (Third Priority) — Employee Preferences**:
  - Matches 1st, 2nd, and 3rd shift preferences (Morning, Afternoon, Night).
  - Respects individual constraints (`avoidConsecutiveNights`, `avoidWeekends`, `avoidOvertime`).

### 2. 👥 Complete HR Admin Suite
- **Employee Management**: Full CRUD on workforce records, department assignment, role management, and status controls.
- **Schedule Planner & AI Allocator**: Week and month views with one-click multi-tier AI auto-allocation.
- **Shift Swap Governance**: Full oversight of colleague swap requests with 2-tier approval (Colleague accepts ➔ HR approves/cancels).
- **Leave Management**: Review leave requests with conflict detection against scheduled shifts.
- **Workforce Fairness & Analytics**: Real-time KPI dashboard, workload distribution curves, and fairness score audits.
- **Anonymous Complaints**: HR grievance tracking and resolution workflow.

### 3. 👤 Employee Self-Service Portal
- **My Schedule**: Personal schedule with shift times and AI allocation reasoning.
- **Shift Swap Requests**: Choose colleagues from the live directory, pick colleague shifts to swap, and track approval status.
- **My Preferences**: Set 1st, 2nd, and 3rd shift preferences and personal constraints.
- **Leave Applications**: Apply for annual, sick, or personal leave.
- **Anonymous Reporting**: Submit feedback or complaints directly to HR.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, React Hook Form, React Hot Toast
- **Backend**: Node.js, Express, TypeScript, Mongoose (MongoDB ODM), JWT Authentication, Helmet, Morgan
- **Database**: MongoDB

---

## 📦 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (Running locally on port 27017 or a MongoDB Atlas URI)

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
npm run build
npm run seed     # Populates admin, demo employees, and initial AI shifts
npm start
```
*Backend runs on `http://localhost:5000`.*

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`.*

---

## 🔑 Default Demo Accounts

- **HR Admin**:
  - Email: `admin@fairforce365.com`
  - Password: `Admin@123`
- **Employee Accounts**:
  - `priya.sharma@fairforce365.com` / `Emp@123`
  - `alex.fernandez@fairforce365.com` / `emp123`
  - `fatima.al-hassan@fairforce365.com` / `Emp@123`
  - `rahul.nair@fairforce365.com` / `Emp@123`
  - `vikram.singh@fairforce365.com` / `Emp@123`

---

## 📄 License
MIT License.
