"use client";

import { useEffect, useRef, useState } from "react";
import { Bell } from "lucide-react";

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const notifications = [
    { id: 1, text: "Your booking was confirmed!", time: "2h ago" },
    { id: 2, text: "New exclusive offers available.", time: "1d ago" },
    { id: 3, text: "Your profile was updated successfully.", time: "3d ago" },
  ];

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Icon */}
      <button
        onClick={() => setOpen((p) => !p)}
        className="relative p-2 rounded-md hover:bg-brand-secondary transition"
      >
        <Bell className="h-6 w-6 text-white" />

        {/* Badge */}
        {notifications.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
            {notifications.length}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 mt-3 w-72 bg-brand-secondary border border-brand-accent rounded-lg shadow-xl animate-fadeIn overflow-hidden">
          <div className="px-4 py-3 bg-brand-primary border-b border-brand-accent">
            <p className="text-white font-semibold">Notifications</p>
          </div>

          <div className="max-h-64 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="p-4 text-brand-light text-sm">No new notifications</p>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className="px-4 py-3 border-b border-brand-primary hover:bg-brand-primary/60 cursor-pointer transition"
                >
                  <p className="text-white text-sm">{n.text}</p>
                  <span className="text-brand-light text-xs">{n.time}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}
