function SummaryCard({
  label,
  value,
  helper,
  color = 'text-slate-900',
  icon,
  iconBg = 'bg-blue-50',
  iconColor = 'text-blue-600',
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-slate-400">
            {label}
          </p>

          <p className={`mt-2 text-[20px] font-bold ${color}`}>{value}</p>

          {helper && (
            <p className="mt-1 text-[10.5px] leading-4 text-slate-400">
              {helper}
            </p>
          )}
        </div>

        {icon && (
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconBg} ${iconColor}`}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

export default SummaryCard;