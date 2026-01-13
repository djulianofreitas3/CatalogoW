
import React, { useState, useEffect } from 'react'
import { useProdutos } from '../hooks/useProdutos'
import { useColecoes } from '../hooks/useColecoes'
import { useRevendas } from '../hooks/useRevendas'
import { useCategorias } from '../hooks/useCategorias'
import { lumi } from '../lib/lumi'
import {X, Package, DollarSign, Tag, FileText, Image, Hash, Layers, Upload, Star, Plus, Palette} from 'lucide-react'
import toast from 'react-hot-toast'
import GerenciarCategorias from './GerenciarCategorias'
import RichTextEditor from './RichTextEditor'

interface Produto {
  _id: string
  nome: string
  descricao?: string
  preco: number
  categoria: string
  imagens?: string[]
  estoque?: number
  disponivel?: boolean
  revenda_id: string
  tags?: string[]
  destaque?: boolean
  colecoes?: string[]
  createdAt: string
  updatedAt: string
}

interface EditProdutoModalProps {
  produto: Produto
  onClose: () => void
  onSuccess: () => void
  revenda?: any
}

const EditProdutoModal: React.FC<EditProdutoModalProps> = ({ produto, onClose, onSuccess, revenda }) => {
  const { updateProduto } = useProdutos({ revendaId: produto.revenda_id })
  const { colecoes } = useColecoes({ revendaId: produto.revenda_id })
  const { updateRevenda, getRevendaById } = useRevendas()
  const [loading, setLoading] = useState(false)
  const [currentRevenda, setCurrentRevenda] = useState(revenda)
  const [showCategoriaModal, setShowCategoriaModal] = useState(false)
  
  // Obter o tipo de layout
  const layoutTipo = currentRevenda?.configuracoes?.catalogo?.layout_tipo || 'padrao'
  const isLayoutCotidiano = layoutTipo === 'cotidiano'
  
  // Buscar categorias do layout atual
  const { categorias, fetchCategorias } = useCategorias({ revendaId: produto.revenda_id, layoutTipo })
  
  // Verificar se o produto está nas promoções
  const produtoNasPromocoes = currentRevenda?.configuracoes?.catalogo?.promocoes_cotidiano?.produtos_ids?.includes(produto._id) || false
  
  // Atualizar revenda quando prop mudar
  useEffect(() => {
    if (revenda) {
      setCurrentRevenda(revenda)
    }
  }, [revenda])
  const [formData, setFormData] = useState({
    nome: produto.nome,
    descricao: produto.descricao || '',
    preco: produto.preco.toString(),
    preco_promocional: produto.preco_promocional?.toString() || '',
    categoria: produto.categoria,
    imagens: produto.imagens && produto.imagens.length > 0 ? produto.imagens : [''],
    estoque: produto.estoque?.toString() || '',
    disponivel: produto.disponivel !== false,
    tags: produto.tags && produto.tags.length > 0 ? produto.tags : [''],
    destaque: produto.destaque || false,
    colecoes: produto.colecoes || [],
    nas_promocoes: produtoNasPromocoes,
    variacoes: (() => {
      // Converter variações do formato e-commerce para formato de edição
      if (!produto.variacoes) return []
      
      // Se já é um array (formato de edição), retornar como está
      if (Array.isArray(produto.variacoes)) {
        return produto.variacoes.map((v: any) => ({
          nome: v.nome,
          valores: v.valores.map((val: any) => ({
            valor: val.valor,
            preco: val.preco?.toString() || '',
            estoque: val.estoque?.toString() || ''
          }))
        }))
      }
      
      // Se é formato e-commerce (objeto)
      const varEcommerce = produto.variacoes as any
      const result: any[] = []
      
      // IMPORTANTE: Detectar variações simples PRIMEIRO (Metro, Peso, Voltagem, Tamanho (cm))
      // Esses tipos NÃO têm Cor, então devem ser detectados antes
      
      // Metro (SIMPLES - sem cor)
      if (varEcommerce.Metro && Array.isArray(varEcommerce.Metro) && varEcommerce.Metro.length > 0 && !varEcommerce.Cor) {
        result.push({
          nome: 'Metro',
          valores: varEcommerce.Metro.map((metro: string) => ({
            valor: metro,
            preco: '',
            estoque: ''
          }))
        })
        return result // Retornar imediatamente, sem buscar outros tipos
      }
      
      // Peso (SIMPLES - sem cor)
      if (varEcommerce.Peso && Array.isArray(varEcommerce.Peso) && varEcommerce.Peso.length > 0 && !varEcommerce.Cor) {
        result.push({
          nome: 'Peso',
          valores: varEcommerce.Peso.map((peso: string) => ({
            valor: peso,
            preco: '',
            estoque: ''
          }))
        })
        return result // Retornar imediatamente
      }
      
      // Voltagem (SIMPLES - sem cor)
      if (varEcommerce.Voltagem && Array.isArray(varEcommerce.Voltagem) && varEcommerce.Voltagem.length > 0 && !varEcommerce.Cor) {
        result.push({
          nome: 'Voltagem',
          valores: varEcommerce.Voltagem.map((volt: string) => ({
            valor: volt,
            preco: '',
            estoque: ''
          }))
        })
        return result // Retornar imediatamente
      }
      
      // Tamanho (cm) (SIMPLES - sem cor)
      if (varEcommerce['Tamanho (cm)'] && Array.isArray(varEcommerce['Tamanho (cm)']) && varEcommerce['Tamanho (cm)'].length > 0 && !varEcommerce.Cor) {
        result.push({
          nome: 'Tamanho (cm)',
          valores: varEcommerce['Tamanho (cm)'].map((tam: string) => ({
            valor: tam,
            preco: '',
            estoque: ''
          }))
        })
        return result // Retornar imediatamente
      }
      
      // Agora detectar COMBINAÇÕES (Cor + Tamanho)
      if (varEcommerce.Cor && varEcommerce.Cor.length > 0) {
        result.push({
          nome: 'Cor',
          valores: varEcommerce.Cor.map((cor: string) => ({
            valor: cor,
            preco: '',
            estoque: ''
          }))
        })
      }
      
      if (varEcommerce.TamanhoPorCor) {
        const todosTamanhos = new Set<string>()
        Object.values(varEcommerce.TamanhoPorCor).forEach((tamanhos: any) => {
          if (Array.isArray(tamanhos)) {
            tamanhos.forEach((t: string) => todosTamanhos.add(t))
          }
        })
        if (todosTamanhos.size > 0) {
          result.push({
            nome: 'Tamanho',
            valores: Array.from(todosTamanhos).map((tam: string) => ({
              valor: tam,
              preco: '',
              estoque: ''
            }))
          })
        }
      }
      
      return result
    })()
  })



  // Função para transformar variações no formato e-commerce
  const transformarVariacoes = () => {
    if (!formData.variacoes || formData.variacoes.length === 0) return undefined
    
    console.log('🔄 transformarVariacoes - Input:', formData.variacoes)
    
    // Identificar tipos de variação presentes
    const variacaoCor = formData.variacoes.find((v: any) => v.nome === 'Cor')
    const variacaoTamanho = formData.variacoes.find((v: any) => v.nome === 'Tamanho')
    const variacaoVoltagem = formData.variacoes.find((v: any) => v.nome === 'Voltagem')
    const variacaoTamanhoCm = formData.variacoes.find((v: any) => v.nome === 'Tamanho (cm)')
    const variacaoMetro = formData.variacoes.find((v: any) => v.nome === 'Metro')
    const variacaoPeso = formData.variacoes.find((v: any) => v.nome === 'Peso')
    
    console.log('🔍 Tipos detectados:', {
      cor: !!variacaoCor,
      tamanho: !!variacaoTamanho,
      voltagem: !!variacaoVoltagem,
      tamanhoCm: !!variacaoTamanhoCm,
      metro: !!variacaoMetro,
      peso: !!variacaoPeso
    })
    
    // CASO 1: Cor + Tamanho (formato e-commerce interligado)
    if (variacaoCor && variacaoTamanho) {
      const cores = variacaoCor.valores.map((v: any) => v.valor).filter((v: string) => v.trim())
      const tamanhos = variacaoTamanho.valores.map((v: any) => v.valor).filter((v: string) => v.trim())
      
      console.log('🎨 Cores detectadas:', cores)
      console.log('📏 Tamanhos detectados:', tamanhos)
      
      if (cores.length === 0 || tamanhos.length === 0) {
        console.log('⚠️ Cores ou tamanhos vazios, retornando undefined')
        return undefined
      }
      
      const TamanhoPorCor: Record<string, string[]> = {}
      const combinacoes: Array<{cor: string, tamanho: string, preco?: number, estoque?: number}> = []
      
      cores.forEach((cor: string) => {
        TamanhoPorCor[cor] = tamanhos
        tamanhos.forEach((tamanho: string) => {
          combinacoes.push({
            cor,
            tamanho,
            preco: parseFloat(formData.preco),
            estoque: formData.estoque ? parseInt(formData.estoque) : 0
          })
        })
      })
      
      const resultado = { Cor: cores, TamanhoPorCor, combinacoes }
      console.log('✅ Cor + Tamanho (FORMATO E-COMMERCE):', JSON.stringify(resultado, null, 2))
      console.log('✅ Estrutura TamanhoPorCor:', TamanhoPorCor)
      console.log('✅ Total de combinações:', combinacoes.length)
      return resultado
    }
    
    // CASO 2: Voltagem (SIMPLES - sem cor)
    if (variacaoVoltagem && !variacaoCor) {
      const voltagens = variacaoVoltagem.valores.map((v: any) => v.valor).filter((v: string) => v.trim())
      if (voltagens.length > 0) {
        const resultado = {
          Voltagem: voltagens,
          combinacoes: voltagens.map((voltagem: string) => ({
            voltagem,
            preco: parseFloat(formData.preco),
            estoque: formData.estoque ? parseInt(formData.estoque) : 0
          }))
        }
        console.log('✅ Voltagem:', resultado)
        return resultado
      }
    }
    
    // CASO 3: Tamanho (cm) (SIMPLES - sem cor)
    if (variacaoTamanhoCm && !variacaoCor) {
      const tamanhosCm = variacaoTamanhoCm.valores.map((v: any) => v.valor).filter((v: string) => v.trim())
      if (tamanhosCm.length > 0) {
        const resultado = {
          'Tamanho (cm)': tamanhosCm,
          combinacoes: tamanhosCm.map((tamanhoCm: string) => ({
            tamanhoCm,
            preco: parseFloat(formData.preco),
            estoque: formData.estoque ? parseInt(formData.estoque) : 0
          }))
        }
        console.log('✅ Tamanho (cm):', resultado)
        return resultado
      }
    }
    
    // CASO 4: Metro (SIMPLES - sem cor)
    if (variacaoMetro && !variacaoCor) {
      const metros = variacaoMetro.valores.map((v: any) => v.valor).filter((v: string) => v.trim())
      if (metros.length > 0) {
        const resultado = {
          Metro: metros,
          combinacoes: metros.map((metro: string) => ({
            metro,
            preco: parseFloat(formData.preco),
            estoque: formData.estoque ? parseInt(formData.estoque) : 0
          }))
        }
        console.log('✅ Metro:', resultado)
        return resultado
      }
    }
    
    // CASO 5: Peso (SIMPLES - sem cor)
    if (variacaoPeso && !variacaoCor) {
      const pesos = variacaoPeso.valores.map((v: any) => v.valor).filter((v: string) => v.trim())
      if (pesos.length > 0) {
        const resultado = {
          Peso: pesos,
          combinacoes: pesos.map((peso: string) => ({
            peso,
            preco: parseFloat(formData.preco),
            estoque: formData.estoque ? parseInt(formData.estoque) : 0
          }))
        }
        console.log('✅ Peso:', resultado)
        return resultado
      }
    }
    
    // CASO 6: Formato array genérico (fallback)
    console.log('⚠️ Usando formato array genérico')
    return formData.variacoes.map((v: any) => ({
      nome: v.nome,
      valores: v.valores.map((val: any) => ({
        valor: val.valor,
        preco: val.preco ? parseFloat(val.preco.toString()) : undefined,
        estoque: val.estoque ? parseInt(val.estoque.toString()) : undefined
      }))
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    console.log('🔧 EditProdutoModal - Salvando produto...')
    console.log('🎨 Layout é cotidiano?', isLayoutCotidiano)
    console.log('📦 Revenda atual:', currentRevenda)
    console.log('✅ Produto nas promoções antes?', produtoNasPromocoes)
    console.log('🎯 Novo estado da checkbox:', formData.nas_promocoes)
    console.log('🔀 Estado mudou?', formData.nas_promocoes !== produtoNasPromocoes)
    console.log('📊 Produto ID:', produto._id)
    console.log('📋 Configurações da revenda:', currentRevenda?.configuracoes?.catalogo?.promocoes_cotidiano)
    
    try {
      // Atualizar o produto
      console.log('💾 Atualizando produto...')
      // Validar preço promocional
      const precoPromocional = formData.preco_promocional ? parseFloat(formData.preco_promocional) : undefined
      if (precoPromocional && precoPromocional >= parseFloat(formData.preco)) {
        toast.error('O preço promocional deve ser menor que o preço normal')
        setLoading(false)
        return
      }

      // Transformar variações para formato e-commerce
      const variacoesTransformadas = transformarVariacoes()
      console.log('🔄 Variações transformadas:', variacoesTransformadas)

      await updateProduto(produto._id, {
        nome: formData.nome,
        descricao: formData.descricao,
        preco: parseFloat(formData.preco),
        preco_promocional: precoPromocional,
        categoria: formData.categoria,
        imagens: formData.imagens.filter(img => img.trim() !== ''),
        estoque: formData.estoque ? parseInt(formData.estoque) : undefined,
        disponivel: formData.disponivel,
        tags: formData.tags.filter(tag => tag.trim() !== ''),
        destaque: formData.destaque,
        colecoes: formData.colecoes,
        variacoes: variacoesTransformadas
      })
      console.log('✅ Produto atualizado com sucesso')
      
      // Se o layout é cotidiano e a opção de promoções mudou
      console.log('🔍 Verificando se precisa atualizar promoções...')
      console.log('   Layout cotidiano:', isLayoutCotidiano)
      console.log('   Current Revenda existe:', !!currentRevenda)
      console.log('   Estado mudou:', formData.nas_promocoes !== produtoNasPromocoes)
      
      if (isLayoutCotidiano && currentRevenda && formData.nas_promocoes !== produtoNasPromocoes) {
        console.log('🎁 Atualizando promoções...')
        const promocoesAtuais = currentRevenda.configuracoes?.catalogo?.promocoes_cotidiano || {}
        let produtosIds = promocoesAtuais.produtos_ids || []
        
        console.log('📋 IDs atuais nas promoções:', produtosIds)
        
        if (formData.nas_promocoes) {
          // Adicionar às promoções
          if (!produtosIds.includes(produto._id)) {
            produtosIds = [...produtosIds, produto._id]
            console.log('➕ Adicionando produto às promoções')
          }
        } else {
          // Remover das promoções
          produtosIds = produtosIds.filter(id => id !== produto._id)
          console.log('➖ Removendo produto das promoções')
        }
        
        console.log('📋 Nova lista de IDs:', produtosIds)
        
        const resultado = await updateRevenda(produto.revenda_id, {
          configuracoes: {
            ...currentRevenda.configuracoes,
            catalogo: {
              ...currentRevenda.configuracoes?.catalogo,
              promocoes_cotidiano: {
                titulo: promocoesAtuais.titulo || 'Promoções do Dia',
                produtos_ids: produtosIds
              }
            }
          }
        })
        
        console.log('✅ Revenda atualizada:', resultado)
        toast.success(formData.nas_promocoes ? 'Produto adicionado às promoções!' : 'Produto removido das promoções!')
      }
      
      onSuccess()
    } catch (error) {
      console.error('Erro ao atualizar produto:', error)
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
      imagens: prev.imagens.map((img, i) => i === index ? value : img)
    }))
  }

  const removeImageField = (index: number) => {
    setFormData(prev => ({
      ...prev,
      imagens: prev.imagens.filter((_, i) => i !== index)
    }))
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
      tags: prev.tags.map((tag, i) => i === index ? value : tag)
    }))
  }

  const removeTagField = (index: number) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index)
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
      console.error('❌ Erro ao fazer upload:', error)
      const errorMessage = error?.message || 'Erro desconhecido ao enviar imagem'
      toast.error(errorMessage)
    } finally {
      toast.dismiss(loadingToast)
    }
  }

  return (
    <>
      {/* Modal de Gerenciar Categorias */}
      <GerenciarCategorias
        isOpen={showCategoriaModal}
        onClose={() => {
          setShowCategoriaModal(false)
          fetchCategorias()
        }}
        revendaId={produto.revenda_id}
        layoutTipo={layoutTipo}
      />

      <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center">
            <Package className="w-6 h-6 text-indigo-600 mr-3" />
            <h2 className="text-xl font-bold text-gray-900">Editar Produto</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Nome */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome do Produto *
              </label>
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preço Normal (R$) *
              </label>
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preço Promocional (R$)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-green-500" />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.preco_promocional}
                  onChange={(e) => setFormData(prev => ({ ...prev, preco_promocional: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Deixe vazio se não houver promoção"
                />
              </div>
              {formData.preco_promocional && parseFloat(formData.preco_promocional) > 0 && (
                <p className="text-xs text-green-600 mt-1">
                  💰 Economia: R$ {(parseFloat(formData.preco) - parseFloat(formData.preco_promocional)).toFixed(2)}
                </p>
              )}
            </div>

            {/* Categoria */}
            <div className="md:col-span-2">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Categoria {isLayoutCotidiano && '*'}
                </label>
                <button
                  type="button"
                  onClick={() => setShowCategoriaModal(true)}
                  className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Gerenciar Categorias
                </button>
              </div>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  value={formData.categoria}
                  onChange={(e) => setFormData(prev => ({ ...prev, categoria: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required={isLayoutCotidiano}
                >
                  <option value="">Selecione uma categoria</option>
                  {categorias.map(cat => (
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quantidade em Estoque
              </label>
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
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

          {/* Descrição */}
          <div>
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
              <label className="block text-sm font-medium text-gray-700">
                URLs das Imagens
              </label>
              <button
                type="button"
                onClick={addImageField}
                className="text-sm text-indigo-600 hover:text-indigo-700"
              >
                + Adicionar imagem
              </button>
            </div>
            <div className="space-y-2">
              {formData.imagens.map((image, index) => (
                <div key={index} className="flex items-center space-x-2">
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
                  <label className="px-4 py-3 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors cursor-pointer flex items-center space-x-2">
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
              ))}
            </div>
          </div>

          {/* Produto em Destaque */}
          <div className="flex items-center p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-xl border border-orange-200">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="destaque"
                checked={formData.destaque}
                onChange={(e) => setFormData(prev => ({ ...prev, destaque: e.target.checked }))}
                className="w-5 h-5 text-orange-600 bg-gray-100 border-gray-300 rounded focus:ring-orange-500 focus:ring-2"
              />
              <label htmlFor="destaque" className="ml-3 flex items-center cursor-pointer">
                <Hash className="w-5 h-5 text-orange-600 mr-2" />
                <div>
                  <span className="text-sm font-medium text-gray-900">Produto em Destaque</span>
                  <p className="text-xs text-gray-600">Este produto aparecerá com um badge especial no catálogo</p>
                </div>
              </label>
            </div>
          </div>

          {/* Adicionar às Promoções do Dia - Só aparece se Layout Cotidiano estiver ativo */}
          {isLayoutCotidiano && (
            <div className="flex items-center p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="nas_promocoes"
                  checked={formData.nas_promocoes}
                  onChange={(e) => setFormData(prev => ({ ...prev, nas_promocoes: e.target.checked }))}
                  className="w-5 h-5 text-yellow-600 bg-gray-100 border-gray-300 rounded focus:ring-yellow-500 focus:ring-2"
                />
                <label htmlFor="nas_promocoes" className="ml-3 flex items-center cursor-pointer">
                  <Star className="w-5 h-5 text-yellow-600 mr-2" />
                  <div>
                    <span className="text-sm font-medium text-gray-900">Exibir nas Promoções do Dia</span>
                    <p className="text-xs text-gray-600">
                      {formData.nas_promocoes 
                        ? '✅ Este produto está no carrossel de promoções' 
                        : '❌ Este produto não está nas promoções'}
                    </p>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* Coleções */}
          {colecoes.length > 0 && (
            <div>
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

          {/* Variações - PADRÃO E-COMMERCE */}
          <div className="border-2 border-dashed border-indigo-200 rounded-xl p-6 bg-gradient-to-br from-indigo-50 to-blue-50">
            <div className="flex items-center mb-3">
              <Palette className="w-5 h-5 text-indigo-600 mr-2" />
              <div>
                <label className="text-sm font-semibold text-gray-900">
                  Variações do Produto (Padrão E-commerce)
                </label>
                <p className="text-xs text-gray-600 mt-0.5">
                  Sistema inteligente: Cores → Tamanhos interligados
                </p>
              </div>
            </div>
            
            {/* Aviso sobre padrão e-commerce */}
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-blue-800 leading-relaxed">
                💡 <strong>Como funciona:</strong> Variações como "Cor" e "Tamanho" trabalham juntas. 
                Cliente escolhe cor primeiro → tamanhos daquela cor aparecem. Igual Shopee/Amazon!
              </p>
            </div>
            
            <div className="space-y-4">
              {formData.variacoes.map((variacao: any, varIndex: number) => (
                <div key={varIndex} className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-gray-700 mb-2">
                        Tipo de Variação *
                        {variacao.nome.toLowerCase() === 'cor' && <span className="ml-2 text-blue-600">(🎨 Principal)</span>}
                        {(variacao.nome.toLowerCase() === 'tamanho' || variacao.nome.toLowerCase() === 'tamanho (cm)') && <span className="ml-2 text-green-600">(📏 Dependente)</span>}
                      </label>
                      <select
                        value={variacao.nome}
                        onChange={(e) => {
                          const newVariacoes = [...formData.variacoes]
                          newVariacoes[varIndex].nome = e.target.value
                          setFormData(prev => ({ ...prev, variacoes: newVariacoes }))
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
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
                          variacoes: prev.variacoes.filter((_: any, i: number) => i !== varIndex)
                        }))
                      }}
                      className="ml-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-700">
                      Opções disponíveis:
                    </label>
                    {variacao.valores.map((valor: any, valIndex: number) => (
                      <div key={valIndex} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1 grid grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={valor.valor}
                            onChange={(e) => {
                              const newVariacoes = [...formData.variacoes]
                              newVariacoes[varIndex].valores[valIndex].valor = e.target.value
                              setFormData(prev => ({ ...prev, variacoes: newVariacoes }))
                            }}
                            className="px-3 py-2 text-sm border border-gray-300 rounded-lg"
                            placeholder={
                              variacao.nome.toLowerCase() === 'cor' ? 'Ex: Azul, Vermelho' : 
                              variacao.nome.toLowerCase() === 'tamanho' ? 'Ex: P, M, G, GG' :
                              variacao.nome.toLowerCase() === 'tamanho (cm)' ? 'Ex: 40, 42, 44' :
                              variacao.nome.toLowerCase() === 'metro' ? 'Ex: 1.5, 2.0, 3.0' :
                              variacao.nome.toLowerCase() === 'voltagem' ? 'Ex: 110, 220, Bivolt' :
                              variacao.nome.toLowerCase() === 'peso' ? 'Ex: 1, 5, 10' :
                              'Valor'
                            }
                          />
                          <input
                            type="number"
                            step="0.01"
                            value={valor.preco || ''}
                            onChange={(e) => {
                              const newVariacoes = [...formData.variacoes]
                              newVariacoes[varIndex].valores[valIndex].preco = e.target.value ? parseFloat(e.target.value) : undefined
                              setFormData(prev => ({ ...prev, variacoes: newVariacoes }))
                            }}
                            className="px-3 py-2 text-sm border border-gray-300 rounded-lg"
                            placeholder="Preço (opcional)"
                          />
                          <input
                            type="number"
                            value={valor.estoque || ''}
                            onChange={(e) => {
                              const newVariacoes = [...formData.variacoes]
                              newVariacoes[varIndex].valores[valIndex].estoque = e.target.value ? parseInt(e.target.value) : undefined
                              setFormData(prev => ({ ...prev, variacoes: newVariacoes }))
                            }}
                            className="px-3 py-2 text-sm border border-gray-300 rounded-lg"
                            placeholder="Estoque"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const newVariacoes = [...formData.variacoes]
                            newVariacoes[varIndex].valores = newVariacoes[varIndex].valores.filter((_: any, i: number) => i !== valIndex)
                            setFormData(prev => ({ ...prev, variacoes: newVariacoes }))
                          }}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        const newVariacoes = [...formData.variacoes]
                        newVariacoes[varIndex].valores.push({ valor: '', preco: undefined, estoque: undefined })
                        setFormData(prev => ({ ...prev, variacoes: newVariacoes }))
                      }}
                      className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center"
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Adicionar opção
                    </button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  setFormData(prev => ({
                    ...prev,
                    variacoes: [...prev.variacoes, { nome: '', valores: [{ valor: '', preco: undefined, estoque: undefined }] }]
                  }))
                }}
                className="w-full px-4 py-3 border-2 border-dashed border-indigo-300 rounded-lg text-indigo-600 hover:border-indigo-500 hover:bg-indigo-50 transition-colors font-medium flex items-center justify-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                Adicionar Nova Variação
              </button>
            </div>
          </div>

          {/* Tags */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Tags
              </label>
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
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      </div>
    </div>
    </>
  )
}

export default EditProdutoModal
