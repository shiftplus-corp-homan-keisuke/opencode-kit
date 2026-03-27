"use client";

import Image from "next/image";

interface ThemeTogglerProps {
  darkMode: boolean;
  onToggle: (dark: boolean) => void;
}

export default function ThemeToggler({ darkMode, onToggle }: ThemeTogglerProps) {
  return (
    <div className="flex h-4.8 items-center justify-center rounded-lg bg-grey-light dark:bg-grey-vdark sm:w-[23.5rem] lg:w-[25.1rem]">
      <Image src="/images/icon-light-theme.svg" alt="light" width={16} height={16} />
      <div className="toggle mx-[2.367rem] flex">
        <input
          type="checkbox"
          checked={darkMode}
          onChange={(e) => onToggle(e.target.checked)}
          id="theme-switch"
          className="invisible absolute h-0 w-0"
        />
        <label htmlFor="theme-switch" />
      </div>
      <Image src="/images/icon-dark-theme.svg" alt="dark" width={16} height={16} />
    </div>
  );
}
