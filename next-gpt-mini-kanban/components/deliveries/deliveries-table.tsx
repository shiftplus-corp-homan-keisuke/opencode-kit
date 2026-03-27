import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Delivery } from './types';

interface DeliveriesTableProps {
  deliveries: Delivery[];
}

const statusLabels = {
  delivering: '配送中',
  delivered: '配達済み',
  pending: '保留中',
};

const statusVariants = {
  delivering: 'default' as const,
  delivered: 'secondary' as const,
  pending: 'outline' as const,
};

export default function DeliveriesTable({ deliveries }: DeliveriesTableProps) {
  return (
    <div className="bg-white rounded-lg p-4 space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[120px]">配送ID</TableHead>
            <TableHead>宛先</TableHead>
            <TableHead className="w-[120px]">ステータス</TableHead>
            <TableHead className="w-[150px]">日時</TableHead>
            <TableHead className="w-[80px]" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {deliveries.map((delivery) => (
            <TableRow key={delivery.id}>
              <TableCell className="font-medium text-slate-900">{delivery.id}</TableCell>
              <TableCell className="text-slate-700">{delivery.destination}</TableCell>
              <TableCell>
                <Badge variant={statusVariants[delivery.status]}>
                  {statusLabels[delivery.status]}
                </Badge>
              </TableCell>
              <TableCell className="text-slate-600">{delivery.date}</TableCell>
              <TableCell>
                <button className="text-slate-400 hover:text-slate-600">⋯</button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
