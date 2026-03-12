import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AnimatePresence, motion } from "motion/react";
import type { MenuItem } from "../backend.d";
import { useCart } from "../context/CartContext";

const IMG_DRINKS = "/assets/generated/menu-drinks.dim_400x300.jpg";
const IMG_BURGERS = "/assets/generated/menu-burger.dim_400x300.jpg";

interface ComboSuggestionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  menuItems: MenuItem[];
}

export function ComboSuggestionDialog({
  open,
  onOpenChange,
  menuItems,
}: ComboSuggestionDialogProps) {
  const { addItem } = useCart();

  const garlicBread = menuItems.find((i) =>
    i.name.toLowerCase().includes("garlic"),
  );
  const coke = menuItems.find(
    (i) =>
      i.name.toLowerCase().includes("coke") ||
      i.name.toLowerCase().includes("cola"),
  );

  const hasItems = garlicBread || coke;

  const handleAddCombo = () => {
    if (garlicBread) addItem(garlicBread);
    if (coke) addItem(coke);
    onOpenChange(false);
  };

  const getItemImage = (item: MenuItem): string => {
    const name = item.name.toLowerCase();
    if (name.includes("coke") || name.includes("cola")) return IMG_DRINKS;
    return IMG_BURGERS;
  };

  const formatPrice = (price: bigint) => (Number(price) / 100).toFixed(2);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-md p-0 overflow-hidden border-border"
        data-ocid="combo.dialog"
      >
        {/* Warm gradient header */}
        <div className="relative bg-gradient-to-br from-primary/20 via-accent/30 to-primary/10 px-6 pt-6 pb-4">
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 50%, oklch(0.58 0.18 42), transparent 60%), radial-gradient(circle at 80% 20%, oklch(0.7 0.15 60), transparent 50%)",
            }}
          />
          <DialogHeader className="relative z-10">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 280, damping: 20 }}
              className="text-4xl mb-2"
            >
              🍕
            </motion.div>
            <DialogTitle className="font-display text-xl text-foreground leading-tight">
              Great choice! Complete your meal
            </DialogTitle>
            <p className="text-muted-foreground text-sm mt-1">
              Customers who order pizza love these additions.
            </p>
          </DialogHeader>
        </div>

        <div className="px-6 py-4">
          <AnimatePresence>
            {hasItems ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="grid grid-cols-2 gap-3 mb-5"
              >
                {[garlicBread, coke]
                  .filter((item): item is MenuItem => !!item)
                  .map((item, i) => (
                    <motion.div
                      key={String(item.id)}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.15 + i * 0.07 }}
                      className="rounded-xl border border-border bg-card overflow-hidden shadow-sm"
                    >
                      <div className="h-24 overflow-hidden">
                        <img
                          src={getItemImage(item)}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-2.5">
                        <p className="font-semibold text-sm text-foreground leading-tight">
                          {item.name}
                        </p>
                        <p className="text-primary font-semibold text-sm mt-0.5">
                          ${formatPrice(item.price)}
                        </p>
                      </div>
                    </motion.div>
                  ))}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-accent/40 rounded-xl p-4 mb-5 text-center"
              >
                <p className="text-sm text-foreground/80">
                  🧄 Ask your server about our{" "}
                  <strong>Garlic Bread &amp; Coke combo!</strong>
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col gap-2">
            <Button
              onClick={handleAddCombo}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
              data-ocid="combo.confirm_button"
            >
              Add Combo to Cart
            </Button>
            <Button
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="w-full text-muted-foreground hover:text-foreground"
              data-ocid="combo.cancel_button"
            >
              No Thanks
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
