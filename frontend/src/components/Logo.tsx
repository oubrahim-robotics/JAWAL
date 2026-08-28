export default function Logo({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/jwala-trimmed.png"
      alt="Jawal"
      className={`h-9 w-auto ${className ?? ""}`}
    />
  );
}
