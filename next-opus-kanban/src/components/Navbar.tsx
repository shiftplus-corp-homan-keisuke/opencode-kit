"use client";

import { useState } from "react";
import { useBoardStore } from "@/store/boardStore";
import Dropdown from "./ui/Dropdown";
import ThemeToggler from "./ui/ThemeToggler";

interface NavbarProps {
  onAddBoard: () => void;
  onEditBoard: () => void;
  onDeleteBoard: () => void;
  onAddTask: () => void;
}

export default function Navbar({
  onAddBoard,
  onEditBoard,
  onDeleteBoard,
  onAddTask,
}: NavbarProps) {
  const { boards, isSidebarOpen, darkMode, getActiveBoard, selectBoard } =
    useBoardStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeBoard = getActiveBoard();

  return (
    <>
      {/* Desktop Navbar */}
      <nav className="fixed z-50 hidden w-[-webkit-fill-available] border-b border-lines-light bg-white dark:border-lines-dark dark:bg-grey-dark sm:flex sm:h-[8rem] lg:h-[9.7rem]">
        <figure
          className={`flex w-[21rem] items-center border-r border-lines-light px-2.4 dark:border-lines-dark ${
            isSidebarOpen ? "hidden" : ""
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

        <header className="flex flex-1 items-start sm:px-2.4 lg:px-3.2">
          <h1 className="mr-auto flex-1 font-bold text-black dark:text-white sm:pt-[2.8rem] sm:text-lx sm:leading-lx lg:pt-[2.9rem] lg:text-xl lg:leading-xl">
            {activeBoard?.name}
          </h1>
          <div className="flex gap-2.4 sm:pt-1.6 lg:pt-8">
            <button
              disabled={!activeBoard?.columns?.length}
              onClick={onAddTask}
              className="btn-primary btn-lg w-[16.4rem]"
            >
              + Add New Task
            </button>
            <Dropdown
              align="right"
              trigger={
                <button
                  disabled={!activeBoard?.name}
                  className="self-center disabled:opacity-25"
                >
                  <img
                    src="/images/icon-vertical-ellipsis.svg"
                    alt="options"
                    className="h-8 w-2"
                  />
                </button>
              }
            >
              <div
                className={`flex w-[19.2rem] flex-col gap-1.6 rounded-xl p-1.6 shadow-lg ${
                  darkMode ? "bg-grey-vdark" : "bg-white"
                }`}
              >
                <button
                  onClick={onEditBoard}
                  className="text-left text-ms font-medium leading-ms text-grey-medium"
                >
                  Edit Board
                </button>
                <button
                  onClick={onDeleteBoard}
                  className="text-left text-ms font-medium leading-ms text-red"
                >
                  Delete Board
                </button>
              </div>
            </Dropdown>
          </div>
        </header>
      </nav>

      {/* Mobile Navbar */}
      <nav className="fixed z-50 flex h-[6.4rem] w-[-webkit-fill-available] items-center border-b border-lines-light bg-white px-1.6 dark:border-lines-dark dark:bg-grey-dark sm:hidden">
        <figure className="mr-1.6 h-10 w-2.4">
          <img src="/images/logo-mobile.svg" alt="logo" />
        </figure>
        <h1 className="mr-0.8 text-lg font-bold leading-lg text-black dark:text-white">
          {activeBoard?.name}
        </h1>

        <Dropdown
          trigger={
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="mr-auto pt-2"
            >
              <img
                src={
                  mobileMenuOpen
                    ? "/images/icon-chevron-up.svg"
                    : "/images/icon-chevron-down.svg"
                }
                alt="arrow"
              />
            </button>
          }
        >
          <div
            className={`flex w-[26.4rem] flex-col gap-1.6 rounded-xl py-1.6 shadow-lg ${
              darkMode ? "bg-grey-dark" : "bg-white"
            }`}
          >
            <div className="flex w-96 flex-col">
              <h2 className="mb-8 pl-2.4 text-sm font-bold uppercase leading-sm tracking-sm text-grey-medium">
                All boards ({boards.length})
              </h2>
              {boards.map((board, i) =>
                board.name === activeBoard?.name ? (
                  <button
                    key={board.name}
                    className="flex h-4.8 items-center rounded-r-full bg-purple pl-2.4 text-white"
                  >
                    <img
                      src="/images/icon-board-active.svg"
                      alt="board"
                      className="mr-1.2 h-1.6 w-1.6"
                    />
                    <span className="text-md font-bold leading-md">
                      {board.name}
                    </span>
                  </button>
                ) : (
                  <button
                    key={board.name}
                    onClick={() => selectBoard(i)}
                    className="marker flex h-4.8 items-center rounded-r-full pl-2.4 text-grey-medium hover:bg-purple-low hover:text-purple dark:hover:bg-white"
                  >
                    <img
                      src="/images/icon-board.svg"
                      alt="board"
                      className="idle mr-1.2 h-1.6 w-1.6"
                    />
                    <img
                      src="/images/icon-board-new.svg"
                      alt="board"
                      className="cover mr-1.2 h-1.6 w-1.6"
                    />
                    <span className="text-md font-bold leading-md">
                      {board.name}
                    </span>
                  </button>
                )
              )}
              <button
                onClick={onAddBoard}
                className="flex h-4.8 items-center rounded-r-full pl-2.4 hover:bg-purple-low dark:hover:bg-white"
              >
                <img
                  src="/images/icon-board-new.svg"
                  alt="board"
                  className="mr-1.2 h-1.6 w-1.6"
                />
                <span className="text-md font-bold leading-md text-purple">
                  + Create New Board
                </span>
              </button>
            </div>
            <div className="pl-1.6">
              <ThemeToggler />
            </div>
          </div>
        </Dropdown>

        <button
          disabled={!activeBoard?.columns?.length}
          onClick={onAddTask}
          className="btn-primary btn-mb w-4.8"
        >
          <img src="/images/icon-add-task-mobile.svg" alt="add" />
        </button>

        <Dropdown
          align="right"
          trigger={
            <button disabled={!activeBoard?.name} className="disabled:opacity-25">
              <img
                src="/images/icon-vertical-ellipsis.svg"
                alt="options"
                className="ml-1.6 h-1.6 w-[0.369rem]"
              />
            </button>
          }
        >
          <div
            className={`flex w-[19.2rem] flex-col gap-1.6 rounded-xl p-1.6 shadow-lg ${
              darkMode ? "bg-grey-vdark" : "bg-white"
            }`}
          >
            <button
              onClick={onEditBoard}
              className="text-left text-ms font-medium leading-ms text-grey-medium"
            >
              Edit Board
            </button>
            <button
              onClick={onDeleteBoard}
              className="text-left text-ms font-medium leading-ms text-red"
            >
              Delete Board
            </button>
          </div>
        </Dropdown>
      </nav>
    </>
  );
}
