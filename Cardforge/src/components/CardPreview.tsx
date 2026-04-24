"use client";
import { useEffect, useRef, useState, forwardRef } from "react";
import QRCode from "qrcode";
import { CardData } from "@/types";

function getLuminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const cleaned = hex.replace("#", "");
  return {
    r: parseInt(cleaned.slice(0, 2), 16),
    g: parseInt(cleaned.slice(2, 4), 16),
    b: parseInt(cleaned.slice(4, 6), 16),
  };
}

const CardPreview = forwardRef<HTMLDivElement, { data: CardData }>(
  ({ data }, ref) => {
    const [qrDataUrl, setQrDataUrl] = useState("");
    const prevWebsite = useRef<string>("");

    const bg = data.backgroundColor || "#0f172a";
    const accent = data.accentColor || "#6366f1";
    const textColor = data.textColor || "#f8fafc";
    const isDark = getLuminance(bg) < 128;
    const mutedText = isDark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)";

    const accentRgb = hexToRgb(accent);
    // Accent-tinted strip — ties into the card palette instead of using a flat white overlay
    const stripBg = `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.12)`;
    const stripBorder = `rgba(${accentRgb.r}, ${accentRgb.g}, ${accentRgb.b}, 0.30)`;

    const name = data.fullName || "Your Name";
    const title = data.jobTitle || "JOB TITLE";
    const company = data.companyName || "COMPANY";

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
          // Use textColor so dots always contrast against the card background
          dark: textColor,
          light: "#ffffff00",
        },
      })
        .then(setQrDataUrl)
        .catch(() => setQrDataUrl(""));
    }, [data.website, data.accentColor, textColor]);

    function ContactRow({ icon, label }: { icon: React.ReactNode; label: string }) {
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: mutedText }}>
          <span style={{ opacity: 0.7 }}>{icon}</span>
          <span>{label}</span>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        style={{
          width: 680,
          height: 380,
          borderRadius: 20,
          overflow: "hidden",
          display: "flex",
          backgroundColor: bg,
          color: textColor,
          fontFamily: "'Sora', sans-serif",
          position: "relative",
          boxShadow: `0 25px 60px rgba(0,0,0,0.4)`,
        }}
      >
        {/* ── decorative arc ── */}
        <svg
          style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", opacity: 0.06 }}
          viewBox="0 0 680 380"
          preserveAspectRatio="none"
        >
          <circle cx="140" cy="380" r="320" fill={accent} />
        </svg>

        {/* ── LEFT PANEL ── */}
        <div
          style={{
            flex: 1,
            padding: "36px 32px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          {/* logo + company */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {data.logoUrl ? (
              <img
                src={data.logoUrl}
                alt="Logo"
                style={{ height: 32, maxWidth: 120, objectFit: "contain" }}
              />
            ) : (
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: accent,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#fff",
                }}
              >
                {company.charAt(0).toUpperCase()}
              </div>
            )}
            <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.12em", opacity: 0.9 }}>
              {company.toUpperCase()}
            </span>
          </div>

          {/* name + title */}
          <div>
            <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em", marginBottom: 4 }}>
              {name}
            </div>
            <div style={{ fontSize: 11, fontWeight: 500, letterSpacing: "0.14em", color: accent }}>
              {title.toUpperCase()}
            </div>
          </div>

          {/* contact */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {data.email && (
              <ContactRow
                icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>}
                label={data.email}
              />
            )}
            {data.phone && (
              <ContactRow
                icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.56 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>}
                label={data.phone}
              />
            )}
            {data.website && (
              <ContactRow
                icon={<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>}
                label={data.website}
              />
            )}
          </div>
        </div>

        {/* ── RIGHT STRIP ── */}
        <div
          style={{
            width: 160,
            // Accent-tinted background — same palette as the card, not a flat white overlay
            background: stripBg,
            // Soft left border instead of a jarring background change
            borderLeft: `1px solid ${stripBorder}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            padding: "24px 16px",
            position: "relative",
          }}
        >
          {/* accent left-edge rule — reinforces section without splitting the card */}
          <div
            style={{
              position: "absolute",
              top: "15%",
              bottom: "15%",
              left: 0,
              width: 3,
              borderRadius: "0 3px 3px 0",
              background: accent,
              opacity: 0.8,
            }}
          />

          {qrDataUrl ? (
            <img src={qrDataUrl} alt="QR Code" style={{ width: 90, height: 90 }} />
          ) : (
            <div
              style={{
                width: 90,
                height: 90,
                border: `2px dashed ${mutedText}`,
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 10,
                color: mutedText,
                textAlign: "center",
                padding: 8,
              }}
            >
              Enter URL for QR
            </div>
          )}

          <div
            style={{
              fontSize: 9,
              letterSpacing: "0.14em",
              color: mutedText,
              textTransform: "uppercase",
            }}
          >
            Scan to Visit
          </div>

          {/* three dots decoration */}
          <div style={{ display: "flex", gap: 4, position: "absolute", bottom: 16 }}>
            {[accent, mutedText, mutedText].map((c, i) => (
              <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", background: c }} />
            ))}
          </div>
        </div>
      </div>
    );
  }
);

CardPreview.displayName = "CardPreview";
export default CardPreview;
