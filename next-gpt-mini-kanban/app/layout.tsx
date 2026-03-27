import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mini Kanban",
  description: "Minimal kanban board",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-slate-50 dark:bg-slate-900 min-h-screen">
        {children}
      </body>
    </html>
  );
}
