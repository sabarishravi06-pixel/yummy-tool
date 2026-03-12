# Yummy Tool

## Current State
The app has a basic admin dashboard at `/admin` with two tabs: Menu Management (add/edit/delete items) and Order Management (view + update order status). It lacks stats, revenue overview, and a Stripe settings panel.

## Requested Changes (Diff)

### Add
- Stats overview cards at the top: Total Orders, Total Revenue, Menu Items count, Pending Orders count
- Stripe Settings tab: form to configure Stripe secret key (calls `setStripeConfiguration`), shows current configured status
- Category Management tab: list, add, edit, and delete categories (calls `getCategories`, `addCategory`, `updateCategory`, `deleteCategory`)
- Revenue chart or summary in stats

### Modify
- AdminPage: add 2 new tabs (Settings, Categories), add stats cards at the top derived from allOrders and menuItems data
- Visual polish: sidebar-style layout or better tab design, status color coding for orders

### Remove
- Nothing removed

## Implementation Plan
1. Add stats cards row at top of AdminPage (totalOrders, totalRevenue, menuItemsCount, pendingOrders)
2. Add Category Management tab with CRUD (add/edit/delete categories)
3. Add Settings tab with Stripe configuration form (`setStripeConfiguration`, `isStripeConfigured`)
4. Add `useSetStripeConfig`, `useIsStripeConfigured`, `useAddCategory`, `useUpdateCategory`, `useDeleteCategory` hooks to useQueries.ts
5. Enhance visual design of the dashboard with better layout and icons
