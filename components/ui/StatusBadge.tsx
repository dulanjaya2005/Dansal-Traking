interface Props {
  status: 'pending' | 'approved' | 'rejected' | 'open' | 'closed';
  className?: string;
}

const configs = {
  pending: { label: 'රැඳී ඇත', dot: 'bg-amber-400', cls: 'badge-pending' },
  approved: { label: 'අනුමත', dot: 'bg-emerald-400', cls: 'badge-open' },
  rejected: { label: 'ප්‍රතික්ෂේප', dot: 'bg-red-400', cls: 'badge-rejected' },
  open: { label: 'විවෘතයි', dot: 'bg-emerald-400', cls: 'badge-open' },
  closed: { label: 'වසා ඇත', dot: 'bg-red-400', cls: 'badge-closed' },
};

export default function StatusBadge({ status, className = '' }: Props) {
  const config = configs[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-sinhala font-medium ${config.cls} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}
