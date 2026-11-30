export default function AuthLayout({ title, children }) {
  return (
    <div className="min-h-screen bg-slate-100 py-10 px-4">
      <div className="mx-auto w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
        <h1 className="mb-5 text-2xl font-semibold text-slate-900">{title}</h1>
        {children}
      </div>
    </div>
  );
}
