"use client";

import { X } from "lucide-react";
import { Booking } from "@/types";
import CurrencySymbol from "../CurrencySymbol";

export default function PaymentModal({
  confirmingPayment,
  handlePaymentConfirm,
  loadingPayment,
  close,
}: {
  confirmingPayment: Booking;
  handlePaymentConfirm: () => void;
  loadingPayment: boolean;
  close: () => void;
}) {
  const remaining =
    confirmingPayment.total_price - confirmingPayment.amount_paid;
const currency = (
    process.env.NEXT_PUBLIC_DEFAULT_CURRENCY || 'INR'
  ).toLowerCase()
  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
      <div className="bg-brand-secondary p-8 rounded-lg shadow-xl w-full max-w-md text-center relative">
        {/* Close */}
        <button
          onClick={close}
          className="absolute top-3 right-3 text-brand-light hover:text-white"
        >
          <X size={18} />
        </button>

        {/* Title */}
        <h2 className="text-xl font-bold text-white mb-4">Confirm Payment</h2>

        {/* Body */}
        <p className="text-brand-light mb-6">
          Pay{" "}
          <span className="font-bold text-white"><CurrencySymbol code={currency} />{remaining.toLocaleString()}</span>{" "}
          for <span className="text-white">{confirmingPayment.car.name}</span>?
        </p>

        {/* Buttons */}
        <div className="flex justify-center space-x-4">
          <button
            onClick={close}
            className="bg-gray-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-gray-500"
          >
            Cancel
          </button>

          <button
            onClick={handlePaymentConfirm}
            disabled={loadingPayment}
            className="bg-green-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-500 disabled:opacity-70"
          >
            {loadingPayment ? "Processing..." : "Confirm & Pay"}
          </button>
        </div>
      </div>
    </div>
  );
}
