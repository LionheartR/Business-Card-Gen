"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { CardData } from "@/types";
import { extractColorsFromImage, extractColorsFromWebsite } from "./ColorExtractor";

interface CardEditorProps {
  data: CardData;
  onChange: (data: CardData) => void;
  onDownload: () => void;
  isDownloading: boolean;
}

export default function CardEditor({
  data,
  onChange,
  onDownload,
  isDownloading,
}: CardEditorProps) {
  const [extracting, setExtracting] = useState(false);
  const [extractSource, setExtractSource] = useState<"logo" | "url" | null>(null);
  const urlDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const update = (field: keyof CardData, value: string | null) => {
    onChange({ ...data, [field]: value });
  };

  // Debounced URL color extraction
  useEffect(() => {
    if (!data.website?.trim()) return;
    if (urlDebounceRef.current) clearTimeout(urlDebounceRef.current);
    urlDebounceRef.current = setTimeout(async () => {
      setExtracting(true);
      setExtractSource("url");
      try {
        const colors = await extractColorsFromWebsite(data.website);
        onChange({
          ...data,
          backgroundColor: colors.background,
          textColor: colors.text,
          accentColor: colors.accent,
        });
      } finally {
        setExtracting(false);
        setExtractSource(null);
      }
    }, 1200);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.website]);

  const handleLogoUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const url = ev.target?.result as string;
        setExtracting(true);
        setExtractSource("logo");
        try {
          const colors = await extractColorsFromImage(url);
          onChange({
            ...data,
            logoUrl: url,
            backgroundColor: colors.background,
            textColor: colors.text,
            accentColor: colors.accent,
          });
        } finally {
          setExtracting(false);
          setExtractSource(null);
        }
      };
      reader.readAsDataURL(file);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data]
  );

  return (
    <div className="editor-panel">
      <div className="editor-header">
        <div className="logo-mark">CF</div>
        <div>
          <h1 className="app-title">CardForge</h1>
          <p className="app-subtitle">Business card generator</p>
        </div>
      </div>

      <div className="form-scroll">
        {/* ── Identity ── */}
        <Section label="Identity">
          <Field label="Full Name">
            <Input
              placeholder="Jane Doe"
              value={data.fullName}
              onChange={(v) => update("fullName", v)}
              icon={<PersonIcon />}
            />
          </Field>
          <Field label="Job Title">
            <Input
              placeholder="Senior Designer"
              value={data.jobTitle}
              onChange={(v) => update("jobTitle", v)}
              icon={<BriefcaseIcon />}
            />
          </Field>
          <Field label="Company">
            <Input
              placeholder="Acme Corp"
              value={data.companyName}
              onChange={(v) => update("companyName", v)}
              icon={<BuildingIcon />}
            />
          </Field>
        </Section>

        {/* ── Contact ── */}
        <Section label="Contact">
          <Field label="Email">
            <Input
              placeholder="jane@acme.com"
              value={data.email}
              onChange={(v) => update("email", v)}
              icon={<MailIcon />}
              type="email"
            />
          </Field>
          <Field label="Phone">
            <Input
              placeholder="+1 555 000 0000"
              value={data.phone}
              onChange={(v) => update("phone", v)}
              icon={<PhoneIcon />}
              type="tel"
            />
          </Field>
          <Field label="Website">
            <div style={{ position: "relative" }}>
              <Input
                placeholder="acme.com"
                value={data.website}
                onChange={(v) => update("website", v)}
                icon={<GlobeIcon />}
              />
              {extracting && extractSource === "url" && (
                <div className="extract-badge">
                  <Spinner /> Extracting colors…
                </div>
              )}
            </div>
          </Field>
        </Section>

        {/* ── Logo ── */}
        <Section label="Logo">
          <div
            className="logo-dropzone"
            onClick={() => fileInputRef.current?.click()}
          >
            {data.logoUrl ? (
              <div className="logo-preview-wrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={data.logoUrl} alt="Logo" className="logo-preview-img" />
                <div className="logo-preview-overlay">
                  <UploadIcon />
                  <span>Replace</span>
                </div>
              </div>
            ) : (
              <div className="logo-dropzone-inner">
                <UploadIcon />
                <span className="dz-title">Upload Logo</span>
                <span className="dz-sub">PNG, SVG, JPG · max 2MB</span>
              </div>
            )}
            {extracting && extractSource === "logo" && (
              <div className="extract-badge extract-badge--center">
                <Spinner /> Extracting colors…
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleLogoUpload}
          />
        </Section>

        {/* ── Colors ── */}
        <Section label="Colors">
          <div className="color-grid">
            <ColorField
              label="Background"
              value={data.backgroundColor}
              onChange={(v) => update("backgroundColor", v)}
            />
            <ColorField
              label="Text"
              value={data.textColor}
              onChange={(v) => update("textColor", v)}
            />
            <ColorField
              label="Accent"
              value={data.accentColor}
              onChange={(v) => update("accentColor", v)}
            />
          </div>
          <p className="color-hint">
            Colors auto-extracted from your URL or logo — override anytime.
          </p>
        </Section>
      </div>

      {/* ── Download ── */}
      <div className="download-section">
        <button
          className={`download-btn ${isDownloading ? "downloading" : ""}`}
          onClick={onDownload}
          disabled={isDownloading}
        >
          {isDownloading ? (
            <>
              <Spinner /> Generating PNG…
            </>
          ) : (
            <>
              <DownloadIcon /> Download Card PNG
            </>
          )}
        </button>
      </div>

      <style>{`
        .editor-panel {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: #0d1117;
          border-right: 1px solid rgba(255,255,255,0.06);
          font-family: 'DM Sans', 'Sora', sans-serif;
        }
        .editor-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 24px 24px 20px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          flex-shrink: 0;
        }
        .logo-mark {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 14px;
          color: #fff;
          letter-spacing: 0.02em;
          flex-shrink: 0;
        }
        .app-title {
          font-size: 18px;
          font-weight: 700;
          color: #f1f5f9;
          margin: 0;
          letter-spacing: -0.01em;
        }
        .app-subtitle {
          font-size: 12px;
          color: #64748b;
          margin: 2px 0 0;
        }
        .form-scroll {
          flex: 1;
          overflow-y: auto;
          padding: 8px 0;
          scrollbar-width: thin;
          scrollbar-color: rgba(255,255,255,0.1) transparent;
        }
        .form-section {
          padding: 16px 24px;
          border-bottom: 1px solid rgba(255,255,255,0.04);
        }
        .section-label {
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #6366f1;
          margin-bottom: 14px;
        }
        .form-field {
          margin-bottom: 12px;
        }
        .form-field:last-child {
          margin-bottom: 0;
        }
        .field-label {
          font-size: 11.5px;
          font-weight: 600;
          color: #94a3b8;
          margin-bottom: 6px;
          letter-spacing: 0.02em;
        }
        .input-wrap {
          position: relative;
          display: flex;
          align-items: center;
        }
        .input-icon {
          position: absolute;
          left: 10px;
          color: #475569;
          display: flex;
          align-items: center;
          pointer-events: none;
          flex-shrink: 0;
        }
        .text-input {
          width: 100%;
          background: #131920;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 8px;
          color: #e2e8f0;
          font-size: 13.5px;
          font-family: inherit;
          padding: 9px 10px 9px 34px;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
          box-sizing: border-box;
        }
        .text-input::placeholder { color: #334155; }
        .text-input:focus {
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99,102,241,0.12);
        }
        .logo-dropzone {
          border: 1.5px dashed rgba(255,255,255,0.12);
          border-radius: 10px;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: border-color 0.2s;
          background: #131920;
          min-height: 80px;
        }
        .logo-dropzone:hover {
          border-color: #6366f1;
        }
        .logo-dropzone-inner {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 20px;
          color: #475569;
        }
        .dz-title {
          font-size: 13px;
          font-weight: 600;
          color: #64748b;
        }
        .dz-sub {
          font-size: 11px;
          color: #334155;
        }
        .logo-preview-wrap {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .logo-preview-img {
          max-height: 60px;
          max-width: 160px;
          object-fit: contain;
          border-radius: 6px;
        }
        .logo-preview-overlay {
          display: none;
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.6);
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 13px;
          color: #fff;
          font-weight: 600;
        }
        .logo-dropzone:hover .logo-preview-overlay {
          display: flex;
        }
        .color-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
        }
        .color-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        .color-label {
          font-size: 11px;
          font-weight: 600;
          color: #64748b;
          letter-spacing: 0.02em;
        }
        .color-swatch-wrap {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #131920;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 8px;
          padding: 7px 10px;
          cursor: pointer;
          transition: border-color 0.2s;
        }
        .color-swatch-wrap:hover {
          border-color: rgba(255,255,255,0.2);
        }
        .color-swatch {
          width: 22px;
          height: 22px;
          border-radius: 5px;
          border: 1px solid rgba(255,255,255,0.1);
          flex-shrink: 0;
        }
        .color-hex {
          font-size: 11.5px;
          color: #64748b;
          font-family: 'JetBrains Mono', monospace;
          letter-spacing: 0.02em;
        }
        .color-input {
          position: absolute;
          opacity: 0;
          width: 0;
          height: 0;
        }
        .color-hint {
          font-size: 11px;
          color: #334155;
          margin-top: 10px;
          line-height: 1.5;
        }
        .extract-badge {
          position: absolute;
          right: 10px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 11px;
          color: #818cf8;
          display: flex;
          align-items: center;
          gap: 5px;
          background: #131920;
          padding: 2px 6px;
          border-radius: 4px;
        }
        .extract-badge--center {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(13,17,23,0.8);
          transform: none;
          top: 0;
          right: 0;
          border-radius: 10px;
          font-size: 12px;
        }
        .download-section {
          padding: 16px 24px;
          border-top: 1px solid rgba(255,255,255,0.06);
          flex-shrink: 0;
        }
        .download-btn {
          width: 100%;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          color: #fff;
          border: none;
          border-radius: 10px;
          padding: 13px 20px;
          font-size: 14px;
          font-weight: 700;
          font-family: inherit;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: opacity 0.2s, transform 0.15s;
          letter-spacing: 0.01em;
        }
        .download-btn:hover:not(:disabled) {
          opacity: 0.9;
          transform: translateY(-1px);
        }
        .download-btn:active:not(:disabled) {
          transform: translateY(0);
        }
        .download-btn.downloading {
          opacity: 0.7;
          cursor: not-allowed;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .spinner {
          animation: spin 0.8s linear infinite;
          display: inline-flex;
        }
      `}</style>
    </div>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="form-section">
      <div className="section-label">{label}</div>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="form-field">
      <div className="field-label">{label}</div>
      {children}
    </div>
  );
}

