import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, ShoppingBag } from "lucide-react";
import { motion } from "motion/react";
import type { OrderItem } from "../backend.d";
import { StatusBadge } from "../components/StatusBadge";
import { useCallerOrders, useMenuItems } from "../hooks/useQueries";

function OrderItemRow({
  orderItem,
  menuItems,
}: {
  orderItem: OrderItem;
  menuItems: Array<{ id: bigint; name: string }> | undefined;
}) {
  const name =
    menuItems?.find((m) => m.id === orderItem.menuItemId)?.name ??
    `Item #${orderItem.menuItemId}`;
  return (
    <div className="flex justify-between text-sm py-1">
      <span className="text-foreground">
        {name} × {String(orderItem.quantity)}
      </span>
      <span className="text-muted-foreground">
        ${(Number(orderItem.unitPrice * orderItem.quantity) / 100).toFixed(2)}
      </span>
    </div>
  );
}

export function OrdersPage() {
  const { data: orders, isLoading } = useCallerOrders();
  const { data: menuItems } = useMenuItems();

  if (isLoading) {
    return (
      <div
        className="container mx-auto px-4 py-8"
        data-ocid="orders.loading_state"
      >
        <h1 className="font-display text-3xl font-bold mb-8">My Orders</h1>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-36 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <motion.h1
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-display text-3xl font-bold mb-8"
      >
        My Orders
      </motion.h1>

      {!orders || orders.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-24 text-center"
          data-ocid="orders.empty_state"
        >
          <ShoppingBag className="w-16 h-16 text-muted-foreground/30 mb-4" />
          <h3 className="font-display text-xl text-foreground mb-2">
            No orders yet
          </h3>
          <p className="text-muted-foreground">
            Place your first order from our menu!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order, index) => (
            <motion.div
              key={String(order.id)}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              data-ocid={`orders.item.${index + 1}`}
            >
              <Card className="border-border shadow-card">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                        <Clock className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">
                          Order #{String(order.id).padStart(6, "0")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {order.items.length} item
                          {order.items.length !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="divide-y divide-border">
                    {order.items.map((item) => (
                      <OrderItemRow
                        key={String(item.menuItemId)}
                        orderItem={item}
                        menuItems={menuItems}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between items-center mt-3 pt-3 border-t border-border">
                    <span className="text-sm text-muted-foreground">Total</span>
                    <span className="font-semibold text-primary">
                      ${(Number(order.totalAmount) / 100).toFixed(2)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
