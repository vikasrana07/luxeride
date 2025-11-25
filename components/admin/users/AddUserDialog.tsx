"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import UserForm from "./UserForm";
import { UserFormInput } from "@/lib/validators/user-form";

export default function AddUserDialog({
  open,
  setOpen,
  onAdd,
  loading,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
  onAdd: (data: UserFormInput) => void;
  loading: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New User</DialogTitle>
        </DialogHeader>

        <UserForm
          onSubmit={onAdd}
          loading={loading}
          defaultValues={{
            name: "",
            email: "",
            role: "user",
          }}
        />

        <DialogFooter />
      </DialogContent>
    </Dialog>
  );
}
