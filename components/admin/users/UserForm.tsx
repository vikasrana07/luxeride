"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { userFormSchema, UserFormInput } from "@/lib/validators/user-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectItem,
  SelectContent,
  SelectValue,
} from "@/components/ui/select";

export default function UsersPage({
  defaultValues,
  onSubmit,
  loading,
}: {
  defaultValues?: UserFormInput;
  onSubmit: (data: UserFormInput) => void;
  loading?: boolean;
}) {
  const form = useForm<UserFormInput>({
    resolver: zodResolver(userFormSchema),
    defaultValues,
  });

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-4"
    >
      {/* NAME */}
      <div>
        <label className="text-sm text-brand-light">Name</label>
        <Input
          {...form.register("name")}
          className="mt-1"
        />
        {form.formState.errors.name && (
          <p className="text-red-400 text-sm">
            {form.formState.errors.name.message}
          </p>
        )}
      </div>

      {/* EMAIL */}
      <div>
        <label className="text-sm text-brand-light">Email</label>
        <Input
          {...form.register("email")}
          className="mt-1"
        />
        {form.formState.errors.email && (
          <p className="text-red-400 text-sm">
            {form.formState.errors.email.message}
          </p>
        )}
      </div>

      {/* ROLE */}
      <div>
        <label className="text-sm text-brand-light">Role</label>
        <Select
          onValueChange={(v) => form.setValue("role", v as any)}
          defaultValue={defaultValues?.role}
        >
          <SelectTrigger className="mt-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="user">User</SelectItem>
          </SelectContent>
        </Select>

        {form.formState.errors.role && (
          <p className="text-red-400 text-sm">
            {form.formState.errors.role.message}
          </p>
        )}
      </div>

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Saving..." : "Submit"}
      </Button>
    </form>
  );
}
