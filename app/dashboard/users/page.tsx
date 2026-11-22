"use client";

import DataTable from "@/components/dashboard/DataTable";
import { useSheet } from "@/lib/dashboard/useSheet";
import { Plus } from "lucide-react";

// গুগল শিটের কলাম অনুযায়ী টাইপ ডিফাইন করা হলো
type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
};

export default function UsersPage() {
  // "Users" হলো আপনার গুগল শিটের নাম
  const { data, loading, error } = useSheet<UserRow>("Users");

  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: "নাম" },
    { key: "email", label: "ইমেইল" },
    {
      key: "role",
      label: "Role",
      render: (r: UserRow) => (
        <span className="px-2 py-1 text-xs rounded bg-blue-100 text-blue-800">
          {r.role || "—"}
        </span>
      ),
    },
    {
      key: "status",
      label: "স্ট্যাটাস",
      render: (r: UserRow) => (
        <span
          className={`px-2 py-1 text-xs rounded ${
            r.status === "Active"
              ? "bg-green-100 text-green-800"
              : "bg-slate-100 text-slate-700"
          }`}
        >
          {r.status || "—"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">👤 Users</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm flex items-center gap-2">
          <Plus size={16} /> Add User
        </button>
      </div>
      {loading && <p className="text-center p-10 text-slate-500">⏳ লোড হচ্ছে...</p>}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
          ⚠️ {error}
        </div>
      )}
      {!loading && !error && <DataTable columns={columns} data={data} />}
    </div>
  );
}