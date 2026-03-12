import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { RegisterModal } from "./components/RegisterModal";
import { CartProvider } from "./context/CartContext";
import { useActor } from "./hooks/useActor";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { AdminPage } from "./pages/AdminPage";
import { CartPage } from "./pages/CartPage";
import { MenuPage } from "./pages/MenuPage";
import { OrderSuccessPage } from "./pages/OrderSuccessPage";
import { OrdersPage } from "./pages/OrdersPage";

// Root layout
function RootLayout() {
  const { identity, loginStatus } = useInternetIdentity();
  const { actor } = useActor();
  const [userName, setUserName] = useState<string | undefined>();
  const [showRegister, setShowRegister] = useState(false);
  const [seeded, setSeeded] = useState(false);

  const isLoggedIn = loginStatus === "success" && !!identity;

  // Seed on first load
  useEffect(() => {
    if (!actor || seeded) return;
    const doSeed = async () => {
      try {
        const items = await actor.getMenuItems();
        if (items.length === 0) {
          await actor.seed();
        }
      } catch {
        // ignore
      }
      setSeeded(true);
    };
    doSeed();
  }, [actor, seeded]);

  // After login: fetch user profile or show registration
  useEffect(() => {
    if (!actor || !isLoggedIn) return;
    const checkUser = async () => {
      try {
        const user = await actor.getCallerRestaurantUser();
        if (user?.name) {
          setUserName(user.name);
        } else {
          setShowRegister(true);
        }
      } catch {
        setShowRegister(true);
      }
    };
    checkUser();
  }, [actor, isLoggedIn]);

  const handleRegister = useCallback(
    async (name: string) => {
      if (!actor) return;
      await actor.registerUser(name);
      setUserName(name);
      setShowRegister(false);
    },
    [actor],
  );

  return (
    <div className="min-h-screen flex flex-col grain-texture">
      <Navbar userName={userName} isLoggedIn={isLoggedIn} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <RegisterModal open={showRegister} onRegister={handleRegister} />
      <Toaster position="top-right" richColors />
    </div>
  );
}

// Routes
const rootRoute = createRootRoute({ component: RootLayout });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: MenuPage,
});

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/cart",
  component: CartPage,
});

const orderSuccessRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/order-success",
  component: OrderSuccessPage,
});

const ordersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/orders",
  component: OrdersPage,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminPage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  cartRoute,
  orderSuccessRoute,
  ordersRoute,
  adminRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <CartProvider>
      <RouterProvider router={router} />
    </CartProvider>
  );
}
