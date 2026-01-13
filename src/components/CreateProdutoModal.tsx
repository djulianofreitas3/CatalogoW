import React, { useState, useEffect } from 'react'
import { useProdutos } from '../hooks/useProdutos'
import { useColecoes } from '../hooks/useColecoes'
import { useCategorias } from '../hooks/useCategorias'
import { useRevendas } from '../hooks/useRevendas'
import { lumi } from '../lib/lumi'
import {X, Package, DollarSign, Tag, FileText, Image, Hash, Star, Layers, Upload, Plus, Percent, Palette} from 'lucide-react'
import toast from 'react-hot-toast'
import GerenciarCategorias from './GerenciarCategorias'
import RichTextEditor from './RichTextEditor'
import ProductTour from './ProductTour'

interface CreateProdutoModalProps {
  revendaId: string
  onClose: () => void
  onSuccess: () => void
  revenda?: any
  startTour?: boolean
}

interface GerenciarCategoriasModalType {
  isOpen: boolean
  onClose: () => void
  revendaId: string
}

const CreateProdutoModal: React.FC<CreateProdutoModalProps> = ({ revendaId, revenda, onClose, onSuccess, startTour = false }) => {
  const { createProduto } = useProdutos(revendaId)
  const { updateRevenda } = useRevendas()
  const [loading, setLoading] = useState(false)
  const { colecoes } = useColecoes({ revendaId })
  const { categorias, fetchCategorias } = useCategorias({
    revendaId,
    layoutTipo: revenda?.configuracoes?.catalogo?.layout_tipo || 'padrao'
  })
  const [showCategoriaModal, setShowCategoriaModal] = useState(false)
  const [showTour, setShowTour] = useState(false)
  const [startCategoriaTour, setStartCategoriaTour] = useState(false)
  const [tourPausado, setTourPausado] = useState(false)

  // Iniciar tour automaticamente se solicitado
  useEffect(() => {
    if (startTour) {
      const timer = setTimeout(() => setShowTour(true), 300)
      return () => clearTimeout(timer)
    }
  }, [startTour])

  // Obter o tipo de layout
  const layoutTipo = revenda?.configuracoes?.catalogo?.layout_tipo || 'padrao'
  const isLayoutCotidiano = layoutTipo === 'cotidiano'

  // Função para formatar preço
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price)
  }

  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    preco: '',
    preco_promocional: '',
    categoria: '',
    imagens: [''],
    estoque: '',
    disponivel: true,
    tags: [''],
    destaque: false,
    colecoes: [] as string[],
    adicionar_promocao: false,
    variacoes: [] as Array<{ nome: string; valores: Array<{ valor: string; preco?: string; estoque?: string }> }>
  })

  // Função para transformar variações no formato e-commerce (Cor + Tamanho)
  const transformarVariacoes = () => {
    if (formData.variacoes.length === 0) return undefined

    // Encontrar variações de Cor e Tamanho
    const variacaoCor = formData.variacoes.find(v =>
      v.nome.toLowerCase().includes('cor') ||
      v.nome.toLowerCase().includes('color')
    )
    const variacaoTamanho = formData.variacoes.find(v =>
      v.nome.toLowerCase().includes('tamanho') ||
      v.nome.toLowerCase().includes('tam') ||
      v.nome.toLowerCase().includes('size')
    )

    // Se não houver Cor e Tamanho, retornar formato array antigo
    if (!variacaoCor || !variacaoTamanho) {
      return formData.variacoes.map(v => ({
        nome: v.nome,
        valores: v.valores.map(val => ({
          valor: val.valor,
          preco: val.preco ? parseFloat(val.preco) : undefined,
          estoque: val.estoque ? parseInt(val.estoque) : undefined
        }))
      }))
    }

    // Formato e-commerce: Cor + Tamanho interligados
    const cores = variacaoCor.valores.map(v => v.valor).filter(v => v.trim())
    const tamanhos = variacaoTamanho.valores.map(v => v.valor).filter(v => v.trim())

    if (cores.length === 0 || tamanhos.length === 0) return undefined

    const TamanhoPorCor: Record<string, string[]> = {}
    const combinacoes: Array<{ cor: string; tamanho: string; preco?: number; estoque?: number }> = []

    // Para cada cor, associar todos os tamanhos
    cores.forEach(cor => {
      TamanhoPorCor[cor] = tamanhos

      // Criar combinações
      tamanhos.forEach(tamanho => {
        combinacoes.push({
          cor,
          tamanho,
          preco: parseFloat(formData.preco),
          estoque: formData.estoque ? parseInt(formData.estoque) : 0
        })
      })
    })

    return {
      Cor: cores,
      TamanhoPorCor,
      combinacoes
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      console.log('🔧 Criando produto com dados:', formData)
      console.log('🎯 Adicionar às promoções?', formData.adicionar_promocao)
      console.log('🎨 Layout é cotidiano?', isLayoutCotidiano)
      console.log('📦 Revenda:', revenda)

      // Transformar variações para formato e-commerce
      const variacoesTransformadas = transformarVariacoes()
      console.log('🔄 Variações transformadas:', variacoesTransformadas)

      // Criar o produto
      const novoProduto = await createProduto({
        nome: formData.nome,
        descricao: formData.descricao,
        preco: parseFloat(formData.preco),
        preco_promocional: formData.preco_promocional ? parseFloat(formData.preco_promocional) : undefined,
        categoria: formData.categoria,
        imagens: formData.imagens.filter(img => img.trim() !== ''),
        estoque: formData.estoque ? parseInt(formData.estoque) : undefined,
        disponivel: formData.disponivel,
        revenda_id: revendaId,
        tags: formData.tags.filter(tag => tag.trim() !== ''),
        destaque: formData.destaque,
        colecoes: formData.colecoes,
        variacoes: variacoesTransformadas
      })

      console.log('✅ Produto criado:', novoProduto)

      // Se marcou para adicionar às promoções e o layout é cotidiano
      if (formData.adicionar_promocao && isLayoutCotidiano && novoProduto && revenda) {
        console.log('🎁 Adicionando produto às promoções...')

        const promocoesAtuais = revenda.configuracoes?.catalogo?.promocoes_cotidiano || {}
        const produtosIds = promocoesAtuais.produtos_ids || []

        console.log('📋 IDs atuais nas promoções:', produtosIds)
        console.log('🆕 Novo ID a adicionar:', novoProduto._id)

        const novosIds = [...produtosIds, novoProduto._id]
        console.log('📋 Nova lista de IDs:', novosIds)

        // Adicionar o ID do novo produto à lista de promoções
        const resultado = await updateRevenda(revendaId, {
          configuracoes: {
            ...revenda.configuracoes,
            catalogo: {
              ...revenda.configuracoes?.catalogo,
              promocoes_cotidiano: {
                titulo: promocoesAtuais.titulo || 'Promoções do Dia',
                produtos_ids: novosIds
              }
            }
          }
        })

        console.log('✅ Revenda atualizada:', resultado)
        toast.success('Produto adicionado às promoções!')
      }

      onSuccess()
    } catch (error) {
      console.error('❌ Erro ao criar produto:', error)
      toast.error('Erro ao criar produto')
    } finally {
      setLoading(false)
    }
  }

  const addImageField = () => {
    setFormData(prev => ({
      ...prev,
      imagens: [...prev.imagens, '']
    }))
  }

  const updateImageField = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      imagens: prev.imagens.map((img, i) => (i === index ? value : img))
    }))
  }

  const removeImageField = (index: number) => {
    setFormData(prev => ({
      ...prev,
      imagens: prev.imagens.filter((_, i) => i !== index)
    }))
  }

  const handleImageUpload = async (index: number, file: File) => {
    // Validar tipo de arquivo
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor, selecione apenas arquivos de imagem')
      return
    }

    // Validar tamanho (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('A imagem deve ter no máximo 5MB')
      return
    }

    const loadingToast = toast.loading('Enviando imagem...')
    try {
      console.log('📤 Iniciando upload da imagem:', file.name, 'Tamanho:', (file.size / 1024).toFixed(2) + 'KB')
      console.log('🔐 Token de autenticação:', lumi.auth.accessToken ? 'Presente' : 'Ausente')
      console.log('👤 Usuário atual:', lumi.auth.user)

      const result = await lumi.tools.file.upload([file])
      console.log('📥 Resultado do upload:', result)

      if (result[0].uploadError) {
        console.error('❌ Erro no upload:', result[0].uploadError)
        toast.error('Erro ao enviar: ' + result[0].uploadError)
        return
      }

      if (result[0].fileUrl) {
        console.log('✅ Upload bem-sucedido! URL:', result[0].fileUrl)
        updateImageField(index, result[0].fileUrl)
        toast.success('Imagem enviada com sucesso!')
      } else {
        toast.error('URL da imagem não foi retornada')
      }
    } catch (error: any) {
      console.error('❌ Erro completo ao fazer upload:', error)
      console.error('❌ Stack trace:', error?.stack)
      const errorMessage = error?.message || 'Erro desconhecido ao enviar imagem'
      toast.error(errorMessage)
    } finally {
      toast.dismiss(loadingToast)
    }
  }

  const addTagField = () => {
    setFormData(prev => ({
      ...prev,
      tags: [...prev.tags, '']
    }))
  }

  const updateTagField = (index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.map((tag, i) => (i === index ? value : tag))
    }))
  }

  const removeTagField = (index: number) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index)
    }))
  }

  return (
    <>
      {/* Tour interativo */}
      <ProductTour
        isActive={showTour && !tourPausado}
        onComplete={() => setShowTour(false)}
        onSkip={() => setShowTour(false)}
        onOpenCategoriaModal={() => {
          setTourPausado(true)
          setStartCategoriaTour(true)
          setShowCategoriaModal(true)
        }}
      />

      {/* Modal de Gerenciar Categorias */}
      <GerenciarCategorias
        isOpen={showCategoriaModal}
        onClose={() => {
          setShowCategoriaModal(false)
          setStartCategoriaTour(false)
          fetchCategorias()
          // Retomar tour de produto após fechar modal de categorias
          if (tourPausado) {
            setTimeout(() => {
              setTourPausado(false)
            }, 300)
          }
        }}
        revendaId={revendaId}
        layoutTipo={layoutTipo}
        startTour={startCategoriaTour}
      />

      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div className="flex items-center">
              <Package className="w-6 h-6 text-indigo-600 mr-3" />
              <h2 className="text-xl font-bold text-gray-900">Novo Produto</h2>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Nome */}
              <div id="tour-produto-nome" className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Nome do Produto *</label>
                <div className="relative">
                  <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={formData.nome}
                    onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Ex: Smartphone Galaxy Pro"
                    required
                  />
                </div>
              </div>

              {/* Preço */}
              <div id="tour-produto-preco">
                <label className="block text-sm font-medium text-gray-700 mb-2">Preço (R$) *</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.preco}
                    onChange={(e) => setFormData(prev => ({ ...prev, preco: e.target.value }))}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="0,00"
                    required
                  />
                </div>
              </div>

              {/* Preço Promocional */}
              <div id="tour-produto-preco-promocional">
                <label className="block text-sm font-medium text-gray-700 mb-2">Preço Promocional (R$)</label>
                <div className="relative">
                  <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-orange-400" />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.preco_promocional}
                    onChange={(e) => {
                      const valor = e.target.value
                      const precoNormal = parseFloat(formData.preco)
                      const precoPromo = parseFloat(valor)

                      if (valor && precoNormal && precoPromo > precoNormal) {
                        toast.error('O preço promocional não pode ser maior que o preço normal')
                        return
                      }
                      setFormData(prev => ({ ...prev, preco_promocional: valor }))
                    }}
                    className="w-full pl-10 pr-4 py-3 border border-orange-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                    placeholder="0,00 (opcional)"
                  />
                </div>

                {formData.preco_promocional &&
                  parseFloat(formData.preco_promocional) < parseFloat(formData.preco) && (
                    <p className="text-xs text-green-600 mt-1 flex items-center">
                      ✓ Economia de {formatPrice(parseFloat(formData.preco) - parseFloat(formData.preco_promocional))}
                    </p>
                  )}
              </div>

              {/* Categoria */}
              <div className="md:col-span-2">
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">Categoria {isLayoutCotidiano && '*'}</label>
                  <button
                    id="tour-produto-gerenciar-categorias"
                    type="button"
                    onClick={() => {
                      setShowCategoriaModal(true)
                    }}
                    className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Gerenciar Categorias
                  </button>
                </div>

                <div id="tour-produto-categoria-select" className="relative">
                  <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <select
                    value={formData.categoria}
                    onChange={(e) => setFormData(prev => ({ ...prev, categoria: e.target.value }))}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    required={isLayoutCotidiano}
                  >
                    <option value="">Selecione uma categoria</option>
                    {categorias.map((cat) => (
                      <option key={cat._id} value={cat.nome}>
                        {cat.emoji} {cat.nome}
                      </option>
                    ))}
                  </select>
                </div>

                {categorias.length === 0 && (
                  <p className="text-xs text-amber-600 mt-2">
                    ⚠️ Nenhuma categoria criada. Clique em "Gerenciar Categorias" para criar
                  </p>
                )}
              </div>

              {/* Estoque */}
              <div id="tour-produto-estoque">
                <label className="block text-sm font-medium text-gray-700 mb-2">Quantidade em Estoque</label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="number"
                    min="0"
                    value={formData.estoque}
                    onChange={(e) => setFormData(prev => ({ ...prev, estoque: e.target.value }))}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Ex: 10"
                  />
                </div>
              </div>

              {/* Status */}
              <div id="tour-produto-status">
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={formData.disponivel.toString()}
                  onChange={(e) => setFormData(prev => ({ ...prev, disponivel: e.target.value === 'true' }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="true">Disponível</option>
                  <option value="false">Indisponível</option>
                </select>
              </div>
            </div>

            {/* Produto em Destaque - Só aparece se layout NÃO for cotidiano */}
            {!isLayoutCotidiano && (
              <div
                id="tour-produto-destaque"
                className="flex items-center p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-200"
              >
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="destaque"
                    checked={formData.destaque}
                    onChange={(e) => setFormData(prev => ({ ...prev, destaque: e.target.checked }))}
                    className="w-5 h-5 text-orange-600 bg-gray-100 border-gray-300 rounded focus:ring-orange-500 focus:ring-2"
                  />
                  <label htmlFor="destaque" className="ml-3 flex items-center cursor-pointer">
                    <Star className="w-5 h-5 text-orange-600 mr-2" />
                    <div>
                      <span className="text-sm font-medium text-gray-900">Produto em Destaque</span>
                      <p className="text-xs text-gray-600">Este produto aparecerá com um badge especial no catálogo</p>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* Descrição */}
            <div id="tour-produto-descricao">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FileText className="w-4 h-4 inline mr-2" />
                Descrição do Produto
              </label>
              <RichTextEditor
                value={formData.descricao}
                onChange={(value) => setFormData(prev => ({ ...prev, descricao: value }))}
                placeholder="Descreva o produto com formatação rica..."
              />
            </div>

            {/* Imagens */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">URLs das Imagens</label>
                <button
                  type="button"
                  onClick={addImageField}
                  className="text-sm text-indigo-600 hover:text-indigo-700"
                >
                  + Adicionar imagem
                </button>
              </div>

              <div className="space-y-3">
                {formData.imagens.map((image, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <div className="relative flex-1">
                        <Image className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="url"
                          value={image}
                          onChange={(e) => updateImageField(index, e.target.value)}
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          placeholder="https://exemplo.com/imagem.jpg ou escolha arquivo"
                        />
                      </div>

                      {/* ✅ id do tour aplicado no primeiro botão de upload */}
                      <label
                        id={index === 0 ? 'tour-produto-upload' : undefined}
                        className="px-4 py-3 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors cursor-pointer flex items-center space-x-2"
                      >
                        <Upload className="w-4 h-4" />
                        <span className="text-sm font-medium">Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) handleImageUpload(index, file)
                          }}
                          className="hidden"
                        />
                      </label>

                      {formData.imagens.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeImageField(index)}
                          className="px-3 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Preview da imagem */}
                    {image && (
                      <div className="relative w-full h-32 bg-gray-100 rounded-lg overflow-hidden border-2 border-gray-200">
                        <img
                          src={image}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none'
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => updateImageField(index, '')}
                          className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
                          title="Remover imagem"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Coleções - Só aparece se layout NÃO for cotidiano */}
            {!isLayoutCotidiano && colecoes.length > 0 && (
              <div id="tour-produto-colecoes">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  <Layers className="w-4 h-4 inline mr-2" />
                  Coleções
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {colecoes.map((colecao) => (
                    <label
                      key={colecao._id}
                      className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
                        formData.colecoes.includes(colecao._id)
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-200 hover:border-indigo-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={formData.colecoes.includes(colecao._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData(prev => ({ ...prev, colecoes: [...prev.colecoes, colecao._id] }))
                          } else {
                            setFormData(prev => ({ ...prev, colecoes: prev.colecoes.filter(id => id !== colecao._id) }))
                          }
                        }}
                        className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500 focus:ring-2"
                      />
                      {colecao.icone ? (
                        <img src={colecao.icone} alt={colecao.nome} className="ml-2 w-8 h-8 object-contain" />
                      ) : (
                        <Layers className="ml-2 w-5 h-5 text-gray-400" />
                      )}
                      <span className="ml-2 text-sm font-medium text-gray-900">{colecao.nome}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Adicionar às Promoções do Dia - Só aparece se Layout Cotidiano estiver ativo */}
            {isLayoutCotidiano && (
              <div className="flex items-center p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="adicionar_promocao"
                    checked={formData.adicionar_promocao}
                    onChange={(e) => setFormData(prev => ({ ...prev, adicionar_promocao: e.target.checked }))}
                    className="w-5 h-5 text-yellow-600 bg-gray-100 border-gray-300 rounded focus:ring-yellow-500 focus:ring-2"
                  />
                  <label htmlFor="adicionar_promocao" className="ml-3 flex items-center cursor-pointer">
                    <Star className="w-5 h-5 text-yellow-600 mr-2" />
                    <div>
                      <span className="text-sm font-medium text-gray-900">Adicionar às Promoções do Dia</span>
                      <p className="text-xs text-gray-600">Este produto aparecerá no carrossel de promoções do catálogo</p>
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* Variações do Produto - PADRÃO E-COMMERCE */}
            <div className="border-2 border-dashed border-indigo-200 rounded-xl p-6 bg-gradient-to-br from-indigo-50 to-blue-50">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <Palette className="w-5 h-5 text-indigo-600 mr-2" />
                  <div>
                    <label className="text-sm font-semibold text-gray-900">Variações do Produto (Padrão E-commerce)</label>
                    <p className="text-xs text-gray-600 mt-0.5">Sistema inteligente: Cores → Tamanhos interligados</p>
                  </div>
                </div>

                <button
                  id="tour-produto-variacoes-add"
                  type="button"
                  onClick={() => {
                    setFormData(prev => ({
                      ...prev,
                      variacoes: [...prev.variacoes, { nome: '', valores: [{ valor: '', preco: '', estoque: '' }] }]
                    }))
                  }}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium flex items-center shadow-sm"
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  Adicionar Variação
                </button>
              </div>

              {/* Aviso sobre padrão e-commerce */}
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-xs text-blue-800 leading-relaxed">
                  💡 <strong>Como funciona:</strong> Crie variações como "Cor" e "Tamanho". No catálogo, o cliente escolherá a cor primeiro, e os tamanhos disponíveis para aquela cor aparecerão automaticamente.
                </p>
              </div>

              {formData.variacoes.length === 0 ? (
                <div className="text-center py-8">
                  <Palette className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-sm text-gray-500">Nenhuma variação criada ainda</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Clique em "Adicionar Variação" para criar (ex: Cor, Tamanho, Voltagem)
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {formData.variacoes.map((variacao, vIdx) => (
                    <div key={vIdx} className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
                      {/* Nome da Variação */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex-1">
                          <label className="block text-xs font-medium text-gray-700 mb-2">
                            Tipo de Variação *
                            {variacao.nome.toLowerCase() === 'cor' && <span className="ml-2 text-blue-600">(🎨 Principal)</span>}
                            {(variacao.nome.toLowerCase() === 'tamanho' ||
                              variacao.nome.toLowerCase() === 'tamanho (cm)') && <span className="ml-2 text-green-600">(📏 Dependente)</span>}
                          </label>
                          <select
                            value={variacao.nome}
                            onChange={(e) => {
                              const novasVariacoes = [...formData.variacoes]
                              novasVariacoes[vIdx].nome = e.target.value
                              setFormData(prev => ({ ...prev, variacoes: novasVariacoes }))
                            }}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          >
                            <option value="">Selecione o tipo</option>
                            <option value="Cor">🎨 Cor</option>
                            <option value="Tamanho">📏 Tamanho (P, M, G)</option>
                            <option value="Tamanho (cm)">📐 Tamanho (cm)</option>
                            <option value="Metro">📏 Metro (m)</option>
                            <option value="Voltagem">⚡ Voltagem (V)</option>
                            <option value="Peso">⚖️ Peso (kg)</option>
                          </select>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              variacoes: prev.variacoes.filter((_, i) => i !== vIdx)
                            }))
                          }}
                          className="ml-3 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remover variação"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      {/* Opções */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <label className="text-xs font-medium text-gray-700">Opções disponíveis:</label>
                          <button
                            type="button"
                            onClick={() => {
                              const novasVariacoes = [...formData.variacoes]
                              novasVariacoes[vIdx].valores.push({ valor: '', preco: '', estoque: '' })
                              setFormData(prev => ({ ...prev, variacoes: novasVariacoes }))
                            }}
                            className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center"
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            Adicionar opção
                          </button>
                        </div>

                        <div className="space-y-2">
                          {variacao.valores.map((valor, valIdx) => (
                            <div key={valIdx} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                              <div className="flex-1 grid grid-cols-3 gap-2">
                                <input
                                  type="text"
                                  value={valor.valor}
                                  onChange={(e) => {
                                    const novasVariacoes = [...formData.variacoes]
                                    novasVariacoes[vIdx].valores[valIdx].valor = e.target.value
                                    setFormData(prev => ({ ...prev, variacoes: novasVariacoes }))
                                  }}
                                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                  placeholder={
                                    variacao.nome.toLowerCase() === 'cor'
                                      ? 'Ex: Azul, Vermelho'
                                      : variacao.nome.toLowerCase() === 'tamanho'
                                      ? 'Ex: P, M, G, GG'
                                      : variacao.nome.toLowerCase() === 'tamanho (cm)'
                                      ? 'Ex: 40, 42, 44'
                                      : variacao.nome.toLowerCase() === 'metro'
                                      ? 'Ex: 1.5, 2.0, 3.0'
                                      : variacao.nome.toLowerCase() === 'voltagem'
                                      ? 'Ex: 110, 220, Bivolt'
                                      : variacao.nome.toLowerCase() === 'peso'
                                      ? 'Ex: 1, 5, 10'
                                      : 'Valor'
                                  }
                                />
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  value={valor.preco}
                                  onChange={(e) => {
                                    const novasVariacoes = [...formData.variacoes]
                                    novasVariacoes[vIdx].valores[valIdx].preco = e.target.value
                                    setFormData(prev => ({ ...prev, variacoes: novasVariacoes }))
                                  }}
                                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                  placeholder="Preço (opcional)"
                                />
                                <input
                                  type="number"
                                  min="0"
                                  value={valor.estoque}
                                  onChange={(e) => {
                                    const novasVariacoes = [...formData.variacoes]
                                    novasVariacoes[vIdx].valores[valIdx].estoque = e.target.value
                                    setFormData(prev => ({ ...prev, variacoes: novasVariacoes }))
                                  }}
                                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                  placeholder="Estoque"
                                />
                              </div>

                              {variacao.valores.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const novasVariacoes = [...formData.variacoes]
                                    novasVariacoes[vIdx].valores = novasVariacoes[vIdx].valores.filter((_, i) => i !== valIdx)
                                    setFormData(prev => ({ ...prev, variacoes: novasVariacoes }))
                                  }}
                                  className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                                  title="Remover opção"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tags */}
            <div id="tour-produto-tags">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Tags</label>
                <button
                  type="button"
                  onClick={addTagField}
                  className="text-sm text-indigo-600 hover:text-indigo-700"
                >
                  + Adicionar tag
                </button>
              </div>

              <div className="space-y-2">
                {formData.tags.map((tag, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="text"
                        value={tag}
                        onChange={(e) => updateTagField(index, e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="Ex: smartphone, android"
                      />
                    </div>

                    {formData.tags.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeTagField(index)}
                        className="px-3 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>

              <button
                id="tour-produto-criar"
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Criando...' : 'Criar Produto'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}

export default CreateProdutoModal
