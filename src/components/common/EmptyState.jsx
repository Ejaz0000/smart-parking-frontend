import { Inbox } from 'lucide-react';

export default function EmptyState({ message = 'No data available', icon }) {
  const IconComponent = icon || Inbox;
  return (
    <div className="flex flex-col items-center justify-center py-12 text-gray-500">
      <IconComponent className="w-12 h-12 mb-3" />
      <p className="text-sm">{message}</p>
    </div>
  );
}
