export function AxisCareReminder() {
  return (
    <aside className="card p-4 sm:p-5 border-l-4" style={{ borderLeftColor: "#1a7a72" }}>
      <p className="text-xs font-bold uppercase tracking-wide text-teal">AxisCare reminder</p>
      <h2 className="mt-1 text-xl">Log actual intake on the Fluid, Food & Bowel Monitoring Chart</h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
        Cooking with Care helps plan meals. What the person actually ate and drank is recorded in
        AxisCare. On the Fluid, Food & Bowel Monitoring Chart, log drinks offered and fluid consumed
        in ml (mug ≈ 250 ml, cup or small glass ≈ 150 ml), confirm a fresh drink is left within
        reach, record the meal or snack and percentage eaten, and note urine or bowel warning signs.
      </p>
    </aside>
  );
}
