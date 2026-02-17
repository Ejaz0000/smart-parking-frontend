import { useState, useCallback, useMemo } from 'react';
import { Download, CheckCircle2 } from 'lucide-react';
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

const SEVERITY_OPTIONS = [
  { value: 'INFO', label: 'Info' },
  { value: 'WARNING', label: 'Warning' },
  { value: 'CRITICAL', label: 'Critical' },
];

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [acknowledging, setAcknowledging] = useState(null);

  const [severityFilter, setSeverityFilter] = useState('');
  const [zoneFilter, setZoneFilter] = useState('');
  const [activeOnly, setActiveOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const fetchAlerts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/alerts/');
      const data = Array.isArray(res.data) ? res.data : res.data.results || [];
      setAlerts(data);
    } catch (err) {
      setError(err.message || 'Failed to load alerts');
    } finally {
      setLoading(false);
    }
  }, []);

  usePolling(fetchAlerts, 30000);

  const zones = useMemo(() => {
    const set = new Set(alerts.map((a) => a.zone || a.zone_name).filter(Boolean));
    return [...set].sort();
  }, [alerts]);

  const filtered = useMemo(() => {
    let data = [...alerts];

    if (severityFilter) {
      data = data.filter((a) => (a.severity || '').toUpperCase() === severityFilter);
    }

    if (zoneFilter) {
      data = data.filter((a) => (a.zone || a.zone_name) === zoneFilter);
    }

    if (activeOnly) {
      data = data.filter((a) => !a.acknowledged && !a.is_acknowledged);
    }

    if (search) {
      const q = search.toLowerCase();
      data = data.filter(
        (a) =>
          (a.device || a.device_code || '').toLowerCase().includes(q) ||
          (a.message || '').toLowerCase().includes(q) ||
          (a.alert_type || a.type || '').toLowerCase().includes(q)
      );
    }

    return data;
  }, [alerts, severityFilter, zoneFilter, activeOnly, search]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const handleAcknowledge = async (alertId) => {
    try {
      setAcknowledging(alertId);
      await api.patch(`/alerts/${alertId}/acknowledge/`);
      setAlerts((prev) =>
        prev.map((a) =>
          (a.id === alertId) ? { ...a, acknowledged: true, is_acknowledged: true } : a
        )
      );
    } catch (err) {
      console.error('Failed to acknowledge alert:', err.message);
    } finally {
      setAcknowledging(null);
    }
  };

  const handleExportCSV = () => {
    const columns = [
      { label: 'Device', accessor: (a) => a.device || a.device_code },
      { label: 'Zone', accessor: (a) => a.zone || a.zone_name },
      { label: 'Type', accessor: (a) => a.alert_type || a.type },
      { label: 'Message', accessor: 'message' },
      { label: 'Severity', accessor: 'severity' },
      { label: 'Created At', accessor: (a) => a.created_at ? formatDateTime(a.created_at) : '' },
      { label: 'Acknowledged', accessor: (a) => (a.acknowledged || a.is_acknowledged) ? 'Yes' : 'No' },
    ];
    const csv = toCSV(filtered, columns);
    downloadCSV(csv, 'alerts_export.csv');
  };

  const updateFilter = (setter) => (val) => {
    setter(val);
    setCurrentPage(1);
  };

  if (loading && alerts.length === 0) return <Spinner />;
  if (error && alerts.length === 0) return <ErrorMessage message={error} onRetry={fetchAlerts} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Alerts</h1>
          <p className="text-sm text-gray-500">{filtered.length} alerts</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="flex flex-col sm:flex-row flex-wrap gap-3 items-end">
        <div className="flex-1 min-w-48">
          <SearchInput value={search} onChange={updateFilter(setSearch)} placeholder="Search alerts..." />
        </div>
        <SelectFilter
          value={severityFilter}
          onChange={updateFilter(setSeverityFilter)}
          options={SEVERITY_OPTIONS}
          label="Severity"
          allLabel="All Severities"
        />
        <SelectFilter
          value={zoneFilter}
          onChange={updateFilter(setZoneFilter)}
          options={zones}
          label="Zone"
          allLabel="All Zones"
        />
        <div className="flex items-center gap-2 pb-0.5">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={activeOnly}
              onChange={(e) => {
                setActiveOnly(e.target.checked);
                setCurrentPage(1);
              }}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-600">Active only</span>
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="No alerts found" icon={CheckCircle2} />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Device</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Zone</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Type</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Message</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Severity</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Created At</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Acknowledged</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500">Action</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((alert, idx) => {
                  const isAcknowledged = alert.acknowledged || alert.is_acknowledged;
                  return (
                    <tr key={alert.id || idx} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-900">
                        {alert.device || alert.device_code || '—'}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {alert.zone || alert.zone_name || '—'}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {alert.alert_type || alert.type || '—'}
                      </td>
                      <td className="py-3 px-4 text-gray-600 max-w-xs truncate">
                        {alert.message || '—'}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={alert.severity} />
                      </td>
                      <td className="py-3 px-4 text-gray-500 text-xs whitespace-nowrap">
                        {alert.created_at ? formatDateTime(alert.created_at) : '—'}
                      </td>
                      <td className="py-3 px-4">
                        {isAcknowledged ? (
                          <span className="text-xs text-green-600 font-medium">✓ Yes</span>
                        ) : (
                          <span className="text-xs text-gray-400">No</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {!isAcknowledged && (
                          <button
                            onClick={() => handleAcknowledge(alert.id)}
                            disabled={acknowledging === alert.id}
                            className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
                          >
                            {acknowledging === alert.id ? 'Sending...' : 'Acknowledge'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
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
