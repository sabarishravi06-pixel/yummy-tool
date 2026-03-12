import { Badge } from "@/components/ui/badge";
import { OrderStatus } from "../backend.d";

const statusConfig: Record<string, { label: string; className: string }> = {
  [OrderStatus.pending]: { label: "Pending", className: "status-pending" },
  [OrderStatus.preparing]: {
    label: "Preparing",
    className: "status-preparing",
  },
  [OrderStatus.ready]: { label: "Ready", className: "status-ready" },
  [OrderStatus.delivered]: {
    label: "Delivered",
    className: "status-delivered",
  },
  [OrderStatus.cancelled]: {
    label: "Cancelled",
    className: "status-cancelled",
  },
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  const config = statusConfig[status] ?? {
    label: String(status),
    className: "",
  };
  return (
    <Badge
      variant="outline"
      className={`text-xs font-medium ${config.className}`}
    >
      {config.label}
    </Badge>
  );
}
