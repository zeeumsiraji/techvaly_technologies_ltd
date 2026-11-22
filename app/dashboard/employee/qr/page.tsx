"use client";

import { useState, useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function GenerateQRPage() {
  const [form, setForm] = useState({
    name: "",
    position: "",
    company: "",
    phone: "",
    email: "",
    website: "",
  });
  
  const [qrValue, setQrValue] = useState<string>("");
  const qrRef = useRef<HTMLDivElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const generateQR = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) {
      alert("নাম আবশ্যক!");
      return;
    }

    // ✅ vCard ফরম্যাট তৈরি (অফলাইনে কন্টাক্ট সেভ করার জন্য)
    const vCardData = `BEGIN:VCARD
VERSION:3.0
FN:${form.name}
ORG:${form.company}
TITLE:${form.position}
TEL;TYPE=CELL:${form.phone}
EMAIL:${form.email}
URL:${form.website}
END:VCARD`;

    setQrValue(vCardData);
  };

  const downloadQR = () => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;
    
    const link = document.createElement("a");
    link.download = `${form.name.replace(/\s+/g, "-")}-qr.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/employee" className="p-2 hover:bg-slate-100 rounded-full">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold">📇 Generate Offline QR</h1>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        {!qrValue ? (
          <form onSubmit={generateQR} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1">নাম *</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Md. Masud Rana"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">পদবি</label>
                <input
                  type="text"
                  name="position"
                  value={form.position}
                  onChange={handleChange}
                  className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="Founder and CEO"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1">কোম্পানি</label>
                <input
                  type="text"
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="BdSoft.Org"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">ফোন</label>
                <input
                  type="text"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="+8801814183559"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1">ইমেইল</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="ceo.bdsoft.org@gmail.com"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">ওয়েবসাইট</label>
                <input
                  type="text"
                  name="website"
                  value={form.website}
                  onChange={handleChange}
                  className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="https://bdsoft.org"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
            >
              Generate QR Code
            </button>
          </form>
        ) : (
          <div className="text-center space-y-6">
            <div ref={qrRef} className="flex justify-center p-4 bg-slate-50 rounded-xl">
              <QRCodeCanvas value={qrValue} size={250} includeMargin />
            </div>
            
            <div className="text-left space-y-2">
              <h2 className="text-lg font-bold border-b pb-2">QR Code Data Preview:</h2>
              <p className="text-sm"><strong>Name:</strong> {form.name}</p>
              <p className="text-sm"><strong>Position:</strong> {form.position}</p>
              <p className="text-sm"><strong>Company:</strong> {form.company}</p>
              <p className="text-sm"><strong>Phone:</strong> {form.phone}</p>
              <p className="text-sm"><strong>Email:</strong> {form.email}</p>
              <p className="text-sm"><strong>Website:</strong> {form.website}</p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={downloadQR}
                className="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700 transition flex items-center justify-center gap-2"
              >
                <Download size={18} /> Download QR
              </button>
              <button
                onClick={() => setQrValue("")}
                className="flex-1 bg-slate-200 text-slate-800 py-2 rounded hover:bg-slate-300 transition"
              >
                Create New
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}