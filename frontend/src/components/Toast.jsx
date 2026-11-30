export default function Toast({ message, type = "success", onClose }) {
  if (!message) return null;

  const style = type === "error"
    ? "border-red-300 bg-red-50 text-red-800"
    : "border-green-300 bg-green-50 text-green-800";

  return (
    <div className={`fixed right-4 top-4 z-50 flex max-w-sm items-center gap-3 rounded border px-4 py-3 shadow-lg ${style}`} role="status">
      <span className="text-sm">{message}</span>
      {onClose ? (
        <button type="button" onClick={onClose} className="text-lg leading-none" aria-label="Close notification">
          ×
        </button>
      ) : null}
    </div>
  );
}
