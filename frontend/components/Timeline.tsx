import { fmt } from '@/lib/constants';

export default function Timeline({
  items
}: {
  items?: { status: string; note?: string; at: string; public?: boolean; by?: string }[];
}) {
  const safeItems = Array.isArray(items) ? items : [];

  if (safeItems.length === 0) {
    return (
      <div className="py-2 text-xs text-slate-500 italic">
        No progress milestones recorded yet. Inspection and repair updates will appear here.
      </div>
    );
  }

  return (
    <ol className="relative ml-2 border-l-2 border-navy-100">
      {safeItems.map((t, i) => (
        <li key={i} className="mb-4 ml-4">
          <span
            className={`absolute -left-[7px] mt-1 h-3 w-3 rounded-full border-2 border-white ${
              i === safeItems.length - 1 ? 'bg-saffron' : 'bg-navy-700'
            }`}
          />
          <p className="text-sm font-semibold text-navy-900">
            {t.status}
            {t.public === false && (
              <span className="ml-2 rounded bg-slate-200 px-1 text-[10px] font-medium text-slate-600">
                internal
              </span>
            )}
          </p>
          {t.note && <p className="text-sm text-slate-600">{t.note}</p>}
          <p className="text-xs text-slate-500">
            {fmt(t.at)}
            {t.by && t.by !== 'system' && t.by !== 'citizen' ? ` · ${t.by}` : ''}
          </p>
        </li>
      ))}
    </ol>
  );
}
