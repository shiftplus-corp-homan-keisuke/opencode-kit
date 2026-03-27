"use client";

import { useState } from "react";
import Image from "next/image";
import { Board } from "@/types";
import DropdownMenu from "../DropdownMenu";

interface NavbarProps {
  boards: Board[];
  activeBoard: Board | null;
  darkMode: boolean;
  onBoardSelect: (idx: number) => void;
  onBoardAdd: () => void;
  onBoardEdit: () => void;
  onBoardDelete: () => void;
  onTaskAdd: () => void;
}

export default function Navbar({
  boards,
  activeBoard,
  darkMode,
  onBoardSelect,
  onBoardAdd,
  onBoardEdit,
  onBoardDelete,
  onTaskAdd,
}: NavbarProps) {
  const canAddTask = !!(activeBoard?.columns?.length);

  return (
    <>
      {/* Desktop navbar */}
      <nav className="fixed z-50 hidden w-full border-b border-lines-light bg-white dark:border-lines-dark dark:bg-grey-dark sm:flex sm:h-[8rem] lg:h-[9.7rem]">
        <header className="flex flex-1 items-start sm:px-2.4 lg:px-3.2">
          <h1 className="mr-auto flex-1 font-bold text-black dark:text-white sm:pt-[2.8rem] sm:text-lx lg:pt-[2.9rem] lg:text-xl">
            {activeBoard?.name}
          </h1>
          <div className="flex gap-2.4 sm:pt-1.6 lg:pt-8">
            <button
              disabled={!canAddTask}
              onClick={onTaskAdd}
              className="btn-primary btn-lg w-[16.4rem]"
            >
              + Add New Task
            </button>
            <DropdownMenu>
              {(close) => (
                <>
                  <button
                    onClick={() => { onBoardEdit(); close(); }}
                    className="text-left text-ms font-medium text-grey-medium"
                  >
                    Edit Board
                  </button>
                  <button
                    onClick={() => { onBoardDelete(); close(); }}
                    className="text-left text-ms font-medium text-red"
                  >
                    Delete Board
                  </button>
                </>
              )}
            </DropdownMenu>
          </div>
        </header>
      </nav>

      {/* Mobile navbar */}
      <MobileNavbar
        boards={boards}
        activeBoard={activeBoard}
        darkMode={darkMode}
        canAddTask={canAddTask}
        onBoardSelect={onBoardSelect}
        onBoardAdd={onBoardAdd}
        onBoardEdit={onBoardEdit}
        onBoardDelete={onBoardDelete}
        onTaskAdd={onTaskAdd}
      />
    </>
  );
}

interface MobileNavbarProps {
  boards: Board[];
  activeBoard: Board | null;
  darkMode: boolean;
  canAddTask: boolean;
  onBoardSelect: (idx: number) => void;
  onBoardAdd: () => void;
  onBoardEdit: () => void;
  onBoardDelete: () => void;
  onTaskAdd: () => void;
}

function MobileNavbar({
  boards,
  activeBoard,
  darkMode,
  canAddTask,
  onBoardSelect,
  onBoardAdd,
  onBoardEdit,
  onBoardDelete,
  onTaskAdd,
}: MobileNavbarProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <nav className="fixed flex h-[6.4rem] w-full items-center border-b border-lines-light bg-white px-1.6 dark:border-lines-dark dark:bg-grey-dark sm:hidden">
      <Image src="/images/logo-mobile.svg" alt="logo" width={24} height={25} className="mr-1.6 h-10 w-2.4" />
      <h1 className="mr-0.8 text-lg font-bold text-black dark:text-white">
        {activeBoard?.name}
      </h1>
      <button
        type="button"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="mr-auto pt-2"
      >
        <Image
          src={sidebarOpen ? "/images/icon-chevron-up.svg" : "/images/icon-chevron-down.svg"}
          alt="arrow"
          width={10}
          height={7}
        />
      </button>
      <button disabled={!canAddTask} onClick={onTaskAdd} className="btn-primary btn-mb w-4.8">
        <Image src="/images/icon-add-task-mobile.svg" alt="add" width={12} height={12} />
      </button>
      <div className="ml-1.6">
        <DropdownMenu>
          {(close) => (
            <>
              <button onClick={() => { onBoardEdit(); close(); }} className="text-left text-ms font-medium text-grey-medium">Edit Board</button>
              <button onClick={() => { onBoardDelete(); close(); }} className="text-left text-ms font-medium text-red">Delete Board</button>
            </>
          )}
        </DropdownMenu>
      </div>

      {sidebarOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className={`absolute left-[5.4rem] top-[5rem] z-50 flex w-[26.4rem] flex-col gap-1.6 rounded-xl py-1.6 ${darkMode ? "bg-grey-dark" : "bg-white"} shadow-lg`}>
            <div className="flex w-96 flex-col">
              <h2 className="mb-8 pl-2.4 text-sm font-bold uppercase tracking-sm text-grey-medium">
                All boards ({boards.length})
              </h2>
              {boards.map((board, i) =>
                board.name === activeBoard?.name ? (
                  <button key={i} className="flex h-4.8 items-center rounded-r-full bg-purple pl-2.4 text-white">
                    <Image src="/images/icon-board-active.svg" alt="board" width={16} height={16} className="mr-1.2" />
                    <span className="text-md font-bold">{board.name}</span>
                  </button>
                ) : (
                  <button key={i} onClick={() => { onBoardSelect(i); setSidebarOpen(false); }} className="marker flex h-4.8 items-center rounded-r-full pl-2.4 text-grey-medium hover:bg-purple-low hover:text-purple">
                    <Image src="/images/icon-board.svg" alt="board" width={16} height={16} className="idle mr-1.2" />
                    <Image src="/images/icon-board-new.svg" alt="board" width={16} height={16} className="cover mr-1.2" />
                    <span className="text-md font-bold">{board.name}</span>
                  </button>
                )
              )}
              <button onClick={() => { onBoardAdd(); setSidebarOpen(false); }} className="flex h-4.8 items-center rounded-r-full pl-2.4 hover:bg-purple-low dark:hover:bg-white">
                <Image src="/images/icon-board-new.svg" alt="board" width={16} height={16} className="mr-1.2" />
                <span className="text-md font-bold text-purple">+ Create New Board</span>
              </button>
            </div>
          </div>
        </>
      )}
    </nav>
  );
}
