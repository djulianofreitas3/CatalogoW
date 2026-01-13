import React, { useState, useEffect } from 'react'
import {X, Plus, Edit2, Trash2, GripVertical, Save, Smile} from 'lucide-react'
import { useCategorias } from '../hooks/useCategorias'
import CategoriaTour from './CategoriaTour'

interface GerenciarCategoriasProps {
  isOpen: boolean
  onClose: () => void
  revendaId: string
  layoutTipo: string
  startTour?: boolean
}

const emojisDisponiveis = [
  '🍕', '🍔', '🥗', '🥤', '🍰', '🍱', '🍜', '🌮', '🍗', '🍣', '🍝', '🥙', '🍲', '☕', '🍺', '🍷',
  '🥩', '🍤', '🥘', '🍛', '🍩', '🧁', '🥐', '🥨', '🧀', '🥓', '🥚', '🍳', '🥞', '🧇'
]

const GerenciarCategorias: React.FC<GerenciarCategoriasProps> = ({ isOpen, onClose, revendaId, layoutTipo, startTour = false }) => {
  const { categorias, createCategoria, updateCategoria, deleteCategoria } = useCategorias({ revendaId, layoutTipo })
  const [isCreating, setIsCreating] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({ nome: '', emoji: '🍕', ordem: 0 })
  const [showTour, setShowTour] = useState(false)

  // Iniciar tour automaticamente quando modal abrir com startTour=true
  useEffect(() => {
    if (isOpen && startTour) {
      const timer = setTimeout(() => {
        setShowTour(true)
        // Garantir que o botão Nova Categoria esteja visível
        setIsCreating(false)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [isOpen, startTour])

  // Verificar se é layout que precisa de emoji
  const precisaEmoji = layoutTipo === 'cotidiano' || layoutTipo === 'convencional'

  if (!isOpen) return null

  const handleCreate = async () => {
    if (!formData.nome.trim()) return

    try {
      const categoriaData: any = {
        nome: formData.nome,
        revenda_id: revendaId,
        layout_tipo: layoutTipo,
        ordem: categorias.length
      }

      // Só adiciona emoji se for layout que precisa
      if (precisaEmoji) {
        categoriaData.emoji = formData.emoji
      }

      await createCategoria(categoriaData)
      setFormData({ nome: '', emoji: '🍕', ordem: 0 })
      setIsCreating(false)
    } catch (error) {
      console.error(error)
    }
  }

  const handleUpdate = async (id: string) => {
    try {
      await updateCategoria(id, formData)
      setEditingId(null)
      setFormData({ nome: '', emoji: '🍕', ordem: 0 })
    } catch (error) {
      console.error(error)
    }
  }

  const handleDelete = async (id: string) => {
    if (window.confirm('Deseja realmente excluir esta categoria?')) {
      try {
        await deleteCategoria(id)
      } catch (error) {
        console.error(error)
      }
    }
  }

  const startEdit = (categoria: any) => {
    setEditingId(categoria._id)
    setFormData({ nome: categoria.nome, emoji: categoria.emoji, ordem: categoria.ordem })
  }

  return (
    <>
      {/* Tour de Categorias */}
      <CategoriaTour
        isActive={showTour}
        onComplete={() => {
          setShowTour(false)
          onClose()
        }}
        onSkip={() => setShowTour(false)}
      />

      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[60] p-4" data-tour-categoria>
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-600 to-amber-600 px-6 py-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-white flex items-center">
            <Smile className="w-7 h-7 mr-3" />
            Gerenciar Categorias
          </h2>
          <button
            id="tour-categoria-fechar"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-all"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-80px)]">
          {/* Botão Criar Nova */}
          {!isCreating && (
            <button
              id="tour-categoria-nova"
              onClick={() => setIsCreating(true)}
              className="w-full mb-6 py-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-orange-500 hover:bg-orange-50 transition-all flex items-center justify-center text-gray-600 hover:text-orange-600 font-semibold"
            >
              <Plus className="w-5 h-5 mr-2" />
              Nova Categoria
            </button>
          )}

          {/* Formulário de Criação */}
          {isCreating && (
            <div className="mb-6 p-5 bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl border-2 border-orange-200">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Nova Categoria</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nome da Categoria</label>
                  <input
                    id="tour-categoria-nome"
                    type="text"
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    placeholder="Ex: Pizzas, Hambúrgueres, Bebidas"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>

                {/* Seletor de Emoji - Apenas para layouts Cotidiano e Convencional */}
                {precisaEmoji && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">Emoji da Categoria</label>
                    <div className="grid grid-cols-10 gap-2 p-4 bg-white rounded-xl border-2 border-gray-200 max-h-32 overflow-y-auto">
                      {emojisDisponiveis.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setFormData({ ...formData, emoji })}
                          className={`text-3xl p-2 rounded-lg transition-all hover:scale-110 ${
                            formData.emoji === emoji
                              ? 'bg-orange-100 ring-2 ring-orange-500'
                              : 'hover:bg-gray-100'
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 p-3 bg-white rounded-lg border-2 border-orange-200 flex items-center justify-center">
                      <span className="text-sm text-gray-600 mr-3">Emoji Selecionado:</span>
                      <span className="text-4xl">{formData.emoji}</span>
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    id="tour-categoria-salvar"
                    onClick={handleCreate}
                    className="flex-1 py-3 bg-gradient-to-r from-orange-600 to-amber-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                  >
                    <Save className="w-5 h-5 inline mr-2" />
                    Salvar
                  </button>
                  <button
                    onClick={() => {
                      setIsCreating(false)
                      setFormData({ nome: '', emoji: '🍕', ordem: 0 })
                    }}
                    className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-300 transition-all"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Lista de Categorias */}
          <div className="space-y-3">
            {categorias.map((categoria) => {
              const isEditing = editingId === categoria._id

              return (
                <div
                  key={categoria._id}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    isEditing ? 'bg-orange-50 border-orange-300' : 'bg-gray-50 border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {isEditing ? (
                    <div className="space-y-4">
                      <input
                        type="text"
                        value={formData.nome}
                        onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />

                      {/* Seletor de Emoji na edição - Apenas para layouts Cotidiano e Convencional */}
                      {precisaEmoji && (
                        <div className="grid grid-cols-10 gap-2 p-4 bg-white rounded-xl border-2 border-gray-200 max-h-32 overflow-y-auto">
                          {emojisDisponiveis.map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => setFormData({ ...formData, emoji })}
                              className={`text-2xl p-2 rounded-lg transition-all hover:scale-110 ${
                                formData.emoji === emoji
                                  ? 'bg-orange-100 ring-2 ring-orange-500'
                                  : 'hover:bg-gray-100'
                              }`}
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdate(categoria._id)}
                          className="flex-1 py-2 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 transition-all"
                        >
                          Salvar
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(null)
                            setFormData({ nome: '', emoji: '🍕', ordem: 0 })
                          }}
                          className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-400 transition-all"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <GripVertical className="w-5 h-5 text-gray-400 cursor-move" />
                        {precisaEmoji && <div className="text-4xl">{categoria.emoji}</div>}
                        <div>
                          <h4 className="font-bold text-gray-900">{categoria.nome}</h4>
                          <p className="text-sm text-gray-500">Ordem: {categoria.ordem}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(categoria)}
                          className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 transition-all flex items-center justify-center"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(categoria._id)}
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

          {categorias.length === 0 && !isCreating && (
            <div className="text-center py-12">
              <Smile className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">Nenhuma categoria criada ainda</p>
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  )
}

export default GerenciarCategorias
