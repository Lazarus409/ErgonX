/**
 * Soft colour behind the app so its glass surfaces have something to frost:
 * faint cyan, blue and violet glows from the ErgonX mark, fixed to the
 * viewport. Its parent must be `relative isolate` so the glows sit above the
 * canvas colour and below every piece of content.
 */
export default function AmbientBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden print:hidden">
      <div className="absolute -left-40 -top-32 h-[36rem] w-[36rem] rounded-full bg-accent-aqua/15 blur-[120px]" />
      <div className="absolute -right-40 top-[18%] h-[40rem] w-[40rem] rounded-full bg-primary/12 blur-[140px]" />
      <div className="absolute -bottom-48 left-[30%] h-[34rem] w-[34rem] rounded-full bg-[#7c5cff]/12 blur-[130px]" />
    </div>
  );
}
