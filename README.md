# Prewise – Request Management System

Prewise is a full-stack request management application that allows users to create, submit, track, and review requests through a centralized dashboard. It also includes AI-powered information extraction to convert plain-text input into structured request details.

## Live Application

[Prewise – Live Demo](https://prewise-request-management-blue.vercel.app/)

## Features

- Role-based dashboard with Creator and Reviewer views.
- Create and manage requests.
- AI-powered extraction of request details from text.
- Automatic categorization and priority assignment.
- Submit, approve, reject, and cancel requests.
- Track request status and activity.
- Dashboard statistics for requests, pending items, approvals, and drafts.
- Persistent data storage using Supabase.
- API validation using Zod.
- Responsive user interface.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack application framework |
| React | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Supabase | PostgreSQL database |
| Groq AI | Structured information extraction |
| Zod | API validation |
| Vercel | Application deployment |

## User Roles

### Creator
- Create new requests.
- Generate structured request details using AI.
- Submit requests for review.
- Cancel eligible requests.
- Track request status.

### Reviewer
- View submitted requests.
- Approve requests.
- Reject requests.

## Request Workflow

The application follows a simple request lifecycle:

- Draft – Request created but not submitted.
- Submitted – Request sent for review.
- Approved – Request approved by the reviewer.
- Rejected – Request rejected by the reviewer.
- Cancelled – Request cancelled.

## Project Structure

```text
prewise-request-management/
├── app/
│   ├── api/
│   │   ├── extract/
│   │   │   └── route.ts
│   │   └── requests/
│   │       └── route.ts
│   ├── components/
│   │   ├── Dashboard.tsx
│   │   ├── RequestForm.tsx
│   │   ├── RequestTable.tsx
│   │   └── StatsCards.tsx
│   ├── lib/
│   │   ├── requests.ts
│   │   ├── supabase.ts
│   │   └── validations.ts
│   ├── types/
│   │   └── request.ts
│   ├── page.tsx
│   └── layout.tsx
├── public/
├── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Yash-19-2004/prewise-request-management.git
```

### 2. Navigate to the Project

```bash
cd prewise-request-management
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory and add the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
GROQ_API_KEY=your_groq_api_key
```

### 5. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the application.

## Database

Supabase PostgreSQL is used to store request information, including:

- Request ID
- Title
- Description
- Status
- Creator
- Category
- Priority
- Summary
- Creation timestamp

## Deployment

The application is deployed using Vercel.

**Live URL:**  
https://prewise-request-management-blue.vercel.app/

## Developer

**Yash Jaswal**

B.Tech – Computer Science and Engineering  
Graduation Year: 2027

GitHub: [Yash-19-2004](https://github.com/Yash-19-2004)

---

Developed as part of a Full Stack Engineering Assignment.
