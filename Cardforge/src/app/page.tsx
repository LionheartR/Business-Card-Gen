"use client";

import { useRef, useState } from "react";
import CardEditor from "@/components/CardEditor";
import CardPreview from "@/components/CardPreview";
import { CardData } from "@/types";

const DEFAULT_CARD: CardData = {
  fullName: "",
  jobTitle: "",
  companyName: "",
  email: "",
  phone: "",
  website: "",
  logoUrl: null,
  backgroundColor: "#0f172a",
  textColor: "#f8fafc",
  accentColor: "#6366f1",
};

export default function Home() {
  const [cardData, setCardData] = useState<CardData>(DEFAULT_CARD);
  const [isDownloading, setIsDownloading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setIsDownloading(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(cardRef.current, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: null,
        logging: false,
      });
      const link = document.createElement("a");
      link.download = `${cardData.fullName || "business-card"}-cardforge.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (err) {
      console.error("Download failed:", err);
      alert("Download failed. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          font-family: 'DM Sans', 'Sora', sans-serif;
          background: #060a0f;
          color: #e2e8f0;
          min-height: 100vh;
        }

        .app-container {
          display: grid;
          grid-template-columns: 360px 1fr;
          height: 100vh;
          overflow: hidden;
        }

        .preview-panel {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px;
          position: relative;
          overflow: hidden;
          background: radial-gradient(ellipse 80% 60% at 50% 50%, #0e1521 0%, #060a0f 100%);
        }

        /* Dot grid background */
        .preview-panel::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image: radial-gradient(circle, rgba(99,102,241,0.18) 1px, transparent 1px);
          background-size: 32px 32px;
          pointer-events: none;
        }

        .preview-label {
          position: absolute;
          top: 28px;
          left: 0;
          right: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #334155;
        }

        .preview-label-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #22c55e;
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }

        .card-wrap {
          position: relative;
          transition: transform 0.3s ease;
        }

        .card-wrap:hover {
          transform: translateY(-4px);
        }

        .card-shadow {
          position: absolute;
          inset: 20px;
          background: rgba(99,102,241,0.15);
          filter: blur(40px);
          border-radius: 20px;
          z-index: 0;
          transition: background 0.4s ease;
        }

        .card-inner {
          position: relative;
          z-index: 1;
        }

        .preview-hint {
          position: absolute;
          bottom: 28px;
          font-size: 12px;
          color: #1e293b;
          letter-spacing: 0.02em;
        }

        @media (max-width: 900px) {
          .app-container {
            grid-template-columns: 1fr;
            grid-template-rows: auto 1fr;
            height: auto;
            overflow: auto;
          }
          .preview-panel {
            min-height: 300px;
            padding: 32px 16px;
            order: -1;
          }
          .card-wrap {
            transform: scale(0.65);
          }
          .card-wrap:hover {
            transform: scale(0.65) translateY(-4px);
          }
        }
      `}</style>

      <div className="app-container">
        {/* Left: Editor */}
        <CardEditor
          data={cardData}
          onChange={setCardData}
          onDownload={handleDownload}
          isDownloading={isDownloading}
        />

        {/* Right: Preview */}
        <div className="preview-panel">
          <div className="preview-label">
            <span className="preview-label-dot" />
            Live Preview
          </div>

          <div className="card-wrap">
            <div
              className="card-shadow"
              style={{ background: `${cardData.accentColor}28` }}
            />
            <div className="card-inner">
              <CardPreview ref={cardRef} data={cardData} />
            </div>
          </div>

          <div className="preview-hint">
            Hover to lift · Download to save as PNG
          </div>
        </div>
      </div>
    </>
  );
}
