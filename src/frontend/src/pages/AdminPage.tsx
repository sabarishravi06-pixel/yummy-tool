import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "@tanstack/react-router";
import {
  CheckCircle2,
  CreditCard,
  FolderOpen,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Pencil,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  TrendingUp,
  UtensilsCrossed,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { MenuItem, OrderStatus } from "../backend.d";
import { OrderStatus as OS } from "../backend.d";
import { StatusBadge } from "../components/StatusBadge";
import {
  useAddCategory,
  useAddMenuItem,
  useAllOrders,
  useCategories,
  useDeleteCategory,
  useDeleteMenuItem,
  useIsAdmin,
  useIsStripeConfigured,
  useMenuItems,
  useSetStripeConfiguration,
  useUpdateCategory,
  useUpdateMenuItem,
  useUpdateOrderStatus,
} from "../hooks/useQueries";

// ─── Stat Cards ──────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  accent: string;
  description?: string;
  loading?: boolean;
}

function StatCard({
  label,
  value,
  icon,
  accent,
  description,
  loading,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <Card className="relative overflow-hidden border-border shadow-card">
        <div className={`absolute inset-x-0 top-0 h-1 ${accent}`} />
        <CardContent className="pt-5 pb-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest mb-1">
                {label}
              </p>
              {loading ? (
                <Skeleton className="h-8 w-20 mt-1" />
              ) : (
                <p className="text-3xl font-display font-bold text-foreground">
                  {value}
                </p>
              )}
              {description && (
                <p className="text-xs text-muted-foreground mt-1">
                  {description}
                </p>
              )}
            </div>
            <div
              className={`p-2.5 rounded-xl ${accent.replace("bg-", "bg-opacity-10 bg-")}`}
            >
              {icon}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ─── Menu Management ─────────────────────────────────────────────────────────

interface MenuItemForm {
  name: string;
  description: string;
  price: string;
  categoryId: string;
  available: boolean;
}

const emptyForm: MenuItemForm = {
  name: "",
  description: "",
  price: "",
  categoryId: "",
  available: true,
};

function MenuManagement() {
  const { data: menuItems, isLoading: itemsLoading } = useMenuItems();
  const { data: categories } = useCategories();
  const addItem = useAddMenuItem();
  const updateItem = useUpdateMenuItem();
  const deleteItem = useDeleteMenuItem();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [form, setForm] = useState<MenuItemForm>(emptyForm);
  const [deleteId, setDeleteId] = useState<bigint | null>(null);

  const openAdd = () => {
    setEditingItem(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (item: MenuItem) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      description: item.description,
      price: (Number(item.price) / 100).toFixed(2),
      categoryId: String(item.categoryId),
      available: item.available,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    const priceInCents = BigInt(
      Math.round(Number.parseFloat(form.price) * 100),
    );
    const categoryId = BigInt(form.categoryId);
    try {
      if (editingItem) {
        await updateItem.mutateAsync({
          id: editingItem.id,
          name: form.name,
          description: form.description,
          price: priceInCents,
          categoryId,
          available: form.available,
        });
        toast.success("Item updated successfully");
      } else {
        await addItem.mutateAsync({
          name: form.name,
          description: form.description,
          price: priceInCents,
          categoryId,
          available: form.available,
        });
        toast.success("Item added successfully");
      }
      setDialogOpen(false);
    } catch {
      toast.error("Failed to save item");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteItem.mutateAsync(deleteId);
      toast.success("Item deleted");
      setDeleteId(null);
    } catch {
      toast.error("Failed to delete item");
    }
  };

  const getCategoryName = (id: bigint) =>
    categories?.find((c) => c.id === id)?.name ?? "-";

  const isSaving = addItem.isPending || updateItem.isPending;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-xl font-semibold">Menu Items</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your restaurant's menu offerings
          </p>
        </div>
        <Button
          onClick={openAdd}
          className="bg-primary hover:bg-primary/90"
          data-ocid="admin.add_item_button"
        >
          <Plus className="w-4 h-4 mr-2" /> Add Item
        </Button>
      </div>

      {itemsLoading ? (
        <div className="space-y-2" data-ocid="admin.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden shadow-xs">
          <Table data-ocid="admin.item.1">
            <TableHeader>
              <TableRow className="bg-secondary/60 hover:bg-secondary/60">
                <TableHead className="font-semibold">Name</TableHead>
                <TableHead className="font-semibold">Category</TableHead>
                <TableHead className="font-semibold">Price</TableHead>
                <TableHead className="font-semibold">Status</TableHead>
                <TableHead className="text-right font-semibold">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {menuItems?.map((item, index) => (
                <TableRow
                  key={String(item.id)}
                  data-ocid={`admin.item.${index + 1}`}
                  className="hover:bg-secondary/30"
                >
                  <TableCell>
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {item.description}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="text-xs font-medium">
                      {getCategoryName(item.categoryId)}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-semibold text-primary">
                    ${(Number(item.price) / 100).toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        item.available
                          ? "text-emerald-700 border-emerald-200 bg-emerald-50 font-medium"
                          : "text-muted-foreground"
                      }
                    >
                      {item.available ? "● Active" : "○ Hidden"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-secondary"
                        onClick={() => openEdit(item)}
                        data-ocid={`admin.edit_button.${index + 1}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => setDeleteId(item.id)}
                        data-ocid={`admin.delete_button.${index + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {(!menuItems || menuItems.length === 0) && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-16 text-muted-foreground"
                    data-ocid="admin.empty_state"
                  >
                    <UtensilsCrossed className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">No menu items yet</p>
                    <p className="text-sm mt-1">
                      Add your first item to get started
                    </p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg" data-ocid="admin.dialog">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              {editingItem ? "Edit Menu Item" : "Add Menu Item"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="item-name">Name</Label>
              <Input
                id="item-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Truffle Risotto"
                data-ocid="admin.input"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-desc">Description</Label>
              <Input
                id="item-desc"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Brief description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="item-price">Price (USD)</Label>
                <Input
                  id="item-price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="12.99"
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={form.categoryId}
                  onValueChange={(v) => setForm({ ...form, categoryId: v })}
                >
                  <SelectTrigger data-ocid="admin.select">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((cat) => (
                      <SelectItem key={String(cat.id)} value={String(cat.id)}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.available}
                onCheckedChange={(v) => setForm({ ...form, available: v })}
                id="item-available"
                data-ocid="admin.switch"
              />
              <Label htmlFor="item-available">Available on menu</Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              data-ocid="admin.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={
                isSaving || !form.name || !form.price || !form.categoryId
              }
              className="bg-primary hover:bg-primary/90"
              data-ocid="admin.save_button"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              {editingItem ? "Save Changes" : "Add Item"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="admin.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Menu Item?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This item will be permanently
              removed from the menu.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="admin.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="admin.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── Order Management ─────────────────────────────────────────────────────────

function OrderManagement() {
  const { data: orders, isLoading } = useAllOrders();
  const updateStatus = useUpdateOrderStatus();

  const handleStatusChange = async (orderId: bigint, status: OrderStatus) => {
    try {
      await updateStatus.mutateAsync({ orderId, status });
      toast.success("Order status updated");
    } catch {
      toast.error("Failed to update status");
    }
  };

  const statusOptions: OrderStatus[] = [
    OS.pending,
    OS.preparing,
    OS.ready,
    OS.delivered,
    OS.cancelled,
  ];

  if (isLoading) {
    return (
      <div className="space-y-2" data-ocid="admin.loading_state">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-xl font-semibold">All Orders</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          View and update the status of customer orders
        </p>
      </div>
      <div className="rounded-xl border border-border overflow-hidden shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary/60 hover:bg-secondary/60">
              <TableHead className="font-semibold">Order ID</TableHead>
              <TableHead className="font-semibold">Customer</TableHead>
              <TableHead className="font-semibold">Items</TableHead>
              <TableHead className="font-semibold">Total</TableHead>
              <TableHead className="font-semibold">Status</TableHead>
              <TableHead className="font-semibold">Update</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders?.map((order, index) => (
              <TableRow
                key={String(order.id)}
                data-ocid={`admin.order.${index + 1}`}
                className="hover:bg-secondary/30"
              >
                <TableCell className="font-mono font-semibold text-primary">
                  #{String(order.id).padStart(6, "0")}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground font-mono">
                  {String(order.caller).slice(0, 12)}...
                </TableCell>
                <TableCell>
                  <span className="inline-flex items-center gap-1">
                    <ShoppingBag className="w-3 h-3 text-muted-foreground" />
                    {order.items.length} item
                    {order.items.length !== 1 ? "s" : ""}
                  </span>
                </TableCell>
                <TableCell className="font-semibold">
                  ${(Number(order.totalAmount) / 100).toFixed(2)}
                </TableCell>
                <TableCell>
                  <StatusBadge status={order.status} />
                </TableCell>
                <TableCell>
                  <Select
                    value={String(order.status)}
                    onValueChange={(v) =>
                      handleStatusChange(order.id, v as OrderStatus)
                    }
                  >
                    <SelectTrigger
                      className="w-36"
                      data-ocid={`admin.select.${index + 1}`}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOptions.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
            {(!orders || orders.length === 0) && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-16 text-muted-foreground"
                  data-ocid="admin.empty_state"
                >
                  <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">No orders yet</p>
                  <p className="text-sm mt-1">
                    Orders will appear here once customers start ordering
                  </p>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// ─── Category Management ──────────────────────────────────────────────────────

function CategoryManagement() {
  const { data: categories, isLoading } = useCategories();
  const addCategory = useAddCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<bigint | null>(null);
  const [editName, setEditName] = useState("");
  const [deleteId, setDeleteId] = useState<bigint | null>(null);

  const handleAdd = async () => {
    if (!newName.trim()) return;
    try {
      await addCategory.mutateAsync(newName.trim());
      toast.success("Category added");
      setNewName("");
      setAddOpen(false);
    } catch {
      toast.error("Failed to add category");
    }
  };

  const handleEdit = async (id: bigint) => {
    if (!editName.trim()) return;
    try {
      await updateCategory.mutateAsync({ id, name: editName.trim() });
      toast.success("Category updated");
      setEditingId(null);
    } catch {
      toast.error("Failed to update category");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteCategory.mutateAsync(deleteId);
      toast.success("Category deleted");
      setDeleteId(null);
    } catch {
      toast.error("Failed to delete category");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display text-xl font-semibold">Categories</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Organize your menu with categories
          </p>
        </div>
        <Button
          onClick={() => {
            setNewName("");
            setAddOpen(true);
          }}
          className="bg-primary hover:bg-primary/90"
          data-ocid="admin.category.open_modal_button"
        >
          <Plus className="w-4 h-4 mr-2" /> Add Category
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2" data-ocid="admin.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden shadow-xs">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary/60 hover:bg-secondary/60">
                <TableHead className="font-semibold">ID</TableHead>
                <TableHead className="font-semibold">Name</TableHead>
                <TableHead className="text-right font-semibold">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories?.map((cat, index) => (
                <TableRow
                  key={String(cat.id)}
                  data-ocid={`admin.category.item.${index + 1}`}
                  className="hover:bg-secondary/30"
                >
                  <TableCell className="font-mono text-xs text-muted-foreground w-16">
                    #{String(cat.id)}
                  </TableCell>
                  <TableCell>
                    {editingId === cat.id ? (
                      <div className="flex items-center gap-2">
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="h-8 max-w-xs"
                          data-ocid={`admin.category.input.${index + 1}`}
                          onKeyDown={(e) =>
                            e.key === "Enter" && handleEdit(cat.id)
                          }
                          autoFocus
                        />
                        <Button
                          size="sm"
                          className="h-8 bg-primary hover:bg-primary/90"
                          onClick={() => handleEdit(cat.id)}
                          disabled={updateCategory.isPending}
                          data-ocid={`admin.category.save_button.${index + 1}`}
                        >
                          {updateCategory.isPending ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            "Save"
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8"
                          onClick={() => setEditingId(null)}
                          data-ocid={`admin.category.cancel_button.${index + 1}`}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <span className="font-medium">{cat.name}</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-secondary"
                        onClick={() => {
                          setEditingId(cat.id);
                          setEditName(cat.name);
                        }}
                        data-ocid={`admin.category.edit_button.${index + 1}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => setDeleteId(cat.id)}
                        data-ocid={`admin.category.delete_button.${index + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {(!categories || categories.length === 0) && (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="text-center py-16 text-muted-foreground"
                    data-ocid="admin.category.empty_state"
                  >
                    <FolderOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">No categories yet</p>
                    <p className="text-sm mt-1">
                      Add a category to organize your menu
                    </p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Add Category Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent
          className="sm:max-w-sm"
          data-ocid="admin.category.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-xl">
              Add Category
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Label htmlFor="cat-name">Category Name</Label>
            <Input
              id="cat-name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Appetizers"
              data-ocid="admin.category.input"
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setAddOpen(false)}
              data-ocid="admin.category.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAdd}
              disabled={addCategory.isPending || !newName.trim()}
              className="bg-primary hover:bg-primary/90"
              data-ocid="admin.category.submit_button"
            >
              {addCategory.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Add Category
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
      >
        <AlertDialogContent data-ocid="admin.category.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Category?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this category. Menu items in this
              category may be affected.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="admin.category.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="admin.category.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// ─── Settings ─────────────────────────────────────────────────────────────────

function Settings() {
  const { data: isConfigured, isLoading } = useIsStripeConfigured();
  const setConfig = useSetStripeConfiguration();

  const [secretKey, setSecretKey] = useState("");
  const [showKey, setShowKey] = useState(false);

  const handleSave = async () => {
    if (!secretKey.trim()) return;
    try {
      await setConfig.mutateAsync({
        secretKey: secretKey.trim(),
        allowedCountries: [],
      });
      toast.success("Stripe configuration saved");
      setSecretKey("");
    } catch {
      toast.error("Failed to save Stripe configuration");
    }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h2 className="font-display text-xl font-semibold">Settings</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Configure payment and platform settings
        </p>
      </div>

      <Card className="border-border shadow-card">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="font-display text-lg">
                Stripe Payments
              </CardTitle>
              <CardDescription>
                Configure your Stripe payment integration
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <Separator />
        <CardContent className="pt-6 space-y-6">
          {/* Status */}
          <div className="flex items-center gap-3 p-4 rounded-xl bg-secondary/50 border border-border">
            {isLoading ? (
              <Skeleton
                className="h-6 w-48"
                data-ocid="settings.loading_state"
              />
            ) : isConfigured ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-emerald-700">
                    Stripe is configured
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Payment processing is active
                  </p>
                </div>
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5 text-destructive shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-destructive">
                    Stripe is not configured
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Enter your secret key below to enable payments
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Key Input */}
          <div className="space-y-3">
            <Label htmlFor="stripe-key" className="flex items-center gap-2">
              <KeyRound className="w-4 h-4" />
              Stripe Secret Key
            </Label>
            <div className="relative">
              <Input
                id="stripe-key"
                type={showKey ? "text" : "password"}
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                placeholder="sk_live_... or sk_test_..."
                className="pr-24 font-mono text-sm"
                data-ocid="settings.input"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 text-xs text-muted-foreground"
                onClick={() => setShowKey(!showKey)}
                data-ocid="settings.toggle"
              >
                {showKey ? "Hide" : "Show"}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Your secret key is stored securely on the canister. Use{" "}
              <code className="bg-secondary px-1 py-0.5 rounded text-xs">
                sk_test_
              </code>{" "}
              keys for testing.
            </p>
          </div>

          <Button
            onClick={handleSave}
            disabled={setConfig.isPending || !secretKey.trim()}
            className="bg-primary hover:bg-primary/90"
            data-ocid="settings.submit_button"
          >
            {setConfig.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            Save Configuration
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Main AdminPage ───────────────────────────────────────────────────────────

export function AdminPage() {
  const { data: isAdmin, isLoading } = useIsAdmin();
  const { data: allOrders, isLoading: ordersLoading } = useAllOrders();
  const { data: menuItems, isLoading: itemsLoading } = useMenuItems();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div
        className="container mx-auto px-4 py-8"
        data-ocid="admin.loading_state"
      >
        <Skeleton className="h-10 w-48 mb-8" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!isAdmin) {
    navigate({ to: "/" });
    return null;
  }

  const totalOrders = allOrders?.length ?? 0;
  const totalRevenue = allOrders
    ? allOrders.reduce((sum, o) => sum + Number(o.totalAmount), 0) / 100
    : 0;
  const totalMenuItems = menuItems?.length ?? 0;
  const pendingOrders =
    allOrders?.filter((o) => o.status === OS.pending).length ?? 0;

  const statsLoading = ordersLoading || itemsLoading;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 mb-8"
      >
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
          <LayoutDashboard className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="font-display text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Manage your restaurant operations
          </p>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Orders"
          value={totalOrders}
          icon={<ShoppingBag className="w-5 h-5 text-primary" />}
          accent="bg-primary"
          description="All time"
          loading={statsLoading}
        />
        <StatCard
          label="Total Revenue"
          value={`$${totalRevenue.toFixed(2)}`}
          icon={<TrendingUp className="w-5 h-5 text-emerald-600" />}
          accent="bg-emerald-500"
          description="From completed orders"
          loading={statsLoading}
        />
        <StatCard
          label="Menu Items"
          value={totalMenuItems}
          icon={<UtensilsCrossed className="w-5 h-5 text-amber-600" />}
          accent="bg-amber-500"
          description="On the menu"
          loading={statsLoading}
        />
        <StatCard
          label="Pending Orders"
          value={pendingOrders}
          icon={<Tag className="w-5 h-5 text-orange-600" />}
          accent={pendingOrders > 0 ? "bg-orange-500" : "bg-muted-foreground"}
          description={pendingOrders > 0 ? "Needs attention" : "All caught up"}
          loading={statsLoading}
        />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="menu">
        <TabsList className="mb-6 h-10">
          <TabsTrigger
            value="menu"
            className="gap-1.5"
            data-ocid="admin.menu_tab"
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            Menu
          </TabsTrigger>
          <TabsTrigger
            value="orders"
            className="gap-1.5"
            data-ocid="admin.orders_tab"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Orders
          </TabsTrigger>
          <TabsTrigger
            value="categories"
            className="gap-1.5"
            data-ocid="admin.categories_tab"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            Categories
          </TabsTrigger>
          <TabsTrigger
            value="settings"
            className="gap-1.5"
            data-ocid="admin.settings_tab"
          >
            <CreditCard className="w-3.5 h-3.5" />
            Settings
          </TabsTrigger>
        </TabsList>
        <TabsContent value="menu">
          <MenuManagement />
        </TabsContent>
        <TabsContent value="orders">
          <OrderManagement />
        </TabsContent>
        <TabsContent value="categories">
          <CategoryManagement />
        </TabsContent>
        <TabsContent value="settings">
          <Settings />
        </TabsContent>
      </Tabs>
    </div>
  );
}
