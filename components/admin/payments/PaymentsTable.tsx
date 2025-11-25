"use client";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge"; // shadcn badge
import dynamic from "next/dynamic";
import { format } from "date-fns";

const Recharts = dynamic(() => import("recharts"), { ssr: false });

// types
type Payment = any;

export default function PaymentsTable({ initialPayments = [], initialKpis = null }: { initialPayments: Payment[], initialKpis: any }) {
  const [payments, setPayments] = useState<Payment[]>(initialPayments);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<Payment | null>(null);
  const [kpis, setKpis] = useState(initialKpis);

  useEffect(() => {
    fetchPage(1);
  }, []);

  async function fetchPage(p: number) {
    setLoading(true);
    const params = new URLSearchParams({ page: String(p), pageSize: String(pageSize), search, status });
    const res = await fetch(`/api/admin/payments?${params.toString()}`);
    const json = await res.json();
    setPayments(json.payments || []);
    setTotalPages(json.meta?.totalPages || 1);
    setPage(json.meta?.page || p);
    setLoading(false);
  }

  async function exportCsv() {
    window.open(`/api/admin/payments/export?format=csv`, "_blank");
  }

  async function exportPdf() {
    window.open(`/api/admin/payments/export?format=pdf`, "_blank");
  }

  // download Stripe receipt for payment
  function openReceipt(paymentId: string) {
    window.open(`/api/admin/payments/receipt/${paymentId}`, "_blank");
  }

  return (
    <div className="bg-brand-secondary p-6 rounded-xl shadow-xl space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-brand-primary rounded">
          <div className="text-sm text-brand-light">Total Revenue</div>
          <div className="text-2xl font-bold">₹{kpis?.totalRevenue?.toLocaleString("en-IN") ?? "-"}</div>
        </div>
        <div className="p-4 bg-brand-primary rounded">
          <div className="text-sm text-brand-light">Last 30 Days</div>
          <div className="text-2xl font-bold">₹{kpis?.last30Revenue?.toLocaleString("en-IN") ?? "-"}</div>
        </div>
        <div className="p-4 bg-brand-primary rounded">
          <div className="text-sm text-brand-light">Paid / Pending</div>
          <div className="text-2xl font-bold">{/* map counts */}
            {kpis?.counts?.map((c: any) => `${c.status}: ${c.count}`).join(" · ") ?? "-"}
          </div>
        </div>
      </div>

      {/* Filters + Export */}
      <div className="flex flex-wrap gap-3 items-center">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="p-2 rounded bg-brand-primary text-white" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="p-2 rounded bg-brand-primary text-white">
          <option value="all">All</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
        </select>
        <button className="btn" onClick={() => fetchPage(1)}>Search</button>
        <div className="ml-auto flex gap-2">
          <button onClick={exportCsv} className="btn">Export CSV</button>
          <button onClick={exportPdf} className="btn">Export PDF</button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>...</thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id}>
                <td>{p.profiles?.full_name}</td>
                <td>{p.profiles?.email}</td>
                <td>{p.bookings?.car_name}</td>
                <td>₹{Number(p.amount).toLocaleString("en-IN")}</td>
                <td>
                  <Badge variant={p.status === "paid" ? "success" : p.status === "pending" ? "warning" : "destructive"}>
                    {p.status}
                  </Badge>
                </td>
                <td>{format(new Date(p.created_at), "dd MMM yyyy")}</td>
                <td>
                  <button onClick={() => { setSelected(p); }}>View</button>
                  <button onClick={() => openReceipt(p.id)}>Receipt</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center">
        <button disabled={page <= 1} onClick={() => fetchPage(page - 1)}>Prev</button>
        <div>Page {page} / {totalPages}</div>
        <button disabled={page >= totalPages} onClick={() => fetchPage(page + 1)}>Next</button>
      </div>

      {/* Payment Details Modal */}
      {selected && (
        <dialog open className="modal">
          <div className="modal-box">
            <h3 className="text-lg font-bold">Payment — {selected.id}</h3>
            <div className="space-y-2">
              <div><strong>User:</strong> {selected.profiles?.full_name} ({selected.profiles?.email})</div>
              <div><strong>Car:</strong> {selected.bookings?.car_name}</div>
              <div><strong>Amount:</strong> ₹{selected.amount}</div>
              <div><strong>Status:</strong> <Badge>{selected.status}</Badge></div>
              <pre className="text-xs bg-slate-900 p-2 rounded">{JSON.stringify(selected.metadata || {}, null, 2)}</pre>
            </div>

            <div className="modal-action">
              <button className="btn" onClick={() => { setSelected(null); }}>Close</button>
              <a className="btn" target="_blank" href={`/api/admin/payments/receipt/${selected.id}`}>Open Stripe Receipt</a>
            </div>
          </div>
        </dialog>
      )}

      {/* Chart (Revenue by Month) */}
      <div className="mt-6">
        {/* Recharts example */}
        {/* You must fetch timeseries from server and pass it here */}
      </div>
    </div>
  );
}
