import {
  DollarSign,
  IndianRupee,
  Euro,
  LucideIcon,
  Coins,
} from "lucide-react";

export function getCurrencyIcon(code?: string): LucideIcon {
  if (!code) return Coins;

  switch (code.toUpperCase()) {
    case "USD":
      return DollarSign;
    case "INR":
      return IndianRupee;
    case "EUR":
      return Euro;
    case "AUD":
      return DollarSign;
    default:
      return Coins; 
  }
}
