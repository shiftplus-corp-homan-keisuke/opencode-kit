import Sidebar from './sidebar';
import StatsCards from './stats-cards';
import DeliveriesTable from './deliveries-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { mockDeliveries, mockStats } from './mock-data';

export default function DeliveriesDashboard() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-8 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">配送管理</h1>
          <div className="flex gap-3">
            <Input type="search" placeholder="検索..." className="w-[280px]" />
            <Button>新規配送</Button>
          </div>
        </div>

        <StatsCards stats={mockStats} />

        <DeliveriesTable deliveries={mockDeliveries} />
      </main>
    </div>
  );
}
