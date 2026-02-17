import SummaryCard from '../common/SummaryCard';
import { Car, ParkingCircle, Radio, Bell } from 'lucide-react';

export default function SummaryCards({ data }) {
  if (!data) return null;

  const cards = [
    {
      title: 'Total Parking Events',
      value: data.total_parking_events ?? data.totalParkingEvents ?? 0,
      icon: <Car className="w-6 h-6" />,
      color: 'blue',
    },
    {
      title: 'Current Occupancy',
      value: data.current_occupancy ?? data.currentOccupancy ?? 0,
      icon: <ParkingCircle className="w-6 h-6" />,
      color: 'green',
    },
    {
      title: 'Active Devices',
      value: data.active_devices ?? data.activeDevices ?? 0,
      icon: <Radio className="w-6 h-6" />,
      color: 'purple',
    },
    {
      title: 'Total Alerts',
      value: data.total_alerts ?? data.totalAlerts ?? 0,
      icon: <Bell className="w-6 h-6" />,
      color: 'red',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <SummaryCard key={card.title} {...card} />
      ))}
    </div>
  );
}
