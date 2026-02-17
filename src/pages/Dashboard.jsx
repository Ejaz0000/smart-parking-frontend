import { useState, useCallback, useEffect } from 'react';
import api from '../api/axios';
import usePolling from '../hooks/usePolling';
import { getToday } from '../utils/helpers';
import SummaryCards from '../components/dashboard/SummaryCards';
import ZonePerformanceTable from '../components/dashboard/ZonePerformanceTable';
import HourlyUsageChart from '../components/dashboard/HourlyUsageChart';
import LiveDeviceStatus from '../components/dashboard/LiveDeviceStatus';
import Spinner from '../components/common/Spinner';
import ErrorMessage from '../components/common/ErrorMessage';

export default function Dashboard() {
  const [date, setDate] = useState(getToday());
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [deviceStatus, setDeviceStatus] = useState([]);

  const fetchSummary = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/dashboard/summary/', { params: { date } });
      setSummary(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [date]);

  const fetchDeviceStatus = useCallback(async () => {
    try {
      const res = await api.get('/devices/status/');
      setDeviceStatus(Array.isArray(res.data) ? res.data : res.data.results || []);
    } catch (err) {
      console.error('Device status poll failed:', err.message);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  usePolling(fetchSummary, 60000);

  usePolling(fetchDeviceStatus, 10000);

  const handleDateChange = (e) => {
    setDate(e.target.value);
  };

  if (loading && !summary) {
    return <Spinner />;
  }

  if (error && !summary) {
    return <ErrorMessage message={error} onRetry={fetchSummary} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500">Parking monitoring overview</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Date:</label>
          <input
            type="date"
            value={date}
            onChange={handleDateChange}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <SummaryCards data={summary} />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <HourlyUsageChart data={
          summary?.hourly_usage 
            ? Object.entries(summary.hourly_usage).map(([hour, usage]) => ({ hour: parseInt(hour), usage }))
            : summary?.hourlyUsage || []
        } />
        <ZonePerformanceTable zones={
          summary?.zone_efficiency?.map(zone => ({
            ...zone,
            efficiency: zone.percentage ?? zone.efficiency
          })) || summary?.zone_performance || summary?.zonePerformance || []
        } />
      </div>

      <LiveDeviceStatus devices={deviceStatus} />
    </div>
  );
}
