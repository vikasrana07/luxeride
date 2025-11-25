import { cn } from "@/lib/utils"

export function Skeleton({
  className,
  rounded = "md",
}: {
  className?: string
  rounded?: "sm" | "md" | "lg" | "full"
}) {
  return (
    <div
      className={cn(
        "animate-pulse bg-gray-700/40",
        rounded === "sm" && "rounded-sm",
        rounded === "md" && "rounded-md",
        rounded === "lg" && "rounded-lg",
        rounded === "full" && "rounded-full",
        className
      )}
    />
  )
}
