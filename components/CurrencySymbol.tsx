"use client";

import { getCurrencyIcon } from "@/lib/currency-icons";

export default function CurrencySymbol({ code }: { code: string }) {
  const Icon = getCurrencyIcon(code);
  return <Icon className="w-4 h-4 inline-block text-green-400" />;
}
