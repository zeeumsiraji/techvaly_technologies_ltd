"use client";

import { useEffect, useState } from "react";
import DataTable from "@/components/dashboard/DataTable";
import { Plus, Edit2, Trash2, ExternalLink, X, QrCode } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react"; // ✅ QR প্যাকেজ ইমপোর্ট

type EmployeeRow = {
  id: string;
  name: string;
  position: string;
  company: string;
  phone: string;
  email: string;
  website: string;
  photo: string;
  services: string;
};

export default function EmployeesPage() {
  const [data, setData] = useState<EmployeeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add/Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<EmployeeRow | null>(null);
  const [formData, setFormData] = useState<Partial<EmployeeRow>>({});

  // QR Modal State
  const [qrModalData, setQrModalData] = useState<{ name: string; vcard: string } | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/employee");
      const json = await res.json();
      if (json.ok) {
        setData(json.data);
        setError(null);
      } else {
        setError(json.error || "ডেটা লোড করতে সমস্যা হয়েছে");
      }
    } catch {
      setError("সার্ভারের সাথে যোগাযোগ করা যাচ্ছে না");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("আপনি কি নিশ্চিত যে এই কর্মচারীর তথ্য ডিলিট করতে চান?")) return;

    try {
      const res = await fetch(`/api/employee?id=${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.ok) {
        alert("সফলভাবে ডিলিট করা হয়েছে!");
        fetchData();
      } else {
        alert("ডিলিট করতে সমস্যা হয়েছে: " + json.error);
      }
    } catch {
      alert("ডিলিট করতে সমস্যা হয়েছে!");
    }
  };

  const openModal = (employee?: EmployeeRow) => {
    if (employee) {
      setEditingEmployee(employee);
      setFormData(employee);
    } else {
      setEditingEmployee(null);
      setFormData({});
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editingEmployee ? "PUT" : "POST";

    try {
      const res = await fetch("/api/employee", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const json = await res.json();

      if (json.ok) {
        alert(`সফলভাবে ${editingEmployee ? "আপডেট" : "যোগ"} করা হয়েছে!`);
        setIsModalOpen(false);
        fetchData();
      } else {
        alert("সমস্যা হয়েছে: " + json.error);
      }
    } catch {
      alert("সেভ করতে সমস্যা হয়েছে!");
    }
  };

  // ✅ Helper: Google Drive লিংককে সরাসরি ইমেজ লিংকে রূপান্তর করা
  const getDirectImageUrl = (url: string) => {
    if (!url) return "";
    if (url.includes("drive.google.com")) {
      const match = url.match(/[-\w]{25,}/);
      if (match) {
        return `https://lh3.googleusercontent.com/d/${match[0]}`;
      }
    }
    return url;
  };

  // ✅ Helper: vCard ফরম্যাট তৈরি করা (অফলাইনে কন্টাক্ট সেভ করার জন্য)
  const generateVCard = (emp: EmployeeRow) => {
    return `BEGIN:VCARD
VERSION:3.0
FN:${emp.name}
ORG:${emp.company}
TITLE:${emp.position}
TEL;TYPE=CELL:${emp.phone}
EMAIL:${emp.email}
URL:${emp.website}
END:VCARD`;
  };

  const openQRModal = (emp: EmployeeRow) => {
    setQrModalData({
      name: emp.name,
      vcard: generateVCard(emp),
    });
  };

  const columns = [
    { key: "id", label: "ID" },
    {
      key: "photo",
      label: "ছবি",
      render: (r: EmployeeRow) => {
        const imageUrl = getDirectImageUrl(r.photo);
        return imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={r.name}
            className="w-10 h-10 rounded-full object-cover border border-slate-200"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://via.placeholder.com/40?text=No+Img";
            }}
          />
        ) : (
          <span className="text-slate-400 text-xs">No Photo</span>
        );
      },
    },
    { key: "name", label: "নাম" },
    { key: "position", label: "পদবি" },
    { key: "company", label: "কোম্পানি" },
    { key: "phone", label: "ফোন" },
    { key: "email", label: "ইমেইল" },
    {
      key: "website",
      label: "ওয়েবসাইট",
      render: (r: EmployeeRow) => (
        <a
          href={r.website?.startsWith("http") ? r.website : `https://${r.website}`}
          target="_blank"
          rel="noreferrer"
          className="text-blue-600 hover:underline"
        >
          {r.website || "—"}
        </a>
      ),
    },
    {
      key: "action",
      label: "Action",
      render: (r: EmployeeRow) => (
        <div className="flex items-center gap-2">
          {/* ✅ QR Code Generate Button */}
          <button
            onClick={() => openQRModal(r)}
            className="text-purple-600 hover:bg-purple-50 p-1.5 rounded"
            title="Generate QR Code"
          >
            <QrCode size={16} />
          </button>

          {/* View Card Button */}
          <button
            onClick={() =>
              window.open(
                `/candidiate/view?n=${r.name}&pos=${r.position}&p=${r.phone}&e=${
                  r.email
                }&w=${r.website}&img=${encodeURIComponent(
                  getDirectImageUrl(r.photo)
                )}`,
                "_blank"
              )
            }
            className="text-blue-600 hover:bg-blue-50 p-1.5 rounded"
            title="View Card"
          >
            <ExternalLink size={16} />
          </button>

          {/* Edit Button */}
          <button
            onClick={() => openModal(r)}
            className="text-orange-500 hover:bg-orange-50 p-1.5 rounded"
            title="Edit"
          >
            <Edit2 size={16} />
          </button>

          {/* Delete Button */}
          <button
            onClick={() => handleDelete(r.id)}
            className="text-red-600 hover:bg-red-50 p-1.5 rounded"
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4 relative">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">💼 Employees</h1>
        <button
          onClick={() => openModal()}
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm flex items-center gap-2 hover:bg-blue-700 transition"
        >
          <Plus size={16} /> Add Employee
        </button>
      </div>

      {/* Loading & Error State */}
      {loading && <p className="text-center p-10 text-slate-500">⏳ লোড হচ্ছে...</p>}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
          ⚠️ {error}
        </div>
      )}

      {/* Data Table */}
      {!loading && !error && <DataTable columns={columns} data={data} />}

      {/* ✅ Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg shadow-xl relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold mb-4">
              {editingEmployee ? "কর্মচারীর তথ্য আপডেট করুন" : "নতুন কর্মচারী যোগ করুন"}
            </h2>

            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm mb-1">নাম *</label>
                  <input
                    type="text"
                    required
                    value={formData.name || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">পদবি</label>
                  <input
                    type="text"
                    value={formData.position || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, position: e.target.value })
                    }
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm mb-1">কোম্পানি</label>
                  <input
                    type="text"
                    value={formData.company || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, company: e.target.value })
                    }
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">ফোন</label>
                  <input
                    type="text"
                    value={formData.phone || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm mb-1">ইমেইল</label>
                  <input
                    type="email"
                    value={formData.email || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">ওয়েবসাইট</label>
                  <input
                    type="text"
                    value={formData.website || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, website: e.target.value })
                    }
                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm mb-1">ছবি (Google Drive / Image URL)</label>
                <input
                  type="text"
                  value={formData.photo || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, photo: e.target.value })
                  }
                  className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="https://drive.google.com/file/d/..."
                />
              </div>

              <div>
                <label className="block text-sm mb-1">সার্ভিস সমূহ</label>
                <textarea
                  value={formData.services || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, services: e.target.value })
                  }
                  className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  rows={2}
                  placeholder="1. Nursing Care 2. Web App..."
                />
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700 transition"
                >
                  সেভ করুন
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-slate-200 text-slate-800 py-2 rounded hover:bg-slate-300 transition"
                >
                  বাতিল
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ✅ QR Code Modal */}
      {qrModalData && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-sm shadow-xl relative text-center">
            <button
              onClick={() => setQrModalData(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700"
            >
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold mb-4">QR Code: {qrModalData.name}</h2>
            
            <div className="flex justify-center p-4 bg-slate-50 rounded-xl mb-4">
              <QRCodeCanvas value={qrModalData.vcard} size={220} includeMargin />
            </div>
            
            <p className="text-xs text-slate-500 mb-4">
              এই QR কোডটি স্ক্যান করলে ইন্টারনেট ছাড়াই ফোনে কন্টাক্ট হিসেবে সেভ হবে।
            </p>

            <button
              onClick={() => setQrModalData(null)}
              className="w-full bg-slate-200 text-slate-800 py-2 rounded hover:bg-slate-300 transition"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      )}
    </div>
  );
}