const STATUS_STYLES = {
  approved: 'bg-emerald-50 text-emerald-700',
  pending: 'bg-amber-50 text-amber-700',
  returned: 'bg-rose-50 text-rose-700',
  active: 'bg-emerald-50 text-emerald-700',
  blocked: 'bg-slate-100 text-slate-600',
};

export default function Badge({ status, children }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[status] || 'bg-slate-100 text-slate-700'}`}>
      {children}
    </span>
  );
}
