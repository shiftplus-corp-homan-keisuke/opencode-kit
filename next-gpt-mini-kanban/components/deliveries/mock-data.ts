import { Delivery, DeliveryStats } from './types';

export const mockDeliveries: Delivery[] = [
  { id: 'DEL-001', destination: '東京都渋谷区千駄ヶ谷1-1-1', status: 'delivering', date: '2025-02-13' },
  { id: 'DEL-002', destination: '大阪府大阪市中央区1-1-1', status: 'delivered', date: '2025-02-13' },
  { id: 'DEL-003', destination: '愛知県名古屋市中区1-1-1', status: 'pending', date: '2025-02-14' },
  { id: 'DEL-004', destination: '福岡県福岡市博多区1-1-1', status: 'delivering', date: '2025-02-14' },
  { id: 'DEL-005', destination: '北海道札幌市中央区1-1-1', status: 'delivered', date: '2025-02-13' },
];

export const mockStats: DeliveryStats = {
  total: 1234,
  delivering: 342,
  delivered: 856,
  pending: 36,
  change: '+12.5%',
};
