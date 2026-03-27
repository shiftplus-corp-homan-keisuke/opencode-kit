import dynamic from 'next/dynamic';

const BoardBoard = dynamic(() => import('../components/board/BoardBoard'), { ssr: false });

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-50">
            Mini Kanban
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">
            Minimal task management board
          </p>
        </header>

        <section className="bg-white dark:bg-slate-800 rounded-lg shadow-sm p-6">
          <p className="text-slate-700 dark:text-slate-300">Kanban board will be rendered here</p>
        </section>

        <section className="mt-6">
          {/* Render board component */}
          <div className="border rounded">
            {/* Load BoardBoard lazily to avoid bundling until needed */}
            {/* eslint-disable-next-line react/no-children-prop */}
            <div>
              <BoardBoard />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
