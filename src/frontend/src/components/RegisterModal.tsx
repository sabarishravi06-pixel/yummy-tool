import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChefHat, Loader2 } from "lucide-react";
import { useState } from "react";

interface RegisterModalProps {
  open: boolean;
  onRegister: (name: string) => Promise<void>;
}

export function RegisterModal({ open, onRegister }: RegisterModalProps) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      await onRegister(name.trim());
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md" data-ocid="register.dialog">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <ChefHat className="w-5 h-5 text-primary" />
            </div>
            <DialogTitle className="font-display text-xl">
              Welcome to La Maison
            </DialogTitle>
          </div>
          <DialogDescription>
            Please enter your name to complete your profile and start ordering.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="register-name">Your Name</Label>
            <Input
              id="register-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Marie Dupont"
              autoFocus
              data-ocid="register.input"
            />
          </div>
          <Button
            type="submit"
            disabled={loading || !name.trim()}
            className="w-full bg-primary hover:bg-primary/90"
            data-ocid="register.submit_button"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Setting up
                your account...
              </>
            ) : (
              "Continue to Menu"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
