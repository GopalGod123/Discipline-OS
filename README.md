# Discipline OS

A minimal dark-themed personal life operating system for staying consistent with work, gym, diet, IELTS preparation, sleep, hydration, and recovery.

This app is not a markdown viewer or generic productivity dashboard. It is a time-based daily execution system designed to help a remote worker know what to do now, what comes next, and what has already been completed.

## Features

- Chronological daily timeline with task completion
- Browser reminders for scheduled tasks
- Push Pull Legs gym planner with exercise demo links
- Vegetarian high-protein diet planner
- Hydration tracking
- Bloating tracker
- Dashboard with daily progress, streaks, weight trend, and history
- Local-first data storage using `localStorage`
- Mobile-first responsive UI
- PWA support with offline caching

## Tech Stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- Lucide React icons
- Browser Notification API
- Service Worker + Web App Manifest

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

Create a production build:

```bash
npm run build
```

Clean generated cache:

```bash
npm run clean
```

## App Pages

- `/` - Daily timeline
- `/gym` - Gym planner
- `/diet` - Diet and health tracking
- `/dashboard` - Progress, streaks, weight, and history
- `/settings` - Weight logging, notifications, profile, and data notes

## Customization

The app is configured through simple JSON files:

- `data/schedule.json` - Daily timeline schedule
- `data/gym.json` - Gym split, exercises, sets, reps, notes, and video links
- `data/diet.json` - Meal plan, protein estimates, calories, and notes

You can edit these files directly to customize the routine.

## Data Storage

All user progress is stored locally in the browser using `localStorage`.

Tracked records include:

- Completed timeline tasks
- Gym exercise completion
- Water intake
- Bloating level
- Weight logs
- Daily history
- Streak data

No backend or external database is used yet.

## Notifications

The app uses the Browser Notification API. Enable reminders from the Timeline page or Settings page. Once permission is granted, the app schedules reminders before upcoming tasks.

Note: fully background push notifications on mobile require platform/browser support and may need a server-backed push system in the future.

## PWA

The app includes:

- `public/manifest.webmanifest`
- `public/sw.js`
- client-side service worker registration

It can be installed to a mobile home screen when served over HTTPS or from a supported local development environment.

## Project Goal

Discipline OS helps reduce chaos, overthinking, and inconsistency by turning the day into a clear execution timeline.

The goal is simple:

Know what to do now, complete it, and keep building consistency.
