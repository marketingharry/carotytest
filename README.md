# Caroty

Caroty is a simple responsive web app that helps you lock distraction time and unlock it by completing productive tasks.

## Tech Stack
- React + TypeScript + Vite
- Tailwind CSS
- localStorage for persistence (no backend)

## Features
- Set a daily blocked distraction limit (minutes/day)
- Use default blocked activities and add custom ones
- Manage tasks with difficulty and completion state
- Automatic unlock totals with cap at the daily limit
- Dashboard with progress, remaining locked time, completed tasks, and unlocked time per activity

## File Structure

```
.
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
└── src
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── types.ts
    └── components
        ├── Card.tsx
        └── ProgressBar.tsx
```

## Run locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start dev server:
   ```bash
   npm run dev
   ```
3. Build production bundle:
   ```bash
   npm run build
   ```
4. Preview production build:
   ```bash
   npm run preview
   ```
