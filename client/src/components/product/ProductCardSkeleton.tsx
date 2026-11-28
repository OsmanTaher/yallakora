export default function ProductCardSkeleton() {
  return (
    <div
      className="flex flex-col justify-between overflow-hidden rounded-2xl bg-white border border-border-subtle shadow-xs h-full w-full animate-pulse select-none"
      aria-hidden="true"
    >
      <div className="flex flex-col flex-1">
        <div className="relative aspect-3/4 w-full bg-slate-100/90 overflow-hidden shrink-0">
          <div className="absolute top-3 right-3 h-5 w-16 bg-slate-200 rounded-full" />
        </div>

        <div
          className="p-4 flex flex-col gap-2 flex-1 justify-between"
          dir="rtl"
        >
          <div>
            <div className="h-4 bg-slate-200 rounded-md w-11/12 mb-2" />
            <div className="h-4 bg-slate-200 rounded-md w-3/5" />

            <div className="flex items-center gap-1.5 mt-3">
              <div className="w-3.5 h-3.5 rounded-full bg-slate-200 shrink-0" />
              <div className="h-3 bg-slate-200/80 rounded-md w-24" />
            </div>
          </div>
        </div>
      </div>

      <div
        className="px-4 pb-4 pt-2 border-t border-gray-50 flex items-center justify-between gap-2 mt-auto"
        dir="rtl"
      >
        <div className="h-5 bg-slate-200 rounded-md w-14" />

        <div className="h-7 w-20 bg-slate-200/90 rounded-xl" />
      </div>
    </div>
  );
}
