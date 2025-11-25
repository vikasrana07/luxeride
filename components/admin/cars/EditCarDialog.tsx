"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

import CarForm from "./CarForm";
import { Car } from "@/types";
import { CarFormInput } from "@/lib/validators/car-form";

export default function EditCarDialog({
  car,
  open,
  setOpen,
  loading,
  onSave,
}: {
  car: Car | null;
  open: boolean;
  setOpen: (v: boolean) => void;
  loading: boolean;
  onSave: (data: CarFormInput) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Car</DialogTitle>
        </DialogHeader>

        {car && (
          <CarForm
            defaultValues={{
              name: car.name,
              model: car.model,
              year: car.year,
              type: car.type,
              price_per_day: car.price_per_day,
              image_url: car.image_url,
              image_file: undefined,
              is_available: car.is_available,
              is_featured: car.is_featured,
              description: car.description,
              min_booking_amount: car.min_booking_amount,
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
