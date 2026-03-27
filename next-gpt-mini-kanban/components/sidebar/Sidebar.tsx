import React from 'react';
import type { Board } from '../../lib/types';
import { useKanbanStore } from '../../lib/store';

type Props = { boards?: Board[] };

export default function Sidebar({ boards }: Props) {
  const storeBoards = useKanbanStore((s) => s.boards);
  const setActive = useKanbanStore((s) => s.setActiveBoard);
  const list = boards ?? storeBoards;

  return (
    <aside className="w-64 border-r bg-white dark:bg-slate-900 p-4">
      <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-4">Boards</h2>
      <ul className="space-y-2">
        {list.map((b, i) => (
          <li key={b.name + i}>
            <button
              onClick={() => setActive(i)}
              className="w-full text-left px-3 py-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {b.name}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
