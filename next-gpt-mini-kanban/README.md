# Next.js Mini Kanban

Minimal kanban board built with Next.js 15, TypeScript, Tailwind CSS, and Zustand.

## Stack

- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS 4** - Utility-first styling
- **Zustand** - Lightweight state management

## Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## Project Structure

```
next-gpt-mini-kanban/
├── app/
│   ├── globals.css      # Global styles with Tailwind
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Home page
├── lib/
│   ├── types.ts         # TypeScript types
│   └── store.ts         # Zustand store
├── public/
│   ├── data.json        # Board data
│   └── images/          # Image assets
└── [config files]
```

## Development

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Notes

- The project includes a minimal Drag & Drop skeleton using @dnd-kit/core. You will need to run `npm install` to add dependencies.
- Initialize the store by visiting the app; the store will auto-load from `public/data.json` when local storage is empty.

## License

MIT
