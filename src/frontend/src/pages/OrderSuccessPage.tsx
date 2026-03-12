import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link, useSearch } from "@tanstack/react-router";
import { CheckCircle2, Loader2, ShoppingBag, XCircle } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCart } from "../context/CartContext";
import { usePlaceOrder, useStripeSessionStatus } from "../hooks/useQueries";

export function OrderSuccessPage() {
  const search = useSearch({ from: "/order-success" });
  const sessionId = (search as Record<string, string>).session_id ?? null;
  const { data: sessionStatus, isLoading } = useStripeSessionStatus(sessionId);
  const placeOrder = usePlaceOrder();
  const { items, totalAmount, clearCart } = useCart();
  const [orderId, setOrderId] = useState<bigint | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);
  const placedRef = useRef(false);

  const placeOrderMutate = placeOrder.mutateAsync;

  const doPlaceOrder = useCallback(async () => {
    if (!sessionStatus || placedRef.current) return;
    if (sessionStatus.__kind__ === "completed") {
      placedRef.current = true;
      const orderItems = items.map((i) => ({
        menuItemId: i.menuItem.id,
        quantity: BigInt(i.quantity),
        unitPrice: i.menuItem.price,
      }));
      try {
        const order = await placeOrderMutate({
          items: orderItems,
          totalAmount,
          paymentIntentId: sessionId ?? "",
        });
        setOrderId(order.id);
        clearCart();
      } catch (err) {
        setOrderError(String(err));
      }
    }
  }, [
    sessionStatus,
    items,
    totalAmount,
    sessionId,
    placeOrderMutate,
    clearCart,
  ]);

  useEffect(() => {
    doPlaceOrder();
  }, [doPlaceOrder]);

  if (
    isLoading ||
    (sessionStatus?.__kind__ === "completed" && !orderId && !orderError)
  ) {
    return (
      <div
        className="container mx-auto px-4 py-24 flex flex-col items-center justify-center"
        data-ocid="order-success.loading_state"
      >
        <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Confirming your order...</p>
      </div>
    );
  }

  if (sessionStatus?.__kind__ === "failed" || orderError) {
    return (
      <div
        className="container mx-auto px-4 py-16 flex flex-col items-center justify-center text-center"
        data-ocid="order-success.error_state"
      >
        <XCircle className="w-16 h-16 text-destructive mb-4" />
        <h2 className="font-display text-3xl font-bold mb-3">Payment Failed</h2>
        <p className="text-muted-foreground mb-6">
          {sessionStatus?.__kind__ === "failed"
            ? sessionStatus.failed.error
            : orderError}
        </p>
        <Link to="/cart">
          <Button className="bg-primary hover:bg-primary/90">
            Return to Cart
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div
      className="container mx-auto px-4 py-16 flex flex-col items-center justify-center text-center"
      data-ocid="order-success.success_state"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", duration: 0.6 }}
        className="max-w-md"
      >
        <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-14 h-14 text-green-600" />
        </div>
        <h2 className="font-display text-3xl font-bold mb-3">
          Order Confirmed!
        </h2>
        <p className="text-muted-foreground mb-2">
          Thank you for your order. We're preparing it now!
        </p>
        {orderId !== null && (
          <Card className="my-6 border-border">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Order ID</p>
              <p className="font-mono font-semibold text-foreground">
                #{String(orderId).padStart(6, "0")}
              </p>
            </CardContent>
          </Card>
        )}
        <div className="flex gap-3 justify-center">
          <Link to="/orders">
            <Button variant="outline">
              <ShoppingBag className="w-4 h-4 mr-2" />
              View My Orders
            </Button>
          </Link>
          <Link to="/">
            <Button className="bg-primary hover:bg-primary/90">
              Order Again
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
