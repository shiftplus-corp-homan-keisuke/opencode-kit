import { Card, CardContent } from '@/components/ui/card';
import { DeliveryStats } from './types';

interface StatsCardsProps {
  stats: DeliveryStats;
}

export default function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="flex gap-4">
      <Card className="flex-1">
        <CardContent className="p-6 space-y-2">
          <p className="text-sm text-slate-600">総配送数</p>
          <p className="text-2xl font-bold text-slate-900">{stats.total.toLocaleString()}</p>
          <p className="text-xs text-green-600">{stats.change} 先月比</p>
        </CardContent>
      </Card>

      <Card className="flex-1">
        <CardContent className="p-6 space-y-2">
          <p className="text-sm text-slate-600">配送中</p>
          <p className="text-2xl font-bold text-slate-900">{stats.delivering}</p>
        </CardContent>
      </Card>

      <Card className="flex-1">
        <CardContent className="p-6 space-y-2">
          <p className="text-sm text-slate-600">配達済み</p>
          <p className="text-2xl font-bold text-slate-900">{stats.delivered}</p>
        </CardContent>
      </Card>

      <Card className="flex-1">
        <CardContent className="p-6 space-y-2">
          <p className="text-sm text-slate-600">保留中</p>
          <p className="text-2xl font-bold text-slate-900">{stats.pending}</p>
        </CardContent>
      </Card>
    </div>
  );
}
