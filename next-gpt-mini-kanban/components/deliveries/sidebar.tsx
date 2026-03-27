export default function Sidebar() {
  return (
    <aside className="w-[280px] bg-slate-900 min-h-screen flex flex-col">
      <div className="flex items-center gap-3 p-5 pb-6">
        <div className="w-10 h-10 bg-blue-500 rounded-xl" />
        <h1 className="text-white text-lg font-semibold">配送管理</h1>
      </div>

      <nav className="flex flex-col gap-1 px-3">
        <a href="#" className="flex items-center gap-3 px-3 py-3 bg-slate-800 rounded-lg">
          <span className="text-xl">📊</span>
          <span className="text-white text-sm font-medium">ダッシュボード</span>
        </a>
        <a href="#" className="flex items-center gap-3 px-3 py-3 hover:bg-slate-800/50 rounded-lg transition">
          <span className="text-xl">📦</span>
          <span className="text-slate-300 text-sm font-medium">配送一覧</span>
        </a>
        <a href="#" className="flex items-center gap-3 px-3 py-3 hover:bg-slate-800/50 rounded-lg transition">
          <span className="text-xl">👥</span>
          <span className="text-slate-300 text-sm font-medium">顧客管理</span>
        </a>
      </nav>
    </aside>
  );
}
