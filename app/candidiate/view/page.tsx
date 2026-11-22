"use client";

import { useEffect, useState } from "react";
import Image from "next/image"; // ✅ Added Next.js Image import

interface EmployeeView {
  name: string;
  phone: string;
  position: string;
  email: string;
  website: string;
  photo: string;
}

export default function CandidateViewPage() {
  // ✅ FIX 1: Initialize state directly from URL to avoid setState in useEffect
  const [data] = useState<EmployeeView>(() => {
    if (typeof window === "undefined") {
      return { name: "", phone: "", position: "", email: "", website: "", photo: "" };
    }
    const params = new URLSearchParams(window.location.search);
    return {
      name: params.get("n") || "",
      phone: params.get("p") || "",
      position: params.get("pos") || "",
      email: params.get("e") || "",
      website: params.get("w") || "",
      photo: params.get("img") || "",
    };
  });

  const [isOnline, setIsOnline] = useState(() => {
    return typeof navigator !== "undefined" ? navigator.onLine : true;
  });
  
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    // Redirect logic
    const checkAndRedirect = () => {
      if (isOnline && data.website) {
        setRedirecting(true);
        const timer = setTimeout(() => {
          let url = data.website;
          if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
          window.location.href = url;
        }, 800);
        return () => clearTimeout(timer);
      }
    };

    checkAndRedirect();

    // Listen for network changes
    const goOnline = () => {
      setIsOnline(true);
      if (data.website) {
        setRedirecting(true);
        let url = data.website;
        if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
        window.location.href = url;
      }
    };
    const goOffline = () => setIsOnline(false);

    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);

    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, [isOnline, data.website]);

  // Instead of showing "Loading...", we check if name is missing (meaning no URL params)
  if (!data.name) {
    return (
      <main style={pageWrap}>
        <p>Loading or no data found…</p>
      </main>
    );
  }

  if (redirecting) {
    return (
      <main style={pageWrap}>
        <div style={cardStyle}>
          <p style={{ textAlign: "center", margin: 0 }}>
            🌐 Redirecting to <strong>{data.website}</strong>…
          </p>
          <p style={{ textAlign: "center", color: "#6b7280", fontSize: 13 }}>
            যদি না যায়, <a href={data.website}>এখানে ক্লিক করুন</a>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main style={pageWrap}>
      <div style={cardStyle}>
        {/* Status badge */}
        <div
          style={{
            display: "inline-block",
            fontSize: 11,
            padding: "3px 10px",
            borderRadius: 999,
            background: isOnline ? "#dcfce7" : "#fee2e2",
            color: isOnline ? "#166534" : "#991b1b",
            marginBottom: 12,
            fontWeight: 600,
          }}
        >
          {isOnline ? "🟢 Online" : "🔴 Offline"}
        </div>

        {/* Photo */}
        {data.photo && (
          // ✅ FIX 2: Replaced <img> with <Image />
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
            <Image
              src={data.photo}
              alt={data.name}
              width={110}
              height={110}
              style={{
                borderRadius: "50%",
                objectFit: "cover",
                border: "3px solid #2563eb",
              }}
            />
          </div>
        )}

        {/* Employee info */}
        <h1
          style={{
            margin: "0 0 4px",
            fontSize: 22,
            textAlign: "center",
            color: "#111827",
          }}
        >
          {data.name || "Unknown"}
        </h1>
        {data.position && (
          <p
            style={{
              margin: "0 0 16px",
              textAlign: "center",
              color: "#2563eb",
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            {data.position}
          </p>
        )}

        <div style={infoBlock}>
          {data.phone && (
            <p style={rowStyle}>
              <span style={labelStyle}>📞 Phone</span>
              <a href={`tel:${data.phone}`} style={linkStyle}>
                {data.phone}
              </a>
            </p>
          )}
          {data.email && (
            <p style={rowStyle}>
              <span style={labelStyle}>✉️ Email</span>
              <a href={`mailto:${data.email}`} style={linkStyle}>
                {data.email}
              </a>
            </p>
          )}
          {data.website && (
            <p style={rowStyle}>
              <span style={labelStyle}>🌐 Website</span>
              <a href={data.website} style={linkStyle}>
                {data.website}
              </a>
            </p>
          )}
        </div>

        {/* Divider */}
        <hr style={{ border: "none", borderTop: "1px solid #e5e7eb", margin: "18px 0" }} />

        {/* BdSoft info */}
        <div style={{ textAlign: "center", fontSize: 13, lineHeight: 1.7, color: "#374151" }}>
          <strong style={{ fontSize: 14 }}>Md. Masud Rana</strong>
          <br />
          Founder and CEO
          <br />
          <span style={{ color: "#2563eb", fontWeight: 600 }}>BdSoft.Org</span>
          <br />
          Cell:{" "}
          <a href="tel:+8801814183559" style={linkStyle}>
            +8801814183559
          </a>
          <br />
          E-mail:{" "}
          <a href="mailto:ceo.bdsoft.org@gmail.com" style={linkStyle}>
            ceo.bdsoft.org@gmail.com
          </a>
          <br />
          202, Adarsha Sarak, Kadomtali, Dhaka-1236
        </div>

        {!isOnline && data.website && (
          <p
            style={{
              marginTop: 16,
              fontSize: 12,
              textAlign: "center",
              color: "#92400e",
              background: "#fef3c7",
              padding: 8,
              borderRadius: 6,
            }}
          >
            Offline আছেন — ইন্টারনেট সংযোগ পেলে{" "}
            <strong>{data.website}</strong> এ redirect হবে।
          </p>
        )}
      </div>
    </main>
  );
}

const pageWrap: React.CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 16,
  background: "#f3f4f6",
  fontFamily: "system-ui, -apple-system, sans-serif",
};

const cardStyle: React.CSSProperties = {
  background: "#fff",
  borderRadius: 16,
  padding: 28,
  maxWidth: 380,
  width: "100%",
  boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
};

const infoBlock: React.CSSProperties = {
  background: "#f9fafb",
  borderRadius: 10,
  padding: "10px 14px",
};

const rowStyle: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  margin: "6px 0",
  fontSize: 14,
  gap: 8,
};

const labelStyle: React.CSSProperties = {
  color: "#6b7280",
  fontSize: 13,
  flexShrink: 0,
};

const linkStyle: React.CSSProperties = {
  color: "#2563eb",
  textDecoration: "none",
  wordBreak: "break-word",
  textAlign: "right",
};