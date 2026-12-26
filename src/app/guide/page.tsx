import Link from "next/link";
import { AxisCareReminder } from "@/components/AxisCareReminder";
import { StaffShell } from "@/components/StaffShell";

export default function GuidePage() {
  return (
    <StaffShell>
      <h1 className="text-3xl">Eating & drinking well, and food safety</h1>
      <p className="mt-2 max-w-3xl text-[var(--muted)]">
        Practical guidance for Unique Homecare carers, aligned with the 2027 Nutrition, Hydration,
        Meals and Shopping policy. This is support for everyday care. It does not replace the care
        plan, GP, dietitian or SALT advice.
      </p>

      <div className="mt-5">
        <AxisCareReminder />
      </div>

      <section className="card mt-4 p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-teal">FOOD-01</p>
        <h2 className="text-2xl">Hydration and UTI prevention</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Offer drinks through the visit and leave a fresh drink within reach.</li>
          <li>Use everyday measures: mug ≈ 250 ml, cup or small glass ≈ 150 ml, half-cup ≈ 75–100 ml.</li>
          <li>Encourage fluids the person enjoys. Never force a drink.</li>
          <li>Watch for dark, cloudy or strong-smelling urine, pain on passing, or new urgency — these can be UTI or dehydration signs.</li>
          <li>Low intake, refusal on consecutive visits, or reduced urine needs prompt reporting.</li>
        </ul>
      </section>

      <section className="card mt-4 p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-teal">FOOD-01 · FOOD-03</p>
        <h2 className="text-2xl">Eating well with dementia and other conditions</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Dementia: familiar dishes, finger foods, smaller nourishing portions, colour contrast, and a calm mealtime. Prompt gently — do not quiz or shame.</li>
          <li>COPD: softer, easy-to-eat small meals and extra time, because eating can be tiring.</li>
          <li>Diabetes, heart disease, kidney disease: follow the individual care plan. Do not invent a universal calorie, protein or restriction target.</li>
          <li>Frailty, poor appetite or recovery: offer little and often, fortify familiar foods, and record what was actually eaten.</li>
          <li>If swallowing changes, stop and seek advice. Do not start thickeners, straws or a new texture without instructions.</li>
        </ul>
        <p className="mt-3">
          <Link href="/dementia" className="font-bold text-teal">
            Open dementia-friendly eating modes
          </Link>{" "}
          for finger foods, Lancashire comfort dishes and high-contrast plating tips.
        </p>
      </section>

      <section className="card mt-4 p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-teal">FOOD-02</p>
        <h2 className="text-2xl">Food safety, storage and leave-for-later meals</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Wash hands, clean surfaces, check dates, allergies and storage. Keep raw and ready-to-eat food separate.</li>
          <li>Cook food through. Microwave meals need stirring and standing so there are no cold spots.</li>
          <li>Keep chilled food at 5°C or below where practicable. Cover and label sandwiches promptly.</li>
          <li>Cool leftovers and refrigerate within one to two hours. Use refrigerated leftovers within 48 hours unless the label is stricter. Reheat only once, until steaming throughout. Take extra care with rice.</li>
          <li>Do not leave perishable food out for an uncertain later meal. If food is left for later, agree safe storage, access and a reminder — do not assume the person can reheat it.</li>
          <li>Record fridge or appliance failure and arrange safe alternative food.</li>
        </ul>
      </section>

      <section className="card mt-4 p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-teal">FOOD-04</p>
        <h2 className="text-2xl">Shopping checks</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Before shopping, check existing stock, dates, planned meals, the person&apos;s choices and household storage.</li>
          <li>Use the shared list and tick items already in the cupboard so supplies are not duplicated.</li>
          <li>Report items running low in time. Urgent shortage goes to the duty manager straight away.</li>
          <li>Follow the agreed financial plan, keep receipts, and explain substitutions.</li>
        </ul>
      </section>

      <section className="card mt-4 p-5">
        <h2 className="text-2xl">What to log in AxisCare</h2>
        <p className="mt-2">
          Complete the Fluid, Food & Bowel Monitoring Chart once per scheduled visit when that ADL is
          active.
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Drinks offered and accepted, and fluid consumed this visit in ml. Enter 0 if declined.</li>
          <li>Whether a fresh drink was left within reach.</li>
          <li>Meal or snack offered, what was eaten, and percentage eaten: 0%, 25%, 50%, 75% or 100%.</li>
          <li>Urine passed, colour, and any smell, cloudiness, pain or urgency.</li>
          <li>Bowel movement, Bristol Stool Chart type 1–7 if known, and days since the last movement.</li>
          <li>Amber: no bowel movement for 3+ days, under about 200 ml fluid, dark/cloudy/smelly urine, 25% or less eaten across 2 meals. Notify the office the same day.</li>
          <li>Red: choking or new swallowing difficulty, blood in urine or stool, severe pain, persistent vomiting, acute confusion, fever or sepsis. Call 111 / GP / 999 and Michelle or On-Call immediately.</li>
        </ul>
      </section>
    </StaffShell>
  );
}
