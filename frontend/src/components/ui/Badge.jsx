function Badge({ label, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10.5px] font-semibold capitalize ${className}`}
    >
      {label}
    </span>
  );
}

export default Badge;