function EmptyState({
  icon: Icon,
  title = 'No data',
  description = '',
  action,
}) {
  return (
    <div className="flex min-h-[340px] flex-col items-center justify-center px-6 text-center">
      {Icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-blue-100 bg-blue-50">
          <Icon className="h-6 w-6 text-blue-600" />
        </div>
      )}

      <h3 className="mt-4 text-sm font-semibold text-slate-900">{title}</h3>

      {description && (
        <p className="mt-1 max-w-sm text-xs leading-5 text-slate-500">
          {description}
        </p>
      )}

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export default EmptyState;