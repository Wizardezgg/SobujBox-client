<div align="center">

# SobujBox — Client

**Direct farm-to-home harvest pre-order platform for Bangladesh.**  
Reserve single-origin seasonal harvests straight from verified cooperatives across 64 districts.

[![Live Demo](https://img.shields.io/badge/Live_Site-sobujbox.vercel.app-F97316?style=for-the-badge&logo=vercel&logoColor=white)](https://sobujbox.vercel.app)
[![API Status](https://img.shields.io/badge/API-sobuj--box--server.vercel.app-0EA5E9?style=for-the-badge&logo=express&logoColor=white)](https://sobuj-box-server.vercel.app/api/health)
[![Server Repo](https://img.shields.io/badge/Server_Repo-SobujBox--server-0F172A?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Wizardezgg/SobujBox-server)

<br />

![Next.js](https://img.shields.io/badge/Next.js-16.5-0F172A?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.3-0EA5E9?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-Charts-F97316?style=flat-square)
![Gemini AI](https://img.shields.io/badge/Gemini_AI-Assistant-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)

</div>

---

## Features

### Public Marketplace
- **Home:** live **Ending Soon** hero highlight card and open harvest batches fetched directly from MongoDB
- **Harvest Batches (`/batches`):** server-side search, category/district filters, sorting, and pagination
- **Batch Details (`/batches/[id]`):** stock progress bar, farm summary, reviews, and live BDT pre-order calculator
- **About (`/about`):** overview of the verified cooperative pre-order model

### Auth & Role Protection
- **BetterAuth** email/password sign-up & login plus **Google OAuth**
- Automatic **JWT exchange** (`Authorization: Bearer`) with cross-site session fallback for strict browsers
- Role-protected dashboards for **Buyers (`user`)**, **Farm Operators (`operator`)**, and **Admins (`admin`)**

### Role Dashboards
| Role | Highlights |
|---|---|
| **Buyer** (`/dashboard/user`) | KPI cards, **Spending** bar chart (`Daily / Week / Month`), **Spending by crop** donut chart, **Orders by status**, **Most bought crops**, active delivery tracker, **3-segment order progress bars**, **Pay Now** retry for unpaid orders, **PDF invoice download** (`jspdf`), post-delivery ratings/reviews, and payment history |
| **Operator** (`/dashboard/operator`) | **Revenue by crop** donut chart, **Kg sold per batch** bars, full-width **Revenue** bar chart (`Daily / Week / Month`), 2-column **Add Batch** form with ImgBB upload & **Gemini AI description writer**, **My Batches** tabs + **Edit Batch** modal, status transitions, and batch buyer lists |
| **Admin** (`/dashboard/admin`) | Platform KPIs, Recharts revenue-by-category chart, **Crops CRUD** (active/inactive toggle + delete protection), **User & Operator verification**, All Batches, and Transactions |
| **Shared Profile** (`/dashboard/profile`) | Circular avatar preview with ImgBB photo upload and fixed `+88` 11-digit Bangladesh phone formatting |

### AI Harvest Assistant (`/assistant`)
- Powered by **Google Gemini** (`@google/genai`, `gemini-3.5-flash-lite`) via the Express backend (API key stays strictly server-side)
- Grounded in live MongoDB open batches and active crops to suggest matching harvests with exact BDT pricing and remaining kg

### UX & Accessibility
- Working **Light / Dark mode** toggle (`next-themes`)
- Responsive collapsible dashboard sidebar (auto-adapts across mobile, laptop, and desktop)
- Toast feedback (`sonner`), loading skeletons, base pointer/disabled cursors, and custom `404` page

---

## Tech Stack & Packages

| Category | Packages |
|---|---|
| **Core** | `next` (`16.5.3`), `react` (`19.3.1`), `react-dom` (`19.3.1`), `typescript` |
| **Styling & Motion** | `tailwindcss` (`4.3.3`), `@tailwindcss/turbopack`, `framer-motion`, `next-themes`, `clsx`, `tailwind-merge` |
| **UI & Charts** | `lucide-react`, `recharts`, `sonner` |
| **Forms & Validation** | `react-hook-form`, `@hookform/resolvers`, `zod` |
| **Utilities** | `jspdf` (PDF invoice download) |

---

## Environment Variables

Create `.env.local` in the project root *(never commit this file)*:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
```

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

```bash
npm run build   # production build
npm start       # run production server
```

---

<div align="center">
  Built for <strong>SobujBox</strong> · Deployed on <strong>Vercel</strong>
</div>
