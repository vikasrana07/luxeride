import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        // BRAND BASE
        "bg-brand-primary border border-brand-accent text-white",
        "rounded-md px-3 py-2 w-full min-h-20",
        
        // FOCUS STATE
        "outline-none focus:ring-2 focus:ring-brand-light focus:border-brand-light",
        
        // PLACEHOLDER
        "placeholder:text-brand-light/70",
        
        // SMOOTH UI
        "transition-all shadow-sm",
        
        // DARK MODE COMPAT
        "dark:bg-brand-secondary/60 dark:border-brand-light",
        
        // ERROR STATE
        "aria-invalid:border-brand-accent aria-invalid:ring-brand-accent/30",
        
        // DISABLED
        "disabled:cursor-not-allowed disabled:opacity-50",

        className
      )}
      {...props}
    />
  );
}

export { Textarea };
