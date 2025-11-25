"use client";
import Link from "next/link";
import { ShieldAlert, Home, ArrowLeft } from "lucide-react";

export default function NotAuthorizedPage() {
  return (
    <section className="min-h-screen flex flex-col items-center justify-center text-center bg-brand-primary text-white px-6">
      <div className="animate-fade-in">
        <ShieldAlert className="w-16 h-16 text-red-500 mx-auto mb-6" />
        
        <h1 className="text-5xl font-extrabold mb-4">Access Denied</h1>
        <h2 className="text-2xl font-bold mb-2">You Are Not Authorized</h2>

        <p className="text-brand-light max-w-md mx-auto mb-8">
          Sorry! You don’t have permission to access this page.
          If you believe this is a mistake, please contact the administrator.
        </p>

        <div className="flex gap-4 justify-center">
          <Link
            href="/"
            className="flex items-center gap-2 bg-brand-accent px-5 py-3 rounded-lg font-semibold hover:bg-brand-light hover:text-brand-primary transition-colors"
          >
            <Home size={18} /> Go Home
          </Link>

          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 border border-brand-accent px-5 py-3 rounded-lg text-brand-light hover:bg-brand-accent hover:text-white transition-colors"
          >
            <ArrowLeft size={18} /> Go Back
          </button>
        </div>
      </div>
    </section>
  );
}
