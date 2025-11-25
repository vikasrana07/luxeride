"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import UserForm from "./UserForm";
import { User } from "@/types";
import { UserFormInput } from "@/lib/validators/user-form";

export default function EditUserDialog({
  user,
  open,
  setOpen,
  loading,
  onSave,
}: {
  user: User | null;
  open: boolean;
  setOpen: (v: boolean) => void;
  loading: boolean;
  onSave: (data: UserFormInput) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
        </DialogHeader>

        {user && (
          <UserForm
            defaultValues={{
              name: user.name,
              email: user.email,
              role: user.role,
            }}
            onSubmit={onSave}
            loading={loading}
          />
        )}

        <DialogFooter />
      </DialogContent>
    </Dialog>
  );
}
