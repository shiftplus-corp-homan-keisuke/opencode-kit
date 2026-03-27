"use client";

import Image from "next/image";

export default function SidebarToggle({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      onClick={onOpen}
      className="fixed bottom-3.2 left-0 z-[1] hidden h-4.8 w-[5.6rem] items-center justify-center rounded-r-full bg-purple hover:bg-purple-light sm:flex"
    >
      <Image src="/images/icon-show-sidebar.svg" alt="show sidebar" width={10} height={14} className="h-4 w-[1rem]" />
    </button>
  );
}
