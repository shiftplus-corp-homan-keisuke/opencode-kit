"use client";

import { useBoardStore } from "@/store/boardStore";

export default function ThemeToggler() {
  const { darkMode, toggleDarkMode } = useBoardStore();

  return (
    <div className="flex h-4.8 items-center justify-center rounded-lg bg-grey-light dark:bg-grey-vdark sm:w-[23.5rem] lg:w-[25.1rem]">
      <img
        src="/images/icon-light-theme.svg"
        className="h-6 w-6"
        alt="light"
      />
      <div className="toggle mx-[2.367rem] flex">
        <input
          type="checkbox"
          checked={darkMode}
          onChange={(e) => toggleDarkMode(e.target.checked)}
          name="switch"
          id="switch"
          className="invisible absolute h-0 w-0"
        />
        <label
          htmlFor="switch"
          className={`relative h-8 w-16 cursor-pointer rounded-2xl bg-purple p-1 hover:bg-purple-light ${
            darkMode ? "move" : ""
          }`}
        />
      </div>
      <img src="/images/icon-dark-theme.svg" className="h-6 w-6" alt="dark" />
    </div>
  );
}
