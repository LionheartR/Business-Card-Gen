'use client'

import { useState } from 'react'
import { CardData } from '@/lib/types'
import { FONT_PAIRINGS, COLOR_PALETTES } from '@/lib/constants'

interface StylePanelProps {
  cardData: CardData
  onDataChange: (data: Partial<CardData>) => void
  onExtractWebsiteColors?: () => void
}

export default function StylePanel({ cardData, onDataChange, onExtractWebsiteColors }: StylePanelProps) {
  const [colorMode, setColorMode] = useState<'bg' | 'text' | 'accent'>('bg')

  const handleInputChange = (field: keyof CardData, value: any) => {
    onDataChange({ [field]: value })
  }

  return (
    <div className="space-y-6 border-t pt-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Style</h3>

        {/* Font Pairing */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">Font Pairing</label>
          <div className="grid grid-cols-1 gap-2">
            {Object.entries(FONT_PAIRINGS).map(([key, fonts]) => (
              <button
                key={key}
                onClick={() => handleInputChange('fontPairing', key)}
                className={`p-3 rounded-lg border-2 text-left transition-all ${
                  cardData.fontPairing === key
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                style={{ fontFamily: fonts.display }}
              >
                <div className="font-semibold">{fonts.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Orientation */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">Orientation</label>
          <div className="flex gap-2">
            <button
              onClick={() => handleInputChange('orientation', 'horizontal')}
              className={`flex-1 py-2 px-4 rounded-lg border-2 transition-all ${
                cardData.orientation === 'horizontal'
                  ? 'border-blue-500 bg-blue-50 text-blue-900'
                  : 'border-gray-200 text-gray-700'
              }`}
            >
              Horizontal
            </button>
            <button
              onClick={() => handleInputChange('orientation', 'vertical')}
              className={`flex-1 py-2 px-4 rounded-lg border-2 transition-all ${
                cardData.orientation === 'vertical'
                  ? 'border-blue-500 bg-blue-50 text-blue-900'
                  : 'border-gray-200 text-gray-700'
              }`}
            >
              Vertical
            </button>
          </div>
        </div>

        {/* Colors */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">Colors</label>
          
          <div className="space-y-3 mb-4">
            <div>
              <label className="text-xs font-medium text-gray-600 block mb-2">Background Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={cardData.backgroundColor}
                  onChange={(e) => handleInputChange('backgroundColor', e.target.value)}
                  className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={cardData.backgroundColor}
                  onChange={(e) => handleInputChange('backgroundColor', e.target.value)}
                  className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 block mb-2">Text Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={cardData.textColor}
                  onChange={(e) => handleInputChange('textColor', e.target.value)}
                  className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={cardData.textColor}
                  onChange={(e) => handleInputChange('textColor', e.target.value)}
                  className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-600 block mb-2">Accent Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={cardData.accentColor}
                  onChange={(e) => handleInputChange('accentColor', e.target.value)}
                  className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={cardData.accentColor}
                  onChange={(e) => handleInputChange('accentColor', e.target.value)}
                  className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                />
              </div>
            </div>
          </div>

          {/* Color Palette */}
          <div className="mt-4">
            <p className="text-xs font-medium text-gray-600 mb-2">Quick Colors</p>
            {Object.entries(COLOR_PALETTES).map(([mood, colors]) => (
              <div key={mood} className="mb-3">
                <p className="text-xs text-gray-500 capitalize mb-1">{mood}</p>
                <div className="grid grid-cols-4 gap-2">
                  {colors.map((color) => (
                    <button
                      key={color.hex}
                      onClick={() => {
                        if (colorMode === 'bg') handleInputChange('backgroundColor', color.hex)
                        else if (colorMode === 'text') handleInputChange('textColor', color.hex)
                        else handleInputChange('accentColor', color.hex)
                      }}
                      className="w-full aspect-square rounded border-2 border-gray-200 hover:border-gray-400 transition-all"
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Color mode selector */}
          <div className="flex gap-2 mt-3">
            <button
              onClick={() => setColorMode('bg')}
              className={`text-xs py-1 px-2 rounded ${colorMode === 'bg' ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}
            >
              BG
            </button>
            <button
              onClick={() => setColorMode('text')}
              className={`text-xs py-1 px-2 rounded ${colorMode === 'text' ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}
            >
              Text
            </button>
            <button
              onClick={() => setColorMode('accent')}
              className={`text-xs py-1 px-2 rounded ${colorMode === 'accent' ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}
            >
              Accent
            </button>
          </div>
        </div>

        {/* Extract from website */}
        {onExtractWebsiteColors && (
          <button
            onClick={onExtractWebsiteColors}
            className="w-full py-2 px-4 bg-gray-200 hover:bg-gray-300 text-gray-900 rounded-lg font-medium transition-colors"
          >
            Extract Colors from Website
          </button>
        )}
      </div>
    </div>
  )
}
