import { getSeverityColor } from '../../utils/helpers';

export default function StatusBadge({ status }) {
  if (!status) return null;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(status)}`}
    >
      {status}
    </span>
  );
}
