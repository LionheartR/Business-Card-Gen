'use client'

import { useState, useRef } from 'react'
import { toPng } from 'html-to-image'
import CardEditor from '@/components/CardEditor'
import CardPreview from '@/components/CardPreview'
import StylePanel from '@/components/StylePanel'
import TemplatesPanel from '@/components/TemplatesPanel'
import { CardData, Template } from '@/lib/types'
import { DEFAULT_CARD_DATA } from '@/lib/constants'
import { extractDominantColors, rgbToHex } from '@/lib/utils'

export default function Home() {
  const [cardData, setCardData] = useState<CardData>(DEFAULT_CARD_DATA)
  const [isExtracting, setIsExtracting] = useState(false)
  const cardPreviewRef = useRef<HTMLDivElement>(null)

  const handleDataChange = (updates: Partial<CardData>) => {
    setCardData(prev => ({ ...prev, ...updates }))
  }

  const handleLogoUpload = async (logoUrl: string) => {
    setCardData(prev => ({ ...prev, logoUrl }))

    // Extract dominant colors
    try {
      setIsExtracting(true)
      const colors = await extractDominantColors(logoUrl)
      if (colors && colors.length >= 2) {
        const bgColor = rgbToHex(colors[0][0], colors[0][1], colors[0][2])
        const accentColor = rgbToHex(colors[1][0], colors[1][1], colors[1][2])
        setCardData(prev => ({
          ...prev,
          backgroundColor: bgColor,
          accentColor: accentColor,
        }))
      }
    } catch (error) {
      console.error('Error extracting colors:', error)
    } finally {
      setIsExtracting(false)
    }
  }

  const handleExtractWebsiteColors = async () => {
    if (!cardData.websiteUrl) {
      alert('Please enter a website URL first')
      return
    }

    try {
      setIsExtracting(true)
      const response = await fetch(`/api/extract-colors?url=${encodeURIComponent(cardData.websiteUrl)}`)
      const data = await response.json()

      if (data.colors && data.colors.length > 0) {
        setCardData(prev => ({
          ...prev,
          backgroundColor: data.colors[0],
          accentColor: data.colors[1] || data.colors[0],
        }))
      }
    } catch (error) {
      console.error('Error extracting website colors:', error)
      alert('Failed to extract colors from website')
    } finally {
      setIsExtracting(false)
    }
  }

  const handleLoadTemplate = (template: Template) => {
    setCardData(template.card_data)
  }

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadPNG = async () => {
    if (cardPreviewRef.current) {
      try {
        const dataUrl = await toPng(cardPreviewRef.current, {
          pixelRatio: 3,
        })
        const link = document.createElement('a')
        link.href = dataUrl
        link.download = 'business-card.png'
        link.click()
      } catch (error) {
        console.error('Error downloading image:', error)
        alert('Failed to download card as PNG')
      }
    }
  }

  return (
    <main className="min-h-screen bg-gray-900 flex">
      {/* Left Panel - Editor */}
      <div className="w-full md:w-96 bg-gray-800 text-white overflow-y-auto border-r border-gray-700">
        <div className="p-8">
          <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'DM Serif Display' }}>
            CardForge
          </h1>
          <p className="text-gray-400 mb-8">Premium business card generator</p>

          {/* Editor Section */}
          <CardEditor
            cardData={cardData}
            onDataChange={handleDataChange}
            onLogoUpload={handleLogoUpload}
          />

          {/* Style Panel */}
          <StylePanel
            cardData={cardData}
            onDataChange={handleDataChange}
            onExtractWebsiteColors={handleExtractWebsiteColors}
          />

          {/* Templates Panel */}
          <TemplatesPanel
            cardData={cardData}
            onLoadTemplate={handleLoadTemplate}
          />

          {/* Action Buttons */}
          <div className="mt-8 space-y-2 print:hidden">
            <button
              onClick={handlePrint}
              className="w-full py-3 px-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
            >
              🖨️ Print Card
            </button>
            <button
              onClick={handleDownloadPNG}
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
            >
              💾 Download PNG
            </button>
          </div>
        </div>
      </div>

      {/* Right Panel - Preview */}
      <div className="flex-1 bg-gradient-to-b from-gray-100 to-gray-200 flex items-center justify-center p-8 md:p-16 dot-grid-bg">
        <div
          className="w-full"
          style={{
            maxWidth: '560px',
            aspectRatio: '3.5 / 2',
          }}
        >
          <div ref={cardPreviewRef} id="cardPreviewContainer">
            <CardPreview cardData={cardData} />
          </div>
        </div>
      </div>

      {/* Status indicator */}
      {isExtracting && (
        <div className="fixed bottom-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg">
          Extracting colors...
        </div>
      )}
    </main>
  )
}
