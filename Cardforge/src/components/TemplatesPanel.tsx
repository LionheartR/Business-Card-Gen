'use client'

import { useEffect, useState } from 'react'
import { Template, CardData } from '@/lib/types'
import { supabase } from '@/lib/supabase'

interface TemplatesPanelProps {
  cardData: CardData
  onLoadTemplate: (template: Template) => void
}

export default function TemplatesPanel({ cardData, onLoadTemplate }: TemplatesPanelProps) {
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(false)
  const [newTemplateName, setNewTemplateName] = useState('')
  const [showSaveForm, setShowSaveForm] = useState(false)

  useEffect(() => {
    fetchTemplates()
  }, [])

  const fetchTemplates = async () => {
    setLoading(true)
    try {
      if (!supabase) return
      
      const { data, error } = await supabase
        .from('templates')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setTemplates(data || [])
    } catch (error) {
      console.error('Error fetching templates:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTemplateName.trim()) return

    try {
      if (!supabase) return
      
      const { error } = await supabase
        .from('templates')
        .insert([
          {
            name: newTemplateName,
            card_data: cardData,
          },
        ])

      if (error) throw error
      
      setNewTemplateName('')
      setShowSaveForm(false)
      await fetchTemplates()
    } catch (error) {
      console.error('Error saving template:', error)
    }
  }

  const handleDeleteTemplate = async (id: string) => {
    try {
      if (!supabase) return
      
      const { error } = await supabase
        .from('templates')
        .delete()
        .eq('id', id)

      if (error) throw error
      await fetchTemplates()
    } catch (error) {
      console.error('Error deleting template:', error)
    }
  }

  return (
    <div className="mt-8 border-t pt-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Saved Templates</h3>

      {showSaveForm && (
        <form onSubmit={handleSaveTemplate} className="mb-4 p-4 bg-gray-50 rounded-lg">
          <input
            type="text"
            value={newTemplateName}
            onChange={(e) => setNewTemplateName(e.target.value)}
            placeholder="Template name..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 mb-2"
            autoFocus
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setShowSaveForm(false)}
              className="flex-1 py-2 px-4 bg-gray-300 hover:bg-gray-400 text-gray-900 rounded-lg font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {!showSaveForm && (
        <button
          onClick={() => setShowSaveForm(true)}
          className="w-full py-2 px-4 mb-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
        >
          Save Current Template
        </button>
      )}

      {loading ? (
        <p className="text-gray-500">Loading templates...</p>
      ) : templates.length > 0 ? (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {templates.map((template) => (
            <div key={template.id} className="p-3 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start gap-2">
                <button
                  onClick={() => onLoadTemplate(template)}
                  className="flex-1 text-left"
                >
                  <p className="font-medium text-gray-900">{template.name}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(template.created_at).toLocaleDateString()}
                  </p>
                </button>
                <button
                  onClick={() => handleDeleteTemplate(template.id)}
                  className="text-red-600 hover:text-red-700 text-sm font-medium"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-sm">No templates saved yet</p>
      )}
    </div>
  )
}
