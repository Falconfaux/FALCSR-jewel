export default function Loading() {
  return (
    <div className="grid min-h-[70svh] place-items-center">
      <div className="flex flex-col items-center gap-4">
        <span className="size-10 animate-spin rounded-full border-2 border-gold/20 border-t-gold" />
        <span className="font-display text-xl text-white/50">Riya</span>
      </div>
    </div>
  );
}
