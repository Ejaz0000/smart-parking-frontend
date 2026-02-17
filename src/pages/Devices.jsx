import { useState, useCallback, useMemo } from 'react';
import { Download } from 'lucide-react';
import api from '../api/axios';
import usePolling from '../hooks/usePolling';
import { formatDateTime, toCSV, downloadCSV } from '../utils/helpers';
import SearchInput from '../components/common/SearchInput';
import SelectFilter from '../components/common/SelectFilter';
import Pagination from '../components/common/Pagination';
import Spinner from '../components/common/Spinner';
import ErrorMessage from '../components/common/ErrorMessage';
import EmptyState from '../components/common/EmptyState';
import StatusBadge from '../components/common/StatusBadge';

const PAGE_SIZE = 10;

export default function Devices() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState('');
  const [sortField, setSortField] = useState('device_code');
  const [sortDir, setSortDir] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);

  const fetchDevices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/devices/status/');
      const data = Array.isArray(res.data) ? res.data : res.data.results || [];
      setDevices(data);
    } catch (err) {
      setError(err.message || 'Failed to load devices');
    } finally {
      setLoading(false);
    }
  }, []);

  usePolling(fetchDevices, 30000);

  const zones = useMemo(() => {
    const set = new Set(devices.map((d) => d.zone || d.zone_name).filter(Boolean));
    return [...set].sort();
  }, [devices]);

  const filtered = useMemo(() => {
    let data = [...devices];

    if (search) {
      const q = search.toLowerCase();
      data = data.filter(
        (d) =>
          (d.device_code || d.deviceCode || '').toLowerCase().includes(q) ||
          (d.zone || d.zone_name || '').toLowerCase().includes(q)
      );
    }

    if (zoneFilter) {
      data = data.filter((d) => (d.zone || d.zone_name) === zoneFilter);
    }

    data.sort((a, b) => {
      const aVal = a[sortField] ?? '';
      const bVal = b[sortField] ?? '';
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return sortDir === 'asc'
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });

    return data;
  }, [devices, search, zoneFilter, sortField, sortDir]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const handleSearch = (val) => {
    setSearch(val);
    setCurrentPage(1);
  };
  const handleZoneFilter = (val) => {
    setZoneFilter(val);
    setCurrentPage(1);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const handleExportCSV = () => {
    const columns = [
      { label: 'Device Code', accessor: (d) => d.device_code || d.deviceCode },
      { label: 'Zone', accessor: (d) => d.zone || d.zone_name },
      { label: 'Health Score', accessor: 'health_score' },
      { label: 'Status', accessor: 'status' },
      { label: 'Last Seen', accessor: (d) => d.last_seen ? formatDateTime(d.last_seen) : '' },
      { label: 'Active Alerts', accessor: (d) => d.active_alert_count ?? d.activeAlertCount ?? 0 },
    ];
    const csv = toCSV(filtered, columns);
    downloadCSV(csv, 'devices_export.csv');
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <span className="text-gray-300 ml-1">↕</span>;
    return <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>;
  };

  if (loading && devices.length === 0) return <Spinner />;
  if (error && devices.length === 0) return <ErrorMessage message={error} onRetry={fetchDevices} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Devices</h1>
          <p className="text-sm text-gray-500">{devices.length} total devices</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchInput value={search} onChange={handleSearch} placeholder="Search by device code..." />
        </div>
        <SelectFilter
          value={zoneFilter}
          onChange={handleZoneFilter}
          options={zones}
          label="Zone"
          allLabel="All Zones"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="No devices found" />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  {[
                    { key: 'device_code', label: 'Device Code' },
                    { key: 'zone', label: 'Zone' },
                    { key: 'health_score', label: 'Health Score' },
                    { key: 'status', label: 'Status' },
                    { key: 'last_seen', label: 'Last Seen' },
                    { key: 'active_alert_count', label: 'Active Alerts' },
                  ].map((col) => (
                    <th
                      key={col.key}
                      onClick={() => handleSort(col.key)}
                      className="text-left py-3 px-4 font-medium text-gray-500 cursor-pointer hover:text-gray-700 select-none"
                    >
                      {col.label}
                      <SortIcon field={col.key} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.map((device, idx) => (
                  <tr key={device.device_code || idx} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 font-medium text-gray-900">
                      {device.device_code || device.deviceCode}
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {device.zone || device.zone_name || '—'}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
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
                        <span className="text-xs text-gray-600 w-8">{device.health_score ?? 0}%</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={device.status || 'OK'} />
                    </td>
                    <td className="py-3 px-4 text-gray-500 text-xs">
                      {device.last_seen ? formatDateTime(device.last_seen) : '—'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${
                        (device.active_alert_count ?? device.activeAlertCount ?? 0) > 0
                          ? 'bg-red-100 text-red-700'
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        {device.active_alert_count ?? device.activeAlertCount ?? 0}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-4 pb-3">
            <Pagination
              totalItems={filtered.length}
              pageSize={PAGE_SIZE}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
