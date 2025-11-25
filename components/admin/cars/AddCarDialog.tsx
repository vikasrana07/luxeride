"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import CarForm from "./CarForm";
import { CarFormInput } from "@/lib/validators/car-form";

export default function AddCarDialog({
  open,
  setOpen,
  onAdd,
  loading,
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
  onAdd: (data: CarFormInput) => void;
  loading: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Car</DialogTitle>
        </DialogHeader>

        <CarForm
          onSubmit={onAdd}
          loading={loading}
          defaultValues={{
            name: "",
            model: "",
            year: new Date().getFullYear(),
            type: "",
            price_per_day: 0,
            image_url: "",
            image_file: undefined,
            is_available: true,
            is_featured: true,
            description: "",
            min_booking_amount: 0,
          }}
        />

        <DialogFooter />
      </DialogContent>
    </Dialog>
  );
}
