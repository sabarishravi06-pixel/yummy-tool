import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Flame, Leaf, Plus, ShoppingCart } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { MenuItem } from "../backend.d";
import { ComboSuggestionDialog } from "../components/ComboSuggestionDialog";
import { useCart } from "../context/CartContext";
import { useCategories, useMenuItems } from "../hooks/useQueries";

const CATEGORY_IMAGES: Record<string, string> = {
  Burgers: "/assets/generated/menu-burger.dim_400x300.jpg",
  Pizza: "/assets/generated/menu-pizza.dim_400x300.jpg",
  Salads: "/assets/generated/menu-salad.dim_400x300.jpg",
  Desserts: "/assets/generated/menu-dessert.dim_400x300.jpg",
  Drinks: "/assets/generated/menu-drinks.dim_400x300.jpg",
};

const FALLBACK_IMAGES = [
  "/assets/generated/menu-burger.dim_400x300.jpg",
  "/assets/generated/menu-pizza.dim_400x300.jpg",
  "/assets/generated/menu-salad.dim_400x300.jpg",
  "/assets/generated/menu-dessert.dim_400x300.jpg",
  "/assets/generated/menu-drinks.dim_400x300.jpg",
];

function getItemImage(item: MenuItem, categoryName: string): string {
  if (CATEGORY_IMAGES[categoryName]) return CATEGORY_IMAGES[categoryName];
  const idx = Number(item.id % BigInt(FALLBACK_IMAGES.length));
  return FALLBACK_IMAGES[idx];
}

function MenuItemCard({
  item,
  categoryName,
  index,
  onAddedPizza,
}: {
  item: MenuItem;
  categoryName: string;
  index: number;
  onAddedPizza?: () => void;
}) {
  const { addItem, items } = useCart();
  const inCart = items.find((i) => i.menuItem.id === item.id);
  const price = (Number(item.price) / 100).toFixed(2);

  const handleAdd = () => {
    addItem(item);
    if (categoryName.toLowerCase() === "pizza") {
      onAddedPizza?.();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35 }}
      data-ocid={`menu.item.${index + 1}`}
    >
      <Card className="overflow-hidden menu-card-hover shadow-card border-border bg-card">
        <div className="relative h-48 overflow-hidden">
          <img
            src={getItemImage(item, categoryName)}
            alt={item.name}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            loading="lazy"
          />
          {!item.available && (
            <div className="absolute inset-0 bg-foreground/50 flex items-center justify-center">
              <Badge variant="secondary" className="text-sm">
                Unavailable
              </Badge>
            </div>
          )}
          <div className="absolute top-2 right-2 flex gap-1">
            {inCart && (
              <Badge className="bg-primary text-primary-foreground text-xs">
                {inCart.quantity} in cart
              </Badge>
            )}
          </div>
        </div>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="font-display font-semibold text-lg text-foreground leading-tight">
              {item.name}
            </h3>
            <span className="text-primary font-semibold text-lg whitespace-nowrap">
              ${price}
            </span>
          </div>
          <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
            {item.description}
          </p>
          <Button
            onClick={handleAdd}
            disabled={!item.available}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
            size="sm"
            data-ocid={`menu.add_to_cart_button.${index + 1}`}
          >
            <Plus className="w-4 h-4 mr-1.5" />
            {inCart ? "Add Another" : "Add to Cart"}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function MenuPage() {
  const { data: menuItems, isLoading: itemsLoading } = useMenuItems();
  const { data: categories, isLoading: catLoading } = useCategories();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [comboOpen, setComboOpen] = useState(false);

  const isLoading = itemsLoading || catLoading;

  const filteredItems =
    activeCategory === "all"
      ? (menuItems?.filter((i) => i.available) ?? [])
      : (menuItems?.filter(
          (i) => i.available && String(i.categoryId) === activeCategory,
        ) ?? []);

  const getCategoryName = (id: bigint) =>
    categories?.find((c) => c.id === id)?.name ?? "";

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative h-64 md:h-80 overflow-hidden">
        <img
          src="/assets/generated/hero-restaurant.dim_1200x500.jpg"
          alt="La Maison Restaurant"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/30 via-foreground/20 to-foreground/60" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge className="mb-3 bg-primary/90 text-primary-foreground text-xs tracking-widest uppercase">
              <Flame className="w-3 h-3 mr-1" /> Fresh Daily
            </Badge>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-2">
              La Maison
            </h1>
            <p className="text-white/90 text-lg">
              Handcrafted dishes made with love &amp; local ingredients
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Category Tabs */}
        <div className="flex gap-2 flex-wrap mb-8">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              activeCategory === "all"
                ? "bg-primary text-primary-foreground shadow-warm"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
            data-ocid="menu.category_tab"
          >
            <Leaf className="inline w-3.5 h-3.5 mr-1.5" />
            All Items
          </button>
          {categories?.map((cat) => (
            <button
              key={String(cat.id)}
              type="button"
              onClick={() => setActiveCategory(String(cat.id))}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeCategory === String(cat.id)
                  ? "bg-primary text-primary-foreground shadow-warm"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
              data-ocid="menu.category_tab"
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        {isLoading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            data-ocid="menu.loading_state"
          >
            {Array.from({ length: 8 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
              <div key={i} className="space-y-3">
                <Skeleton className="h-48 w-full rounded-lg" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-24 text-center"
            data-ocid="menu.empty_state"
          >
            <ShoppingCart className="w-16 h-16 text-muted-foreground/30 mb-4" />
            <h3 className="font-display text-xl text-foreground mb-2">
              No items available
            </h3>
            <p className="text-muted-foreground">
              Try selecting a different category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredItems.map((item, index) => (
              <MenuItemCard
                key={String(item.id)}
                item={item}
                categoryName={getCategoryName(item.categoryId)}
                index={index}
                onAddedPizza={() => setComboOpen(true)}
              />
            ))}
          </div>
        )}
      </div>

      <ComboSuggestionDialog
        open={comboOpen}
        onOpenChange={setComboOpen}
        menuItems={menuItems ?? []}
      />
    </div>
  );
}
