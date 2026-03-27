"use client";

import { useBoardStore } from "@/store/boardStore";
import ThemeToggler from "./ui/ThemeToggler";

interface SidebarProps {
  onAddBoard: () => void;
}

export default function Sidebar({ onAddBoard }: SidebarProps) {
  const {
    boards,
    currentIdx,
    isSidebarOpen,
    selectBoard,
    toggleSidebar,
    getActiveBoard,
  } = useBoardStore();

  const activeBoard = getActiveBoard();

  return (
    <>
      <aside
        className={`fixed z-10 hidden h-screen flex-col border-r border-lines-light bg-white py-3.2 duration-700 dark:border-lines-dark dark:bg-grey-dark sm:flex ${
          isSidebarOpen ? "sm:w-[26rem] lg:w-[30rem]" : "w-0"
        }`}
      >
        <figure
          className={`mb-[5.4rem] sm:pl-2.4 lg:pl-3.2 ${
            !isSidebarOpen ? "hidden" : ""
          }`}
        >
          <img
            src="/images/logo-dark.svg"
            alt="logo"
            className="h-10 w-60 dark:hidden"
          />
          <img
            src="/images/logo-light.svg"
            alt="logo"
            className="hidden h-10 w-60 dark:block"
          />
        </figure>

        <div
          className={`mb-auto flex flex-col sm:w-96 lg:w-[27.6rem] ${
            !isSidebarOpen ? "hidden" : ""
          }`}
        >
          <h2 className="mb-8 text-sm font-bold uppercase leading-sm tracking-sm text-grey-medium sm:pl-2.4 lg:pl-3.2">
            All boards ({boards.length})
          </h2>

          {boards.map((board, i) =>
            board.name === activeBoard?.name ? (
              <button
                key={board.name}
                className="flex h-4.8 items-center rounded-r-full bg-purple text-white sm:pl-2.4 lg:pl-3.2"
              >
                <img
                  src="/images/icon-board-active.svg"
                  alt="board"
                  className="mr-1.2 h-1.6 w-1.6 lg:mr-1.6"
                />
                <span className="text-md font-bold leading-md">
                  {board.name}
                </span>
              </button>
            ) : (
              <button
                key={board.name}
                onClick={() => selectBoard(i)}
                className="marker flex h-4.8 items-center rounded-r-full text-grey-medium hover:bg-purple-low hover:text-purple dark:hover:bg-white sm:pl-2.4 lg:pl-3.2"
              >
                <img
                  src="/images/icon-board.svg"
                  alt="board"
                  className="idle mr-1.2 h-1.6 w-1.6 lg:mr-1.6"
                />
                <img
                  src="/images/icon-board-new.svg"
                  alt="board"
                  className="cover mr-1.2 h-1.6 w-1.6 lg:mr-1.6"
                />
                <span className="text-md font-bold leading-md">
                  {board.name}
                </span>
              </button>
            )
          )}

          <button
            onClick={onAddBoard}
            className="flex h-4.8 items-center rounded-r-full hover:bg-purple-low dark:hover:bg-white sm:pl-2.4 lg:pl-3.2"
          >
            <img
              src="/images/icon-board-new.svg"
              alt="board"
              className="mr-1.2 h-1.6 w-1.6 lg:mr-1.6"
            />
            <span className="text-md font-bold leading-md text-purple">
              + Create New Board
            </span>
          </button>
        </div>

        <div
          className={`mb-3 sm:pl-5 lg:pl-2.4 ${!isSidebarOpen ? "hidden" : ""}`}
        >
          <ThemeToggler />
        </div>

        <button
          className={`marker flex h-4.8 items-center rounded-r-full text-grey-medium hover:bg-purple-low hover:text-purple dark:hover:bg-white sm:w-96 sm:pl-2.4 lg:w-[27.6rem] lg:pl-3.2 ${
            !isSidebarOpen ? "hidden" : ""
          }`}
          onClick={() => toggleSidebar(false)}
        >
          <img
            src="/images/icon-hide-sidebar.svg"
            alt="hide"
            className="idle mr-1.2 h-1.6 w-1.6 lg:mr-1.6"
          />
          <img
            src="/images/icon-hide-sidebar-hover.svg"
            alt="hide"
            className="cover mr-1.2 h-1.6 w-1.6 lg:mr-1.6"
          />
          <span className="text-md font-bold leading-md">Hide Sidebar</span>
        </button>
      </aside>

      {/* Sidebar Toggle Button */}
      <button
        onClick={() => toggleSidebar(true)}
        className={`fixed bottom-3.2 left-0 z-[1] hidden h-4.8 w-[5.6rem] items-center justify-center rounded-r-full bg-purple hover:bg-purple-light sm:flex ${
          isSidebarOpen ? "sm:hidden" : ""
        }`}
      >
        <img
          src="/images/icon-show-sidebar.svg"
          alt="show"
          className="h-4 w-1.6"
        />
      </button>
    </>
  );
}
