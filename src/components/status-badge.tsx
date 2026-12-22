import { useI18n } from "@/lib/i18n";
import type { OrderStatus } from "@/lib/order-rules";
import { cn } from "@/lib/utils";

const styles: Record<OrderStatus, string> = {
  PENDING: "border-warning/40 bg-warning/15 text-warning",
  APPROVED: "border-success/40 bg-success/15 text-success",
  REJECTED: "border-destructive/40 bg-destructive/15 text-destructive",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useI18n();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        styles[status],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {t(`status${status}`)}
    </span>
  );
}
