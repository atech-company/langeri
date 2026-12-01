import { cn } from "@/lib/utils";

const steps = [
  { key: "pending", label: "Received" },
  { key: "confirmed", label: "Confirmed" },
  { key: "processing", label: "Preparing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];

export function OrderTimeline({ status }: { status: string }) {
  if (status === "cancelled" || status === "returned") {
    return (
      <p className="border border-line bg-cream px-4 py-3 text-[12px] text-stone">
        This order was {status}. Contact us if you would like help placing a new one.
      </p>
    );
  }

  const current = steps.findIndex((step) => step.key === status);

  return (
    <ol className="flex flex-wrap items-center gap-y-3">
      {steps.map((step, index) => {
        const complete = index <= current;
        return (
          <li key={step.key} className="flex items-center">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "flex h-2.5 w-2.5 items-center justify-center rounded-full border",
                  complete ? "border-champagne bg-champagne" : "border-line bg-cream",
                  index === current && "ring-4 ring-champagne/20",
                )}
              />
              <span
                className={cn(
                  "text-[10px] uppercase tracking-[0.12em]",
                  complete ? "text-ink" : "text-stone/70",
                )}
              >
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 ? (
              <span className={cn("mx-2 h-px w-6 sm:w-10", complete ? "bg-champagne" : "bg-line")} />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
