import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useCart } from "../context/CartContext";
import { useCreateCheckoutSession } from "../hooks/useQueries";

export function CartPage() {
  const { items, updateQuantity, removeItem, totalAmount } = useCart();
  const navigate = useNavigate();
  const checkout = useCreateCheckoutSession();
  const [checkingOut, setCheckingOut] = useState(false);

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setCheckingOut(true);
    try {
      const shoppingItems = items.map((i) => ({
        productName: i.menuItem.name,
        currency: "usd",
        quantity: BigInt(i.quantity),
        priceInCents: i.menuItem.price,
        productDescription: i.menuItem.description,
      }));
      const successUrl = `${window.location.origin}/order-success?session_id={CHECKOUT_SESSION_ID}`;
      const cancelUrl = `${window.location.origin}/cart`;
      const url = await checkout.mutateAsync({
        items: shoppingItems,
        successUrl,
        cancelUrl,
      });
      window.location.href = url;
    } catch {
      toast.error("Checkout failed. Please try again.");
      setCheckingOut(false);
    }
  };

  const subtotal = (Number(totalAmount) / 100).toFixed(2);

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 flex flex-col items-center justify-center text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md"
        >
          <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-12 h-12 text-muted-foreground" />
          </div>
          <h2 className="font-display text-3xl font-semibold mb-3">
            Your cart is empty
          </h2>
          <p className="text-muted-foreground mb-6">
            Add some delicious items from our menu to get started.
          </p>
          <Button
            onClick={() => navigate({ to: "/" })}
            className="bg-primary hover:bg-primary/90"
          >
            Browse Menu
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <motion.h1
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-display text-3xl font-bold mb-8"
      >
        Your Order
      </motion.h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Cart items */}
        <div className="md:col-span-2 space-y-3">
          <AnimatePresence>
            {items.map((item, index) => (
              <motion.div
                key={String(item.menuItem.id)}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20, height: 0 }}
                transition={{ delay: index * 0.05 }}
                data-ocid={`cart.item.${index + 1}`}
              >
                <Card className="border-border">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-foreground truncate">
                          {item.menuItem.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          ${(Number(item.menuItem.price) / 100).toFixed(2)} each
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() =>
                            updateQuantity(item.menuItem.id, item.quantity - 1)
                          }
                          data-ocid={`cart.quantity_input.${index + 1}`}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center font-medium">
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() =>
                            updateQuantity(item.menuItem.id, item.quantity + 1)
                          }
                          data-ocid={`cart.quantity_input.${index + 1}`}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <span className="text-primary font-semibold min-w-16 text-right">
                        $
                        {(
                          Number(item.menuItem.price * BigInt(item.quantity)) /
                          100
                        ).toFixed(2)}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => removeItem(item.menuItem.id)}
                        data-ocid={`cart.delete_button.${index + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Summary */}
        <div>
          <Card className="border-border sticky top-24">
            <CardHeader>
              <CardTitle className="font-display text-lg">
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {items.map((item) => (
                  <div
                    key={String(item.menuItem.id)}
                    className="flex justify-between text-sm"
                  >
                    <span className="text-muted-foreground">
                      {item.menuItem.name} × {item.quantity}
                    </span>
                    <span>
                      $
                      {(
                        Number(item.menuItem.price * BigInt(item.quantity)) /
                        100
                      ).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              <Separator />
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span className="text-primary">${subtotal}</span>
              </div>
              <Button
                onClick={handleCheckout}
                disabled={checkingOut}
                className="w-full bg-primary hover:bg-primary/90"
                data-ocid="cart.checkout_button"
              >
                {checkingOut ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                    Processing...
                  </>
                ) : (
                  <>
                    Proceed to Checkout <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
