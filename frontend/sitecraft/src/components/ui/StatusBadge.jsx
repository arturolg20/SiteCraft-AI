const STATUS_STYLES = {
  draft: 'bg-surface-variant text-on-surface-variant',
  generating: 'bg-[#FFF3E0] text-[#E65100]',
  generated: 'bg-[#E3F2FD] text-[#1565C0]',
  published: 'bg-[#E8F5E9] text-[#2E7D32]',
}

export default function StatusBadge({ status }) {
  return (
    <span
      className={`px-2 py-1 rounded text-[10px] uppercase font-bold font-label-caps ${
        STATUS_STYLES[status] || STATUS_STYLES.draft
      }`}
    >
      {status}
    </span>
  )
}
