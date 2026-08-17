const colorMap = {
  blue: 'bg-blue-100 text-blue-800',
  green: 'bg-green-100 text-green-800',
  amber: 'bg-amber-100 text-amber-800',
  red: 'bg-red-100 text-red-800',
  purple: 'bg-purple-100 text-purple-800',
  gray: 'bg-gray-100 text-gray-700',
};

export default function Badge({ children, color = 'gray', className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colorMap[color] || colorMap.gray} ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status, statusMap }) {
  const config = statusMap[status] || { label: status, color: 'gray' };
  return <Badge color={config.color}>{config.label}</Badge>;
}