function Input({
  placeholder,
  value,
  onChange,
  icon,
  type = "text",
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  icon?: React.ReactNode;
  type?: string;
}) {
  return (
    <div className="input-wrap">
      {icon && <span className="input-icon">{icon}</span>}
      <input
        type={type}
        className="text-input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ paddingLeft: icon ? "34px" : "12px" }}
      />
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="color-field">
      <div className="color-label">{label}</div>
      <div
        className="color-swatch-wrap"
        onClick={() => ref.current?.click()}
      >
        <div
          className="color-swatch"
          style={{ background: value }}
        />
        <span className="color-hex">{value.toUpperCase()}</span>
        <input
          ref={ref}
          type="color"
          className="color-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <span className="spinner">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
      </svg>
    </span>
  );
}

// ── Icons ──────────────────────────────────────────────────────────────────────
const iconProps = { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function PersonIcon() { return <svg {...iconProps}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>; }
function BriefcaseIcon() { return <svg {...iconProps}><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>; }
function BuildingIcon() { return <svg {...iconProps}><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg>; }
function MailIcon() { return <svg {...iconProps}><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>; }
function PhoneIcon() { return <svg {...iconProps}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.9 12.5 19.79 19.79 0 0 1 1.85 3.93 2 2 0 0 1 3.83 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l.91-1.09a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>; }
function GlobeIcon() { return <svg {...iconProps}><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>; }
function UploadIcon() { return <svg {...iconProps} width={18} height={18}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>; }
function DownloadIcon() { return <svg {...iconProps} width={16} height={16}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>; }
