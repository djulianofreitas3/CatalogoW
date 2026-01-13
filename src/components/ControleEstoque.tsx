import React, { useEffect, useMemo, useState } from 'react'
import {Package, Search, Filter, ArrowLeft, AlertTriangle, Minus, Plus} from 'lucide-react'
import EstoqueTour from './EstoqueTour'
import toast from 'react-hot-toast'

interface Produto {
  _id: string
  nome: string
  preco: number
  estoque?: number
  categoria: string
  imagens?: string[]
}

interface ControleEstoqueProps {
  produtos: Produto[]
  onBack: () => void
  revendaId?: string
  startTour?: boolean

  /**
   * Opcional: se você quiser salvar no backend (Supabase/Firebase/API),
   * passe uma função aqui. Se não passar, ele atualiza só visualmente na tela.
   */
  onUpdateEstoque?: (produtoId: string, novoEstoque: number) => Promise<void> | void
}

const ControleEstoque: React.FC<ControleEstoqueProps> = ({ produtos, onBack, onUpdateEstoque, revendaId, startTour = false }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filtroEstoque, setFiltroEstoque] = useState<'todos' | 'abaixo5' | 'abaixo10'>('todos')

  // Mantém uma cópia editável para o mobile (+/-)
  const [produtosLocal, setProdutosLocal] = useState<Produto[]>(produtos || [])
  const [savingId, setSavingId] = useState<string | null>(null)
  
  // Tour guiado
  const [showTour, setShowTour] = useState(false)

  // Verificar se deve mostrar o tour: primeira abertura OU se startTour=true (botão Tutorial)
  useEffect(() => {
    if (!revendaId) return
    
    // Se startTour=true, força o tour a iniciar
    if (startTour) {
      setShowTour(true)
      return
    }
    
    // Senão, verifica localStorage (primeira vez)
    const key = `estoque_tour_completed_${revendaId}`
    const done = localStorage.getItem(key)
    if (!done) {
      setShowTour(true)
    }
  }, [revendaId, startTour])

  useEffect(() => {
    setProdutosLocal(produtos || [])
  }, [produtos])

  // Filtrar produtos que têm estoque definido
  const produtosComEstoque = useMemo(() => {
    return produtosLocal.filter(p => p.estoque !== undefined)
  }, [produtosLocal])

  // Aplicar filtros de busca e estoque
  const produtosFiltrados = useMemo(() => {
    let resultado = produtosComEstoque

    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      resultado = resultado.filter(p => p.nome.toLowerCase().includes(term))
    }

    if (filtroEstoque === 'abaixo5') {
      resultado = resultado.filter(p => (p.estoque || 0) < 5)
    } else if (filtroEstoque === 'abaixo10') {
      resultado = resultado.filter(p => (p.estoque || 0) < 10)
    }

    return resultado
  }, [produtosComEstoque, searchTerm, filtroEstoque])

  // Estatísticas rápidas
  const stats = useMemo(() => {
    const total = produtosComEstoque.length
    const abaixo5 = produtosComEstoque.filter(p => (p.estoque || 0) < 5).length
    const abaixo10 = produtosComEstoque.filter(p => (p.estoque || 0) < 10).length
    const semEstoque = produtosComEstoque.filter(p => (p.estoque || 0) === 0).length
    return { total, abaixo5, abaixo10, semEstoque }
  }, [produtosComEstoque])

  const getEstoqueColor = (estoque: number) => {
    if (estoque === 0) return 'text-red-600 bg-red-50'
    if (estoque < 5) return 'text-orange-600 bg-orange-50'
    if (estoque < 10) return 'text-yellow-600 bg-yellow-50'
    return 'text-green-600 bg-green-50'
  }

  const getEstoqueIcon = (estoque: number) => {
    if (estoque === 0) return '🔴'
    if (estoque < 5) return '🟠'
    if (estoque < 10) return '🟡'
    return '🟢'
  }

  const updateLocalEstoque = async (produtoId: string, next: number) => {
    // Atualiza UI instantaneamente
    setProdutosLocal(prev =>
      prev.map(p => (p._id === produtoId ? { ...p, estoque: next } : p))
    )

    // Se tiver backend, tenta salvar
    if (onUpdateEstoque) {
      try {
        setSavingId(produtoId)
        await onUpdateEstoque(produtoId, next)
      } finally {
        setSavingId(null)
      }
    }
  }

  const handleInc = (produtoId: string) => {
    const p = produtosLocal.find(x => x._id === produtoId)
    const atual = p?.estoque ?? 0
    updateLocalEstoque(produtoId, atual + 1)
  }

  const handleDec = (produtoId: string) => {
    const p = produtosLocal.find(x => x._id === produtoId)
    const atual = p?.estoque ?? 0
    const next = Math.max(0, atual - 1)
    updateLocalEstoque(produtoId, next)
  }

  const handleSet = (produtoId: string, value: number) => {
    const next = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0
    updateLocalEstoque(produtoId, next)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <button
                onClick={onBack}
                className="mr-3 md:mr-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-gray-600" />
              </button>

              <div className="flex items-center">
                <Package className="w-7 h-7 md:w-8 md:h-8 text-indigo-600 mr-3" />
                <div>
                  <h1 className="text-xl md:text-2xl font-bold text-gray-900">Controle de Estoque</h1>
                  <p className="text-xs md:text-sm text-gray-500">Gerencie o estoque dos seus produtos</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
        {/* Cards de Estatísticas */}
        <div id="tour-estoque-stats" className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total de Produtos</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Sem Estoque</p>
                <p className="text-3xl font-bold text-red-600 mt-2">{stats.semEstoque}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Abaixo de 5</p>
                <p className="text-3xl font-bold text-orange-600 mt-2">{stats.abaixo5}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">🟠</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Abaixo de 10</p>
                <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.abaixo10}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <span className="text-2xl">🟡</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filtros e Busca */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 md:p-6 mb-6 md:mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Busca */}
            <div className="flex-1">
              <div id="tour-estoque-busca" className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar produtos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Filtro de Estoque */}
            <div className="md:w-64">
              <div id="tour-estoque-filtro" className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  value={filtroEstoque}
                  onChange={(e) => setFiltroEstoque(e.target.value as any)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
                >
                  <option value="todos">Todos os produtos</option>
                  <option value="abaixo5">Abaixo de 5 unidades</option>
                  <option value="abaixo10">Abaixo de 10 unidades</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* MOBILE: cards + edição rápida | DESKTOP: tabela */}
        <div id="tour-estoque-lista" className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

          {/* MOBILE */}
          <div className="md:hidden divide-y divide-gray-200">
            {produtosFiltrados.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">
                  {searchTerm || filtroEstoque !== 'todos'
                    ? 'Nenhum produto encontrado com os filtros selecionados'
                    : 'Nenhum produto com estoque cadastrado'
                  }
                </p>
              </div>
            ) : (
              produtosFiltrados.map((produto, index) => (
                <div key={produto._id} className="p-4">
                  <div className="flex gap-3">
                    {/* Imagem */}
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                      {produto.imagens && produto.imagens.length > 0 ? (
                        <img
                          src={produto.imagens[0]}
                          alt={produto.nome}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-7 h-7 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Infos */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 truncate">{produto.nome}</p>
                          <div className="mt-1 inline-flex px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-700">
                            {produto.categoria}
                          </div>
                        </div>

                        {/* Estoque badge - ID apenas no primeiro produto */}
                        <div id={index === 0 ? "tour-estoque-badge" : undefined} className={`px-3 py-1 rounded-full font-bold text-sm ${getEstoqueColor(produto.estoque || 0)}`}>
                          {getEstoqueIcon(produto.estoque || 0)} {produto.estoque || 0}
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <p className="font-bold text-gray-900">
                          R$ {produto.preco.toFixed(2).replace('.', ',')}
                        </p>

                        {(produto.estoque || 0) < 10 && (
                          <span className="text-xs font-semibold text-orange-600 bg-orange-50 border border-orange-200 px-2 py-1 rounded-full">
                            Atenção
                          </span>
                        )}
                      </div>

                      {/* Edição rápida do estoque (mobile) - ID apenas no primeiro produto */}
                      <div id={index === 0 ? "tour-estoque-edicao" : undefined} className="mt-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDec(produto._id)}
                            disabled={savingId === produto._id}
                            className="w-10 h-10 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center disabled:opacity-50"
                            title="Diminuir"
                          >
                            <Minus className="w-5 h-5 text-gray-700" />
                          </button>

                          <input
                            type="number"
                            min={0}
                            value={produto.estoque ?? 0}
                            onChange={(e) => handleSet(produto._id, Number(e.target.value))}
                            disabled={savingId === produto._id}
                            className="w-20 h-10 text-center rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-bold"
                          />

                          <button
                            type="button"
                            onClick={() => handleInc(produto._id)}
                            disabled={savingId === produto._id}
                            className="w-10 h-10 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 flex items-center justify-center disabled:opacity-50"
                            title="Aumentar"
                          >
                            <Plus className="w-5 h-5 text-gray-700" />
                          </button>
                        </div>

                        {savingId === produto._id && (
                          <span className="text-xs font-semibold text-indigo-600">
                            Salvando...
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* DESKTOP */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Produto</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Categoria</th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Estoque</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">Preço</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {produtosFiltrados.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center">
                      <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">
                        {searchTerm || filtroEstoque !== 'todos'
                          ? 'Nenhum produto encontrado com os filtros selecionados'
                          : 'Nenhum produto com estoque cadastrado'
                        }
                      </p>
                    </td>
                  </tr>
                ) : (
                  produtosFiltrados.map((produto) => (
                    <tr key={produto._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {produto.imagens && produto.imagens.length > 0 ? (
                            <img
                              src={produto.imagens[0]}
                              alt={produto.nome}
                              className="w-12 h-12 rounded-lg object-cover mr-4"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center mr-4">
                              <Package className="w-6 h-6 text-gray-400" />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-gray-900">{produto.nome}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 text-sm font-medium rounded-full bg-indigo-100 text-indigo-700">
                          {produto.categoria}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center">
                          <span className={`px-4 py-2 rounded-full font-bold text-lg ${getEstoqueColor(produto.estoque || 0)}`}>
                            {getEstoqueIcon(produto.estoque || 0)} {produto.estoque || 0}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <p className="font-bold text-lg text-gray-900">
                          R$ {produto.preco.toFixed(2).replace('.', ',')}
                        </p>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Rodapé com total de resultados */}
        {produtosFiltrados.length > 0 && (
          <div className="mt-4 md:mt-6 text-center text-xs text-gray-500 md:text-sm md:text-gray-600">
            Mostrando <span className="font-semibold">{produtosFiltrados.length}</span> de{' '}
            <span className="font-semibold">{produtosComEstoque.length}</span> produtos
          </div>
        )}
      </div>

      {/* Tour Guiado */}
      <EstoqueTour
        isActive={showTour}
        onComplete={() => {
          setShowTour(false)
          if (revendaId) {
            localStorage.setItem(`estoque_tour_completed_${revendaId}`, 'true')
          }
          toast.success('Tour do Controle de Estoque concluído! 🎉')
        }}
        onSkip={() => {
          setShowTour(false)
          if (revendaId) {
            localStorage.setItem(`estoque_tour_completed_${revendaId}`, 'true')
          }
          toast.info('Tour cancelado')
        }}
      />
    </div>
  )
}

export default ControleEstoque
