import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "@tanstack/react-router";
import {
  ChefHat,
  LayoutDashboard,
  LogOut,
  ShoppingCart,
  User,
  UtensilsCrossed,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin } from "../hooks/useQueries";

interface NavbarProps {
  userName?: string;
  isLoggedIn: boolean;
}

export function Navbar({ userName, isLoggedIn }: NavbarProps) {
  const { totalCount } = useCart();
  const { login, clear } = useInternetIdentity();
  const { data: isAdmin } = useIsAdmin();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border shadow-xs">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 group"
          data-ocid="nav.menu_link"
        >
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <UtensilsCrossed className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-semibold text-foreground">
            La Maison
          </span>
        </Link>

        {/* Center nav */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className={`text-sm font-medium transition-colors ${
              isActive("/")
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground"
            }`}
            data-ocid="nav.menu_link"
          >
            Menu
          </Link>
          {isLoggedIn && (
            <Link
              to="/orders"
              className={`text-sm font-medium transition-colors ${
                isActive("/orders")
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-ocid="nav.orders_link"
            >
              My Orders
            </Link>
          )}
          {isAdmin && (
            <Link
              to="/admin"
              className={`text-sm font-medium transition-colors ${
                isActive("/admin")
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-ocid="nav.admin_link"
            >
              Dashboard
            </Link>
          )}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {isLoggedIn && (
            <Link to="/cart" data-ocid="nav.cart_button">
              <Button variant="outline" size="sm" className="relative">
                <ShoppingCart className="w-4 h-4" />
                {totalCount > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs bg-primary">
                    {totalCount}
                  </Badge>
                )}
              </Button>
            </Link>
          )}
          {isLoggedIn ? (
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1.5 text-sm text-foreground">
                <User className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="font-medium">{userName || "Guest"}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={clear}
                data-ocid="nav.logout_button"
                className="text-muted-foreground hover:text-foreground"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Button
              onClick={login}
              size="sm"
              className="bg-primary hover:bg-primary/90"
              data-ocid="nav.login_button"
            >
              <ChefHat className="w-4 h-4 mr-1.5" />
              Sign In
            </Button>
          )}
          {isAdmin && (
            <Link
              to="/admin"
              className="hidden md:block"
              data-ocid="nav.admin_link"
            >
              <Button variant="outline" size="sm">
                <LayoutDashboard className="w-4 h-4" />
              </Button>
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
