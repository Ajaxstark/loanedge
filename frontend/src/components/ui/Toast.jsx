import { useEffect } from 'react';

const variants = {
  success: {
    bg: 'bg-emerald-50 border-emerald-200',
    text: 'text-emerald-800',
    icon: (
      <path d="m5 12 4 4L19 6" />
    ),
  },
  error: {
    bg: 'bg-red-50 border-red-200',
    text: 'text-red-800',
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v5" />
        <path d="M12 17h.01" />
      </>
    ),
  },
  info: {
    bg: 'bg-blue-50 border-blue-200',
    text: 'text-blue-800',
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5" />
        <path d="M12 8h.01" />
      </>
    ),
  },
};

function Toast({
  open,
  type = 'success',
  message,
  onClose,
  duration = 3500,
}) {
  useEffect(() => {
    if (!open) return;

    const timer = setTimeout(() => {
      onClose?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [open, duration, onClose]);

  if (!open) return null;

  const variant = variants[type] || variants.success;

  return (
    <div className="fixed right-6 top-6 z-[110] w-full max-w-sm">
      <div
        className={`flex items-start gap-3 rounded-lg border px-4 py-3 shadow-lg ${variant.bg}`}
      >
        <svg
          className={`mt-0.5 h-4 w-4 shrink-0 ${variant.text}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          {variant.icon}
        </svg>

        <p className={`flex-1 text-xs leading-5 font-medium ${variant.text}`}>
          {message}
        </p>

        <button
          type="button"
          onClick={onClose}
          className={`text-xs ${variant.text} opacity-60 hover:opacity-100`}
        >
          ✕
        </button>
      </div>
    </div>
  );
}

export default Toast;