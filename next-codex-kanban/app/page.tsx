'use client';

import React, { useState } from 'react';
import { KanbanProvider } from '@/lib/kanban-context';
import { KanbanBoard } from '@/components/board/kanban-board';
import { Sidebar } from '@/components/sidebar/sidebar';
import { Navbar } from '@/components/navbar/navbar';
import { TaskModal } from '@/components/modals/task-modal';
import { BoardModal } from '@/components/modals/board-modal';
import { DeleteModal } from '@/components/modals/delete-modal';

export default function HomePage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <KanbanProvider>
      <div className="flex h-screen flex-col bg-kanban-light-grey dark:bg-kanban-very-dark-grey">
        {/* Mobile Navigation */}
        <Navbar onMenuClick={() => setSidebarOpen(true)} />

        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

          {/* Board */}
          <main id="main-content" className="flex-1 overflow-hidden">
            <KanbanBoard />
          </main>
        </div>

        {/* Modals */}
        <TaskModal />
        <BoardModal />
        <DeleteModal />
      </div>
    </KanbanProvider>
  );
}
