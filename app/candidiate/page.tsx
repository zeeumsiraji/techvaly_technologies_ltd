"use client";

import { useState, useRef } from "react";
import Image from "next/image"; // ✅ Added Next.js Image
import { QRCodeCanvas } from "qrcode.react";

interface EmployeeData {
  photo: string;
  name: string;
  phone: string;
  position: string;
  email: string;
  website: string;
}

const BdSoftInfo = () => (
  <div style={{ marginTop: 16, fontSize: 13, lineHeight: 1.6, color: "#444" }}>
    <strong>Md. Masud Rana</strong>
    <br />
    Founder and CEO
    <br />
    BdSoft.Org
    <br />
    Cell: +8801814183559
    <br />
    E-mail: ceo.bdsoft.org@gmail.com
    <br />
    202, Adarsha Sarak, Kadomtali, Dhaka-1236
  </div>
);

export default function CandidatePage() {
  const [form, setForm] = useState<EmployeeData>({
    photo: "",
    name: "",
    phone: "",
    position: "",
    email: "",
    website: "",
  });
  const [qrValue, setQrValue] = useState<string>("");
  const qrRef = useRef<HTMLDivElement>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, photo: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) {
      alert("Name এবং Email আবশ্যক।");
      return;
    }

    const baseUrl =
      typeof window !== "undefined" ? window.location.origin : "";
    const params = new URLSearchParams({
      n: form.name,
      p: form.phone,
      pos: form.position,
      e: form.email,
      w: form.website || "",
      img: form.photo || "",
    });

    // QR contains URL → scanning online redirects, offline shows data
    const payload = `${baseUrl}/candidate/view?${params.toString()}`;
    setQrValue(payload);
  };

  const downloadQR = () => {
    const canvas = qrRef.current?.querySelector("canvas");
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${form.name || "employee"}-qr.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const resetForm = () => {
    setForm({
      photo: "",
      name: "",
      phone: "",
      position: "",
      email: "",
      website: "",
    });
    setQrValue("");
  };

  return (
    <main
      style={{
        maxWidth: 720,
        margin: "0 auto",
        padding: 24,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <h1 style={{ fontSize: 24, marginBottom: 16 }}>
        Employee Registration & QR Generator
      </h1>

      {!qrValue && (
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: 12 }}
        >
          <label>
            Photo
            <input
              type="file"
              accept="image/*"
              onChange={handlePhoto}
              style={{ display: "block", marginTop: 4 }}
            />
            {form.photo && (
              // ✅ FIX 1: Replaced <img> with <Image />
              <div style={{ marginTop: 8 }}>
                <Image
                  src={form.photo}
                  alt="preview"
                  width={96}
                  height={96}
                  style={{
                    borderRadius: 8,
                    objectFit: "cover",
                  }}
                  unoptimized // Needed for base64 images
                />
              </div>
            )}
          </label>

          <label>
            Name *
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </label>

          <label>
            Phone Number
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              style={inputStyle}
            />
          </label>

          <label>
            Position
            <input
              name="position"
              value={form.position}
              onChange={handleChange}
              style={inputStyle}
            />
          </label>

          <label>
            Email *
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              style={inputStyle}
            />
          </label>

          <label>
            Website (for online scan redirect)
            <input
              name="website"
              value={form.website}
              onChange={handleChange}
              placeholder="https://example.com"
              style={inputStyle}
            />
          </label>

          <button type="submit" style={btnStyle}>
            Generate QR Code
          </button>
        </form>
      )}

      {qrValue && (
        <div
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: 12,
            padding: 24,
            textAlign: "center",
          }}
        >
          <div ref={qrRef} style={{ display: "inline-block" }}>
            <QRCodeCanvas value={qrValue} size={240} includeMargin />
          </div>

          <div style={{ marginTop: 16 }}>
            {form.photo && (
              // ✅ FIX 2: Replaced <img> with <Image />
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
                <Image
                  src={form.photo}
                  alt={form.name}
                  width={80}
                  height={80}
                  style={{
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                  unoptimized // Needed for base64 images
                />
              </div>
            )}
            <h2 style={{ margin: 0 }}>{form.name}</h2>
            <p style={{ margin: "4px 0", color: "#666" }}>{form.position}</p>
            <p style={{ margin: "2px 0" }}>📞 {form.phone}</p>
            <p style={{ margin: "2px 0" }}>✉️ {form.email}</p>
            {form.website && (
              <p style={{ margin: "2px 0", color: "#2563eb" }}>
                🌐 {form.website}
              </p>
            )}
          </div>

          <BdSoftInfo />

          <div style={{ marginTop: 20, display: "flex", gap: 10, justifyContent: "center" }}>
            <button onClick={downloadQR} style={btnStyle}>
              ⬇️ Download QR
            </button>
            <button
              onClick={resetForm}
              style={{ ...btnStyle, background: "#6b7280" }}
            >
              ➕ New Entry
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  padding: "8px 10px",
  marginTop: 4,
  border: "1px solid #d1d5db",
  borderRadius: 6,
  fontSize: 14,
};

const btnStyle: React.CSSProperties = {
  background: "#2563eb",
  color: "#fff",
  border: "none",
  padding: "10px 18px",
  borderRadius: 8,
  cursor: "pointer",
  fontSize: 14,
};