// app/admin/payments/page.tsx (Server)

import PaymentsTable from "@/components/admin/payments/PaymentsTable";

export default async function AdminPaymentsPage() {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/admin/payments?page=1&pageSize=10`,
    {
      method: "GET",
      cache: "no-store", // real-time dashboard
    }
  );

  const { payments: firstPage } = await res.json();

  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold text-white mb-6">Payments Dashboard</h1>

      <PaymentsTable initialPayments={firstPage || []} initialKpis={undefined} />
    </div>
  );
}
