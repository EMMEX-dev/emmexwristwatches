import { CalendarDays, Check, Circle, X } from "lucide-react";

const stages = [
  ["order_placed", "Order Placed"],
  ["payment_confirmed", "Payment Confirmed"],
  ["processing", "Processing"],
  ["ready_for_dispatch", "Ready for Dispatch"],
  ["shipped", "Shipped / Dispatched"],
  ["out_for_delivery", "Out for Delivery"],
  ["delivered", "Delivered"],
] as const;

export function OrderTimeline({
  status,
  createdAt,
  updatedAt,
  showLastUpdated = true,
}: {
  status: string;
  createdAt: string;
  updatedAt: string;
  showLastUpdated?: boolean;
}) {
  const exception = ["cancelled", "payment_failed", "delivery_failed"].includes(status);
  if (exception) {
    return (
      <div role="alert" className="border border-red-200 bg-red-50 p-5">
        <div className="flex items-center gap-3 text-red-700">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white">
            <X size={18} />
          </span>
          <p className="text-sm font-bold uppercase tracking-[0.1em]">
            {status.replaceAll("_", " ")}
          </p>
        </div>
      </div>
    );
  }

  const foundIndex = stages.findIndex(([key]) => key === status);
  const currentIndex = foundIndex < 0 ? 0 : foundIndex;

  return (
    <div>
      <ol aria-label="Order progress" className="grid gap-0 sm:grid-cols-7">
        {stages.map(([key, label], index) => {
          const complete = index < currentIndex;
          const current = index === currentIndex;
          return (
            <li
              key={key}
              className="relative grid grid-cols-[32px_1fr] gap-x-3 pb-6 last:pb-0 sm:flex sm:flex-col sm:items-center sm:gap-0 sm:pb-0 sm:text-center"
            >
              {index < stages.length - 1 && (
                <span
                  className={`absolute bottom-0 left-4 top-8 w-px sm:bottom-auto sm:left-1/2 sm:top-4 sm:h-px sm:w-full ${
                    complete ? "bg-gold" : "bg-[#e9e5dd]"
                  }`}
                  aria-hidden="true"
                />
              )}
              <span
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                  complete
                    ? "border-gold bg-gold text-[#111111] shadow-[0_0_0_4px_rgba(184,154,90,0.12)]"
                    : current
                      ? "border-[#111111] bg-[#111111] text-gold shadow-[0_0_0_4px_rgba(17,17,17,0.08)]"
                      : "border-line bg-white text-zinc-400"
                } sm:mx-auto`}
              >
                {complete ? (
                  <Check size={15} />
                ) : current ? (
                  <Circle size={9} fill="currentColor" />
                ) : (
                  <span className="text-[10px] font-bold">{index + 1}</span>
                )}
              </span>
              <p
                className={`self-center text-xs leading-5 sm:mx-auto sm:mt-3 sm:max-w-[95px] ${
                  current ? "font-bold text-[#111111]" : complete ? "font-semibold text-[#111111]" : "text-muted"
                }`}
              >
                {label}
              </p>
            </li>
          );
        })}
      </ol>
      <div className="mt-6 border-t border-line pt-5 text-xs text-muted">
        <div className={showLastUpdated ? "grid gap-3 sm:grid-cols-2" : ""}>
          <span className="flex items-start gap-2">
            <CalendarDays size={14} className="mt-0.5 shrink-0 text-gold" />
            <span>
              <strong className="block font-bold text-[#111111]">Placed</strong>
              {new Date(createdAt).toLocaleString("en-NG")}
            </span>
          </span>
          {showLastUpdated && (
            <span className="flex items-start gap-2">
              <CalendarDays size={14} className="mt-0.5 shrink-0 text-gold" />
              <span>
                <strong className="block font-bold text-[#111111]">Last updated</strong>
                {new Date(updatedAt).toLocaleString("en-NG")}
              </span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
