# TaskFlow — To-Do List Manager

A responsive task manager built with React, TypeScript, Tailwind CSS and browser LocalStorage, based on the supplied TaskFlow project requirements.

## Features
- Create tasks with a required title and optional description
- Edit task titles and descriptions
- Mark tasks complete or active
- Delete tasks
- Filter by All, Active and Completed
- Search tasks by title or description
- Automatically persist tasks in browser LocalStorage
- Responsive layout and accessible labels / keyboard-operable controls

## Run locally

You need Node.js (18 or newer) and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

## Project structure

```text
taskflow/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    └── types.ts
```

## Storage
Tasks are stored in the current browser under `taskflow-tasks-v1`. Data stays on that device/browser and is not synced to a server.

## Scope notes
As specified in the project requirements, this version does not include authentication, backend storage, deadlines, priorities or multi-user collaboration.

## License
MIT
