import { Star } from "lucide-react";

export default function StarRating({ value, size = "text-sm" }: { value: number; size?: string }) {
  const rounded = Math.round(value);
  return (
    <span className={`${size} inline-flex items-center gap-0.5`}>
      {Array.from({ length: 5 }, (_, index) => <Star key={index} size={14} className={index < rounded ? "text-saffron" : "text-border-strong"} fill="currentColor" />)}
    </span>
  );
}
