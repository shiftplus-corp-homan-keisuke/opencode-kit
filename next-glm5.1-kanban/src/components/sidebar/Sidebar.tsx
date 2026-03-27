"use client";

import Image from "next/image";
import { Board } from "@/types";
import ThemeToggler from "./ThemeToggler";

interface SidebarProps {
  boards: Board[];
  activeBoard: Board | null;
  opened: boolean;
  darkMode: boolean;
  onSelect: (idx: number) => void;
  onDarkMode: (dark: boolean) => void;
  onClose: () => void;
  onAdd: () => void;
}

export default function Sidebar({
  boards,
  activeBoard,
  opened,
  darkMode,
  onSelect,
  onDarkMode,
  onClose,
  onAdd,
}: SidebarProps) {
  return (
    <aside
      className={`fixed z-10 hidden h-screen flex-col border-r border-lines-light bg-white py-3.2 duration-700 dark:border-lines-dark dark:bg-grey-dark sm:flex ${
        opened ? "sm:w-[26rem] lg:w-[30rem]" : "w-0"
      }`}
    >
      <figure className={`mb-[5.4rem] sm:pl-2.4 lg:pl-3.2 ${!opened ? "hidden" : ""}`}>
        <Image
          src="/images/logo-dark.svg"
          alt="logo"
          width={152}
          height={26}
          className="h-10 w-[15.2rem] dark:hidden"
        />
        <Image
          src="/images/logo-light.svg"
          alt="logo"
          width={152}
          height={26}
          className="hidden h-10 w-[15.2rem] dark:block"
        />
      </figure>

      <div className={`mb-auto flex flex-col sm:w-96 lg:w-[27.6rem] ${!opened ? "hidden" : ""}`}>
        <h2 className="mb-8 text-sm font-bold uppercase tracking-sm text-grey-medium sm:pl-2.4 lg:pl-3.2">
          All boards ({boards.length})
        </h2>
        {boards.map((board, i) =>
          board.name === activeBoard?.name ? (
            <button
              key={i}
              className="flex h-4.8 items-center rounded-r-full bg-purple text-white sm:pl-2.4 lg:pl-3.2"
            >
              <Image
                src="/images/icon-board-active.svg"
                alt="board"
                width={16}
                height={16}
                className="mr-1.2 h-[1.6rem] w-[1.6rem] lg:mr-1.6"
              />
              <span className="text-md font-bold">{board.name}</span>
            </button>
          ) : (
            <button
              key={i}
              onClick={() => onSelect(i)}
              className="marker flex h-4.8 items-center rounded-r-full text-grey-medium hover:bg-purple-low hover:text-purple dark:hover:bg-white sm:pl-2.4 lg:pl-3.2"
            >
              <Image
                src="/images/icon-board.svg"
                alt="board"
                width={16}
                height={16}
                className="idle mr-1.2 h-[1.6rem] w-[1.6rem] lg:mr-1.6"
              />
              <Image
                src="/images/icon-board-new.svg"
                alt="board"
                width={16}
                height={16}
                className="cover mr-1.2 h-[1.6rem] w-[1.6rem] lg:mr-1.6"
              />
              <span className="text-md font-bold">{board.name}</span>
            </button>
          )
        )}
        <button
          onClick={onAdd}
          className="flex h-4.8 items-center rounded-r-full hover:bg-purple-low dark:hover:bg-white sm:pl-2.4 lg:pl-3.2"
        >
          <Image
            src="/images/icon-board-new.svg"
            alt="board"
            width={16}
            height={16}
            className="mr-1.2 h-[1.6rem] w-[1.6rem] lg:mr-1.6"
          />
          <span className="text-md font-bold text-purple">+ Create New Board</span>
        </button>
      </div>

      <div className={`mb-3 sm:pl-5 lg:pl-2.4 ${!opened ? "hidden" : ""}`}>
        <ThemeToggler darkMode={darkMode} onToggle={onDarkMode} />
      </div>

      <button
        onClick={onClose}
        className={`marker flex h-4.8 items-center rounded-r-full text-grey-medium hover:bg-purple-low hover:text-purple dark:hover:bg-white sm:w-96 sm:pl-2.4 lg:w-[27.6rem] lg:pl-3.2 ${
          !opened ? "hidden" : ""
        }`}
      >
        <Image
          src="/images/icon-hide-sidebar.svg"
          alt="hide"
          width={16}
          height={16}
          className="idle mr-1.2 h-[1.6rem] w-[1.6rem] lg:mr-1.6"
        />
        <Image
          src="/images/icon-hide-sidebar-hover.svg"
          alt="hide"
          width={16}
          height={16}
          className="cover mr-1.2 h-[1.6rem] w-[1.6rem] lg:mr-1.6"
        />
        <span className="text-md font-bold">Hide Sidebar</span>
      </button>
    </aside>
  );
}
