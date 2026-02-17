import { useState, useMemo } from 'react';
import { getEfficiencyBgColor } from '../../utils/helpers';
import SearchInput from '../common/SearchInput';
import EmptyState from '../common/EmptyState';

export default function ZonePerformanceTable({ zones = [] }) {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('zone_name');
  const [sortDir, setSortDir] = useState('asc');

  const filtered = useMemo(() => {
    if (!Array.isArray(zones)) return [];
    let data = [...zones];

    if (search) {
      const q = search.toLowerCase();
      data = data.filter((z) =>
        (z.zone_name || z.zoneName || '').toLowerCase().includes(q)
      );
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
  }, [zones, search, sortField, sortDir]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <span className="text-gray-300 ml-1">↕</span>;
    return <span className="ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>;
  };

  const columns = [
    { key: 'zone_name', label: 'Zone' },
    { key: 'target', label: 'Target' },
    { key: 'actual', label: 'Actual' },
    { key: 'efficiency', label: 'Efficiency %' },
  ];

  if (zones.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <h3 className="text-base font-semibold text-gray-800 mb-4">Zone Performance</h3>
        <EmptyState message="No zone performance data" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h3 className="text-base font-semibold text-gray-800">Zone Performance</h3>
        <div className="w-full sm:w-64">
          <SearchInput value={search} onChange={setSearch} placeholder="Search zones..." />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              {columns.map((col) => (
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
            {filtered.map((zone, idx) => {
              const efficiency = zone.efficiency ?? 0;
              return (
                <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-900">
                    {zone.zone_name || zone.zoneName}
                  </td>
                  <td className="py-3 px-4 text-gray-600">{zone.target ?? '—'}</td>
                  <td className="py-3 px-4 text-gray-600">{zone.actual ?? '—'}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${getEfficiencyBgColor(efficiency)}`}>
                      {efficiency.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="py-8 text-center text-gray-400">
                  No matching zones
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
