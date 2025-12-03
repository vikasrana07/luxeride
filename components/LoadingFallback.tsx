import { Car } from "lucide-react";

export default function LoadingFallback() {
  return (
    <div className="flex flex-col items-center justify-center h-48 gap-4">
      
      {/* Road Progress */}
      <div className="relative w-48 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div className="absolute inset-0 h-full bg-brand-accent animate-progress"></div>
      </div>

      {/* Car Animation */}
      <Car className="w-16 h-16 text-brand-accent mx-auto mb-6 animate-drive" />

      <p className="text-gray-600 text-sm animate-pulse">
        Loading your ride…
      </p>
    </div>
  );
}
