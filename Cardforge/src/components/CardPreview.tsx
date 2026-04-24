'use client'

import { useRef } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { CardData } from '@/lib/types'
import { getFontFamily } from '@/lib/utils'

interface CardPreviewProps {
  cardData: CardData
}

export default function CardPreview({ cardData }: CardPreviewProps) {
  const fonts = getFontFamily(cardData.fontPairing)
  const previewRef = useRef<HTMLDivElement>(null)
  const qrRef = useRef<HTMLDivElement>(null)

  const cardStyle: React.CSSProperties = {
    backgroundColor: cardData.backgroundColor,
    color: cardData.textColor,
    fontFamily: fonts.body,
    aspectRatio: '3.5 / 2',
  }

  const displayStyle: React.CSSProperties = {
    fontFamily: fonts.display,
    fontSize: '28px',
    fontWeight: 700,
    marginBottom: '4px',
  }

  const jobTitleStyle: React.CSSProperties = {
    fontSize: '14px',
    color: cardData.accentColor,
    marginBottom: '8px',
    fontWeight: 500,
  }

  const contactStyle: React.CSSProperties = {
    fontSize: '12px',
    lineHeight: '1.4',
    marginTop: '8px',
  }

  return (
    <div
      ref={previewRef}
      className="relative w-full h-full bg-white rounded-lg shadow-xl p-8 overflow-hidden"
      style={cardStyle}
      id="cardPreview"
    >
      {/* Left side content */}
      <div className="flex flex-col h-full justify-between">
        <div className="flex-1">
          {cardData.logoUrl && (
            <img
              src={cardData.logoUrl}
              alt="Logo"
              className="w-12 h-12 object-contain mb-4"
            />
          )}
          <h2 style={displayStyle}>{cardData.fullName}</h2>
          <p style={jobTitleStyle}>{cardData.jobTitle}</p>
          <p className="text-sm font-medium">{cardData.companyName}</p>
        </div>

        {/* Contact info */}
        <div style={contactStyle}>
          {cardData.email && <p>{cardData.email}</p>}
          {cardData.phoneNumber && <p>{cardData.phoneNumber}</p>}
          {cardData.websiteUrl && <p>{cardData.websiteUrl}</p>}
        </div>
      </div>

      {/* QR Code - positioned at bottom right */}
      {cardData.websiteUrl && (
        <div
          ref={qrRef}
          className="absolute bottom-4 right-4"
          style={{
            backgroundColor: 'white',
            padding: '4px',
            borderRadius: '4px',
          }}
        >
          <QRCodeCanvas
            value={cardData.websiteUrl}
            size={80}
            level="L"
            includeMargin={false}
          />
        </div>
      )}
    </div>
  )
}
