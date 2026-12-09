export default function TicketImageStrip({ images = [] }) {
  if (!images.length) return null;

  const visible = images.slice(0, 5);

  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {visible.map((url) => (
        <img
          key={url}
          src={url}
          alt=""
          loading="lazy"
          className="h-14 w-14 rounded-md border border-slate-100 object-cover dark:border-neutral-800"
        />
      ))}
      {images.length > visible.length && (
        <div className="flex h-14 w-14 items-center justify-center rounded-md border border-slate-100 bg-slate-50 text-[11px] font-semibold text-slate-600 dark:border-neutral-800 dark:bg-neutral-800 dark:text-neutral-300">
          +{images.length - visible.length}
        </div>
      )}
    </div>
  );
}
