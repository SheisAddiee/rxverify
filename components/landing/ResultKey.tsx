import { AlertTriangle, CheckCircle2, ShieldAlert, XCircle } from "lucide-react";

const OUTCOMES = [
  {
    title: "Matches the register",
    Icon: CheckCircle2,
    iconColor: "#1F9D6B",
    surfaceClass: "bg-[var(--brand-soft)] border-[#BBD8CC]",
    body: "The number is registered and the details from the pack agree with the register. Still check the seal and buy from a licensed pharmacy.",
  },
  {
    title: "Matches, with warnings",
    Icon: AlertTriangle,
    iconColor: "#7A4F00",
    surfaceClass: "bg-[var(--warning-bg)] border-[#EAD29B]",
    body: "The number is registered, but something needs a closer look: the registration is inactive or has lapsed, or a name is close but not exact.",
  },
  {
    title: "Doesn't match",
    Icon: ShieldAlert,
    iconColor: "#B42318",
    surfaceClass: "bg-[var(--error-bg)] border-[#F2C2BE]",
    body: "The number belongs to a different product or manufacturer, or the pack has expired. Don't use it until a pharmacist has checked it.",
  },
  {
    title: "Not found",
    Icon: XCircle,
    iconColor: "#B42318",
    surfaceClass: "bg-[var(--error-bg)] border-[#F2C2BE]",
    body: "The number isn't in the register. Check you typed it correctly; if you did, don't use the medicine until a pharmacist has checked it.",
  },
] as const;

export function ResultKey() {
  return (
    <section id="results-key" className="py-16 md:py-24 px-5 md:px-11 bg-[var(--bg)] text-[var(--text)]">
      <div className="max-w-[1200px] mx-auto">
        <div className="max-w-[60ch] mb-10 md:mb-12">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-[var(--text)] text-balance">
            What the results mean
          </h2>
          <p className="mt-3 text-base text-[var(--text-muted)] leading-relaxed">
            Every check ends in one of four outcomes, each backed by the register entry.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {OUTCOMES.map(({ title, Icon, iconColor, surfaceClass, body }) => (
            <div
              key={title}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 flex flex-col gap-4"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-lg border ${surfaceClass}`}
                  aria-hidden="true"
                >
                  <Icon className="w-5 h-5" style={{ color: iconColor }} />
                </span>
                <h3 className="text-lg font-semibold text-[var(--text)] leading-snug">{title}</h3>
              </div>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed m-0">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
