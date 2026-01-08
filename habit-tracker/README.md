# Daily Habit Tracker

A professional, sleek daily habit tracker web application with a modern dark design aesthetic. Build and maintain positive habits through visual tracking, streaks, and progress analytics.

## Features

- **Habit Management**: Create, edit, delete, and archive habits
- **Daily Tracking**: Mark habits as complete with beautiful animations
- **Streak Tracking**: Monitor current and longest streaks for each habit
- **Progress Analytics**: View completion rates, weekly trends, and calendar heatmaps
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Dark Theme**: Modern dark UI with a carefully designed color palette

## Tech Stack

### Frontend
- React 18 with TypeScript
- Tailwind CSS for styling
- Zustand for state management
- Framer Motion for animations
- Recharts for charts and graphs
- Lucide React for icons
- date-fns for date handling

### Backend
- Node.js with Express.js (TypeScript)
- PostgreSQL with Prisma ORM
- JWT authentication with refresh tokens
- Zod for validation

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy the environment file and configure:
   ```bash
   cp .env.example .env
   ```

4. Update the `.env` file with your database credentials:
   ```
   DATABASE_URL="postgresql://user:password@localhost:5432/habit_tracker"
   ACCESS_TOKEN_SECRET="your-secret-key"
   REFRESH_TOKEN_SECRET="your-refresh-secret-key"
   ```

5. Generate Prisma client and push schema:
   ```bash
   npm run db:generate
   npm run db:push
   ```

6. Start the development server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173) in your browser

## Project Structure

```
habit-tracker/
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── ui/         # Base UI components
│   │   │   ├── habits/     # Habit-related components
│   │   │   ├── stats/      # Statistics components
│   │   │   └── layout/     # Layout components
│   │   ├── pages/          # Page components
│   │   ├── stores/         # Zustand stores
│   │   ├── api/            # API client and services
│   │   ├── types/          # TypeScript types
│   │   ├── utils/          # Utility functions
│   │   └── styles/         # CSS styles
│   └── public/             # Static assets
│
├── backend/
│   ├── src/
│   │   ├── controllers/    # Route controllers
│   │   ├── services/       # Business logic
│   │   ├── routes/         # Express routes
│   │   ├── middleware/     # Express middleware
│   │   ├── utils/          # Utility functions
│   │   └── types/          # TypeScript types
│   └── prisma/             # Database schema
│
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user

### Habits
- `GET /api/habits` - List all habits
- `POST /api/habits` - Create new habit
- `GET /api/habits/:id` - Get habit details
- `PUT /api/habits/:id` - Update habit
- `DELETE /api/habits/:id` - Delete habit
- `POST /api/habits/:id/complete` - Mark habit as complete
- `DELETE /api/habits/:id/complete` - Remove completion

### Statistics
- `GET /api/stats/overview` - Dashboard overview stats
- `GET /api/stats/habits/:id` - Detailed habit statistics
- `GET /api/stats/weekly` - Weekly completion summary
- `GET /api/stats/monthly` - Monthly completion heatmap

## License

MIT
