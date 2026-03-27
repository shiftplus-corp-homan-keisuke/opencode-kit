import React, { useEffect } from 'react';
import Sidebar from '../sidebar/Sidebar';
import DragDropContext from './DragDropContext';
import TaskCard from './TaskCard';
import BoardColumn from './BoardColumn';
import { useKanbanStore } from '../../lib/store';

export default function BoardBoard() {
  const boards = useKanbanStore((s) => s.boards);
  const activeIdx = useKanbanStore((s) => s.activeBoardIndex);
  const initBoards = useKanbanStore((s) => s.initBoards);

  useEffect(() => {
    // initialize from public/data.json if needed
    void initBoards().then(() => {
      // ensure stable ids after load
      void useKanbanStore.getState()._ensureIds?.();
    });
  }, [initBoards]);

  const active = boards[activeIdx];

  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1 p-6">
        {!active ? (
          <div className="text-center text-slate-500">No board selected</div>
        ) : (
          <DragDropContext>
            <div>
              <h3 className="text-2xl font-bold mb-4">{active.name}</h3>
              <div className="grid grid-flow-col auto-cols-min gap-4 overflow-x-auto">
                {active.columns.map((col) => (
                  <section key={col.id ?? col.name} className="w-80">
                    {/* Use BoardColumn which handles droppable area and tasks */}
                    {/* eslint-disable-next-line react/jsx-no-undef */}
                    <BoardColumn column={col} />
                  </section>
                ))}
              </div>
            </div>
          </DragDropContext>
        )}
      </div>
    </div>
  );
}
