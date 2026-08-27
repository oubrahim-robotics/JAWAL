import ZelligeStar from "./ZelligeStar";

export default function Logo({ className }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className ?? ""}`}>
      <span className="stamp-ring flex h-9 w-9 shrink-0 items-center justify-center bg-surface-raised">
        <ZelligeStar className="w-5 h-5 text-cobalt" strokeWidth={2.2} spin={false} />
      </span>
      <span className="flex items-baseline gap-1.5">
        <span className="font-display text-lg tracking-tight leading-none">ATHAR</span>
        <span className="text-cobalt text-sm leading-none">أثر</span>
      </span>
    </span>
  );
}
