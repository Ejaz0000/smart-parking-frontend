import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import EmptyState from '../common/EmptyState';

export default function HourlyUsageChart({ data = [] }) {
  if (!Array.isArray(data) || data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <h3 className="text-base font-semibold text-gray-800 mb-4">Hourly Usage</h3>
        <EmptyState message="No hourly usage data" />
      </div>
    );
  }

  const chartData = data.map((item) => ({
    hour: item.hour != null ? `${String(item.hour).padStart(2, '0')}:00` : item.label,
    usage: item.usage ?? item.count ?? item.value ?? 0,
    target: item.target ?? undefined,
  }));

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <h3 className="text-base font-semibold text-gray-800 mb-4">Hourly Usage</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                borderRadius: '8px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              }}
            />
            <Legend />
            <Bar dataKey="usage" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Usage" />
            {chartData.some((d) => d.target != null) && (
              <Bar dataKey="target" fill="#e5e7eb" radius={[4, 4, 0, 0]} name="Target" />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
