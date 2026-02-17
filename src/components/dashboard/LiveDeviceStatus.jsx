import { getStatusDotColor } from '../../utils/helpers';
import { timeAgo } from '../../utils/helpers';
import EmptyState from '../common/EmptyState';

export default function LiveDeviceStatus({ devices = [] }) {
  if (!Array.isArray(devices) || devices.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-800">Live Device Status</h3>
          <span className="flex items-center gap-1.5 text-xs text-gray-400">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Polling
          </span>
        </div>
        <EmptyState message="No device status data" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-800">Live Device Status</h3>
        <span className="flex items-center gap-1.5 text-xs text-gray-400">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          Polling every 10s
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-medium text-gray-500">Device</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Zone</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Last Seen</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Health</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Status</th>
            </tr>
          </thead>
          <tbody>
            {devices.map((device, idx) => {
              const status = device.status || 'OK';
              return (
                <tr key={device.device_code || idx} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-900">
                    {device.device_code || device.deviceCode}
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {device.zone || device.zone_name || '—'}
                  </td>
                  <td className="py-3 px-4 text-gray-500 text-xs">
                    {device.last_seen ? timeAgo(device.last_seen) : '—'}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            (device.health_score ?? 0) >= 80
                              ? 'bg-green-500'
                              : (device.health_score ?? 0) >= 50
                              ? 'bg-yellow-500'
                              : 'bg-red-500'
                          }`}
                          style={{ width: `${Math.min(100, device.health_score ?? 0)}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-600">{device.health_score ?? 0}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${getStatusDotColor(status)}`} />
                      <span className="text-xs font-medium text-gray-700">{status}</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
