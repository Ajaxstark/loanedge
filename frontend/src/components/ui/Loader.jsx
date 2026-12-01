function Loader({ message = 'Loading...', minHeight = '340px' }) {
  return (
    <div
      className="flex flex-col items-center justify-center"
      style={{ minHeight }}
    >
      <div className="h-7 w-7 animate-spin rounded-full border-[3px] border-blue-100 border-t-blue-600" />
      <p className="mt-3 text-xs text-slate-500">{message}</p>
    </div>
  );
}

export default Loader;