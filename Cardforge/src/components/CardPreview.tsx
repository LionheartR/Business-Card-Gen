"use client";

import { useEffect, useRef, useState, forwardRef } from "react";
import QRCode from "qrcode";
import { CardData } from "@/types";

interface CardPreviewProps {
  data: CardData;
}

function getLuminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000;
}

const CardPreview = forwardRef<HTMLDivElement, CardPreviewProps>(
  ({ data }, ref) => {
    const [qrDataUrl, setQrDataUrl] = useState<string>("");
    const prevWebsite = useRef<string>("");

    useEffect(() => {
      const url = data.website?.trim();
      if (!url || url === prevWebsite.current) return;
      prevWebsite.current = url;

      let fullUrl = url;
      if (!fullUrl.startsWith("http")) fullUrl = "https://" + fullUrl;

      QRCode.toDataURL(fullUrl, {
        width: 120,
        margin: 1,
        color: {
          dark: data.accentColor || "#000000",
          light: "#ffffff00",
        },
      })
        .then(setQrDataUrl)
        .catch(() => setQrDataUrl(""));
    }, [data.website, data.accentColor]);

    const bgLum = getLuminance(data.backgroundColor || "#0f172a");
    const isDark = bgLum < 128;
    const textColor = data.textColor || (isDark ? "#f8fafc" : "#0f172a");
    const accentColor = data.accentColor || "#6366f1";

    // Subtle secondary bg for the right strip
    const stripBg = isDark
      ? "rgba(255,255,255,0.07)"
      : "rgba(0,0,0,0.07)";

    const name = data.fullName || "Your Name";
    const title = data.jobTitle || "Job Title";
    const company = data.companyName || "Company";

    return (
      <div
        ref={ref}
        style={{
          width: "680px",
          height: "380px",
          borderRadius: "20px",
          background: data.backgroundColor || "#0f172a",
          color: textColor,
          fontFamily: "'Sora', 'DM Sans', sans-serif",
          display: "flex",
          overflow: "hidden",
          position: "relative",
          boxShadow: `0 32px 80px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.06)`,
          transition: "background 0.4s ease, color 0.4s ease",
        }}
      >
        {/* Decorative top-left arc */}
        <svg
          style={{ position: "absolute", top: 0, left: 0, opacity: 0.12 }}
          width="220"
          height="220"
          viewBox="0 0 220 220"
        >
          <circle
            cx="0"
            cy="0"
            r="200"
            fill="none"
            stroke={accentColor}
            strokeWidth="40"
          />
        </svg>

        {/* Left content panel */}
        <div
          style={{
            flex: 1,
            padding: "40px 36px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            position: "relative",
            zIndex: 1,
          }}
        >
          {/* Logo + Company */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {data.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.logoUrl}
                alt="Logo"
                style={{
                  width: "44px",
                  height: "44px",
                  objectFit: "contain",
                  borderRadius: "10px",
                }}
              />
            ) : (
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "10px",
                  background: accentColor,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "18px",
                  fontWeight: 800,
                  color: "#fff",
                  flexShrink: 0,
                }}
              >
                {company.charAt(0).toUpperCase()}
              </div>
            )}
            <span
              style={{
                fontSize: "15px",
                fontWeight: 700,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                opacity: 0.75,
              }}
            >
              {company}
            </span>
          </div>

          {/* Name & Title */}
          <div>
            <div
              style={{
                fontSize: "34px",
                fontWeight: 800,
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
                marginBottom: "8px",
              }}
            >
              {name}
            </div>
            <div
              style={{
                fontSize: "14px",
                fontWeight: 500,
                opacity: 0.65,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {title}
            </div>
          </div>

          {/* Contact details */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {data.email && (
              <ContactRow
                icon={
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="4" width="20" height="16" rx="2"/>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                  </svg>
                }
                label={data.email}
                accent={accentColor}
                textColor={textColor}
              />
            )}
            {data.phone && (
              <ContactRow
                icon={
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.9 12.5 19.79 19.79 0 0 1 1.85 3.93 2 2 0 0 1 3.83 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l.91-1.09a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                  </svg>
                }
                label={data.phone}
                accent={accentColor}
                textColor={textColor}
              />
            )}
            {data.website && (
              <ContactRow
                icon={
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/>
                    <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                  </svg>
                }
                label={data.website.replace(/^https?:\/\//, "")}
                accent={accentColor}
                textColor={textColor}
              />
            )}
          </div>
        </div>

        {/* Right strip */}
        <div
          style={{
            width: "160px",
            background: stripBg,
            borderLeft: `1px solid rgba(255,255,255,0.06)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px",
            padding: "24px 16px",
            position: "relative",
            flexShrink: 0,
          }}
        >
          {/* Accent bar */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "4px",
              background: accentColor,
              borderRadius: "0 0 4px 4px",
            }}
          />

          {qrDataUrl ? (
            <div
              style={{
                background: "#fff",
                borderRadius: "12px",
                padding: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrDataUrl} alt="QR Code" style={{ width: "90px", height: "90px" }} />
            </div>
          ) : (
            <div
              style={{
                width: "106px",
                height: "106px",
                borderRadius: "12px",
                border: `2px dashed rgba(255,255,255,0.2)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "11px",
                opacity: 0.4,
                textAlign: "center",
                padding: "8px",
              }}
            >
              Enter URL for QR
            </div>
          )}

          <div
            style={{
              fontSize: "10px",
              opacity: 0.4,
              textAlign: "center",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}
          >
            Scan to visit
          </div>

          {/* Bottom accent dot decoration */}
          <div style={{ display: "flex", gap: "5px", marginTop: "auto" }}>
            {[1, 0.5, 0.25].map((op, i) => (
              <div
                key={i}
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: accentColor,
                  opacity: op,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }
);

CardPreview.displayName = "CardPreview";
export default CardPreview;

// ─── Sub-component ────────────────────────────────────────────────────────────
function ContactRow({
  icon,
  label,
  accent,
  textColor,
}: {
  icon: React.ReactNode;
  label: string;
  accent: string;
  textColor: string;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <span style={{ color: accent, flexShrink: 0, opacity: 0.9 }}>{icon}</span>
      <span
        style={{
          fontSize: "12.5px",
          opacity: 0.8,
          color: textColor,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          maxWidth: "320px",
        }}
      >
        {label}
      </span>
    </div>
  );
}
