"use client";

import { useState, ReactNode } from "react";
import Image from "next/image";

interface DropdownMenuProps {
  children: ReactNode | ((close: () => void) => ReactNode);
}

export default function DropdownMenu({ children }: DropdownMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="outline-none" type="button">
        <Image src="/images/icon-vertical-ellipsis.svg" alt="options" width={6} height={26} className="h-[2.6rem] w-[0.6rem]" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className="absolute right-0 z-50 mt-4 flex w-[19.2rem] flex-col gap-1.6 rounded-xl bg-white p-1.6 shadow-lg dark:bg-grey-vdark"
            onClick={(e) => e.stopPropagation()}
          >
            {typeof children === "function"
              ? (children as (close: () => void) => ReactNode)(() => setOpen(false))
              : children}
          </div>
        </>
      )}
    </div>
  );
}
