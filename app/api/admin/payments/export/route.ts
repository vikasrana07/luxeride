// app/api/admin/payments/export/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { Parser as Json2Csv } from "json2csv";
import PDFDocument from "pdfkit";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const format = (url.searchParams.get("format") || "csv").toLowerCase();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stripe_payments")
    .select("*, bookings(id, car_name), profiles(full_name, email)")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // CSV
  if (format === "csv") {
    const rows = (data || []).map((r: any) => ({
      id: r.id,
      user: r.profiles?.full_name ?? "",
      email: r.profiles?.email ?? "",
      car: r.bookings?.car_name ?? "",
      amount: r.amount,
      currency: r.currency,
      status: r.status,
      created_at: r.created_at,
      stripe_session_id: r.stripe_session_id,
    }));

    const parser = new Json2Csv();
    const csv = parser.parse(rows);

    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="payments-${Date.now()}.csv"`,
      },
    });
  }

  // PDF
  if (format === "pdf") {
    const pdf = new PDFDocument({ margin: 30 });
    const chunks: any[] = [];
    pdf.on("data", (c) => chunks.push(c));
    pdf.on("end", () => {});
    pdf.fontSize(18).text("Payments Export", { align: "center" });
    pdf.moveDown();

    (data || []).forEach((r: any) => {
      pdf.fontSize(10).text(
        `ID: ${r.id} | User: ${r.profiles?.full_name || "-"} | Email: ${r.profiles?.email || "-"}`
      );
      pdf.text(`Car: ${r.bookings?.car_name || "-"} | Amount: ${r.amount} ${r.currency} | Status: ${r.status}`);
      pdf.text(`Created: ${new Date(r.created_at).toLocaleString()}`);
      pdf.moveDown(0.5);
    });

    pdf.end();

    const buffer = Buffer.concat(chunks);
    return new Response(buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="payments-${Date.now()}.pdf"`,
      },
    });
  }

  return NextResponse.json({ error: "Unsupported format" }, { status: 400 });
}
