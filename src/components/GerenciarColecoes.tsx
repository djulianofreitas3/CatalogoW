
import React, { useState, useEffect } from 'react'
import {X, Plus, Edit2, Trash2, GripVertical, Save, Tag, Image as ImageIcon, Upload, HelpCircle} from 'lucide-react'
import { useColecoes } from '../hooks/useColecoes'
import { lumi } from '../lib/lumi'
import ColecaoTour from './ColecaoTour'
import toast from 'react-hot-toast'

interface GerenciarColecoesProps {
  isOpen: boolean
  onClose: () => void
  revendaId: string
  startTour?: boolean
}

const iconOptions = [
  { name: 'Promoções', url: 'https://static.lumi.new/ac/ace4b428818202ea431d18ca41c445d9.png' },
  { name: 'Novidades', url: 'https://static.lumi.new/6f/6f8a1607a4fbb6612d3060b2eb0b00cf.png' },
  { name: 'Descontos', url: 'https://static.lumi.new/2a/2aace0e2f2f12bccb74f7796d035c9c2.png' }
]

const GerenciarColecoes: React.FC<GerenciarColecoesProps> = ({ isOpen, onClose, revendaId, startTour = false }) => {
  const { colecoes, createColecao, updateColecao, deleteColecao } = useColecoes({ revendaId })
  const [isCreating, setIsCreating] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({ nome: '', icone: '', ordem: 0, ativo: true })
  const [uploading, setUploading] = useState(false)
  
  // Tour guiado
  const [showTour, setShowTour] = useState(false)
  const tourShownKey = `colecao_tour_shown_${revendaId}`

  // Auto-iniciar tour se nunca foi mostrado OU se startTour=true (botão Tutorial)
  useEffect(() => {
    if (!isOpen) return
    
    // Se startTour=true, força o tour a iniciar
    if (startTour) {
      setTimeout(() => setShowTour(true), 800)
      return
    }
    
    // Senão, verifica localStorage (primeira vez)
    const tourShown = localStorage.getItem(tourShownKey)
    if (!tourShown && revendaId) {
      setTimeout(() => setShowTour(true), 800)
    }
  }, [tourShownKey, revendaId, isOpen, startTour])

  const handleTourComplete = () => {
    setShowTour(false)
    localStorage.setItem(tourShownKey, 'true')
    toast.success('Tour concluído! 🎉')
  }

  const handleTourSkip = () => {
    setShowTour(false)
    localStorage.setItem(tourShownKey, 'true')
  }

  const handleRestartTour = () => {
    setShowTour(true)
  }

  if (!isOpen) return null

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    try {
      const result = await lumi.tools.file.upload(Array.from(files))
      if (result[0]?.fileUrl) {
        setFormData(prev => ({ ...prev, icone: result[0].fileUrl }))
      }
    } catch (error) {
      console.error('Erro ao fazer upload:', error)
      alert('Erro ao fazer upload da imagem')
    } finally {
      setUploading(false)
    }
  }

  const handleCreate = async () => {
    if (!formData.nome.trim() || !formData.icone.trim()) return
    
    try {
      await createColecao({
        nome: formData.nome,
        icone: formData.icone,
        revenda_id: revendaId,
        ordem: colecoes.length,
        ativo: true,
        creator: revendaId
      })
      setFormData({ nome: '', icone: '', ordem: 0, ativo: true })
      setIsCreating(false)
    } catch (error) {
      console.error(error)
    }
  }

  const handleUpdate = async (id: string) => {
    try {
      await updateColecao(id, formData)
      setEditingId(null)
      setFormData({ nome: '', icone: '', ordem: 0, ativo: true })
    } catch (error) {
      console.error(error)
    }
  }

  const handleDelete = async (id: string) => {
    if (window.confirm('Deseja realmente excluir esta coleção?')) {
      try {
        await deleteColecao(id)
      } catch (error) {
        console.error(error)
      }
    }
  }

  const startEdit = (colecao: any) => {
    setEditingId(colecao._id)
    setFormData({ nome: colecao.nome, icone: colecao.icone, ordem: colecao.ordem, ativo: colecao.ativo })
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white flex items-center">
            <Tag className="w-7 h-7 mr-3" />
            Gerenciar Coleções
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRestartTour}
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-all"
              title="Iniciar tour guiado"
            >
              <HelpCircle className="w-5 h-5 text-white" />
            </button>
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-all"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {/* Botão Criar Nova */}
          {!isCreating && (
            <button
              id="tour-colecao-criar-nova"
              onClick={() => setIsCreating(true)}
              className="w-full mb-6 py-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all flex items-center justify-center text-gray-600 hover:text-purple-600 font-semibold"
            >
              <Plus className="w-5 h-5 mr-2" />
              Nova Coleção
            </button>
          )}

          {/* Formulário de Criação */}
          {isCreating && (
            <div className="mb-6 p-5 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl border-2 border-purple-200">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Nova Coleção</h3>
              
              <div className="space-y-4">
                <div id="tour-colecao-nome">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nome da Coleção</label>
                  <input
                    type="text"
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    placeholder="Ex: Promoções, Lançamentos, Bestsellers"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ícone da Coleção</label>
                  
                  {/* Preview da Imagem */}
                  {formData.icone && (
                    <div className="mb-3 p-3 bg-white border-2 border-purple-200 rounded-xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img src={formData.icone} alt="Preview" className="w-16 h-16 object-contain rounded-lg" />
                        <span className="text-sm text-gray-600 font-medium">Imagem selecionada</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, icone: '' }))}
                        className="px-3 py-1 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-all text-sm font-semibold"
                      >
                        Remover
                      </button>
                    </div>
                  )}

                  <input
                    id="tour-colecao-icone-url"
                    type="url"
                    value={formData.icone}
                    onChange={(e) => setFormData({ ...formData, icone: e.target.value })}
                    placeholder="https://exemplo.com/icone.webp"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent mb-3"
                  />
                  <div id="tour-colecao-upload" className="flex items-center gap-3 mb-3">
                    <label className="flex-1 cursor-pointer">
                      <div className="py-2 px-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:shadow-lg transition-all flex items-center justify-center font-semibold">
                        <Upload className="w-4 h-4 mr-2" />
                        {uploading ? 'Enviando...' : 'Fazer Upload'}
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-sm text-gray-600">Ou escolha uma sugestão:</span>
                  </div>
                  <div id="tour-colecao-sugestoes" className="grid grid-cols-3 gap-3">
                    {iconOptions.map((icon) => (
                      <button
                        key={icon.url}
                        type="button"
                        onClick={() => setFormData({ ...formData, icone: icon.url })}
                        className={`p-3 rounded-xl border-2 transition-all hover:scale-105 ${
                          formData.icone === icon.url
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-gray-300 hover:border-purple-300'
                        }`}
                      >
                        <img src={icon.url} alt={icon.name} className="w-16 h-16 object-contain mx-auto mb-2" />
                        <span className="text-xs text-gray-700 text-center block">{icon.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    id="tour-colecao-salvar"
                    onClick={handleCreate}
                    className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                  >
                    <Save className="w-5 h-5 inline mr-2" />
                    Salvar
                  </button>
                  <button
                    onClick={() => {
                      setIsCreating(false)
                      setFormData({ nome: '', icone: '', ordem: 0, ativo: true })
                    }}
                    className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Lista de Coleções */}
          <div id="tour-colecao-lista" className="space-y-3">
            {colecoes.map((colecao, index) => {
              const isEditing = editingId === colecao._id

              return (
                <div
                  key={colecao._id}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    isEditing ? 'bg-purple-50 border-purple-300' : 'bg-gray-50 border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {isEditing ? (
                    <div className="space-y-4">
                      <input
                        type="text"
                        value={formData.nome}
                        onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                      
                      {/* Preview da Imagem no Edit */}
                      {formData.icone && (
                        <div className="p-2 bg-white border-2 border-purple-200 rounded-lg flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <img src={formData.icone} alt="Preview" className="w-12 h-12 object-contain rounded" />
                            <span className="text-xs text-gray-600">Imagem selecionada</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, icone: '' }))}
                            className="px-2 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200 transition-all text-xs font-semibold"
                          >
                            Remover
                          </button>
                        </div>
                      )}

                      <input
                        type="url"
                        value={formData.icone}
                        onChange={(e) => setFormData({ ...formData, icone: e.target.value })}
                        placeholder="https://exemplo.com/icone.webp"
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent mb-2"
                      />
                      <label className="mb-2 cursor-pointer block">
                        <div className="py-2 px-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:shadow-lg transition-all flex items-center justify-center font-semibold text-sm">
                          <Upload className="w-4 h-4 mr-2" />
                          {uploading ? 'Enviando...' : 'Fazer Upload'}
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={uploading}
                          className="hidden"
                        />
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {iconOptions.map((icon) => (
                          <button
                            key={icon.url}
                            type="button"
                            onClick={() => setFormData({ ...formData, icone: icon.url })}
                            className={`p-2 rounded-lg border-2 transition-all ${
                              formData.icone === icon.url
                                ? 'border-purple-500 bg-purple-50'
                                : 'border-gray-300 hover:border-purple-300'
                            }`}
                          >
                            <img src={icon.url} alt={icon.name} className="w-12 h-12 object-contain mx-auto" />
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdate(colecao._id)}
                          className="flex-1 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-all"
                        >
                          Salvar
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(null)
                            setFormData({ nome: '', icone: '', ordem: 0, ativo: true })
                          }}
                          className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-400 transition-all"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div id={index === 0 ? 'tour-colecao-acoes' : undefined} className="flex items-center space-x-4">
                        <GripVertical className="w-5 h-5 text-gray-400 cursor-move" />
                        <div className="w-12 h-12 rounded-xl bg-white border-2 border-gray-200 flex items-center justify-center overflow-hidden">
                          {colecao.icone ? (
                            <img src={colecao.icone} alt={colecao.nome} className="w-full h-full object-contain p-1" />
                          ) : (
                            <ImageIcon className="w-6 h-6 text-gray-400" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900">{colecao.nome}</h4>
                          <p className="text-sm text-gray-500">Ordem: {colecao.ordem}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(colecao)}
                          className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 transition-all flex items-center justify-center"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(colecao._id)}
                          className="w-10 h-10 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-all flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {colecoes.length === 0 && !isCreating && (
            <div className="text-center py-12">
              <ImageIcon className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">Nenhuma coleção criada ainda</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Tour Integrado */}
      {showTour && (
        <ColecaoTour
          isActive={showTour}
          onComplete={handleTourComplete}
          onSkip={handleTourSkip}
        />
      )}
    </div>
  )
}

export default GerenciarColecoes
