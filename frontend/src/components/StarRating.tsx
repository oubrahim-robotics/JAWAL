export default function StarRating({ value, size = "text-sm" }: { value: number; size?: string }) {
  const rounded = Math.round(value);
  return (
    <span className={`${size} text-saffron tracking-tight`}>
      {"★".repeat(rounded)}
      <span className="text-border-strong">{"★".repeat(5 - rounded)}</span>
    </span>
  );
}
