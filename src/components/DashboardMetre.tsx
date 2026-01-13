import React, { useState } from 'react'
import { useRevendas } from '../hooks/useRevendas'
import { useProdutos } from '../hooks/useProdutos'
import {Crown, Plus, Store, Users, TrendingUp, DollarSign, Search, Filter, Eye, LogOut, Edit, Trash2, X, } from 'lucide-react'
import CreateRevendaModal from './CreateRevendaModal'
import RevendaInfoModal from './RevendaInfoModal'
import EditRevendaModal from './EditRevendaModal'

interface DashboardMetreProps {
  onLogout?: () => void
}

interface Revenda {
  _id: string
  nome: string
  email: string
  senha: string
  telefone?: string
  endereco?: string
  valor_mensalidade?: number
  status: 'ativa' | 'inativa' | 'suspensa'
  owner_id: string
  configuracoes?: {
    logo?: string
    cores?: {
      primaria?: string
      secundaria?: string
    }
    catalogo_publico?: boolean
  }
  createdAt: string
  updatedAt: string
}

const DashboardMetre: React.FC<DashboardMetreProps> = ({ onLogout }) => {
  const { revendas, loading, deleteRevenda } = useRevendas()
  const { produtos } = useProdutos()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [selectedRevenda, setSelectedRevenda] = useState<Revenda | null>(null)
  const [editingRevenda, setEditingRevenda] = useState<Revenda | null>(null)
  const [deletingRevenda, setDeletingRevenda] = useState<Revenda | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const filteredRevendas = revendas.filter((revenda) => {
    const matchesSearch =
      revenda.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      revenda.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = !statusFilter || revenda.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ativa':
        return 'bg-green-100 text-green-800'
      case 'inativa':
        return 'bg-red-100 text-red-800'
      case 'suspensa':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const handleViewRevenda = (revenda: Revenda) => setSelectedRevenda(revenda)
  const handleEditRevenda = (revenda: Revenda) => setEditingRevenda(revenda)
  const handleDeleteRevenda = (revenda: Revenda) => setDeletingRevenda(revenda)

  const confirmDelete = async () => {
    if (!deletingRevenda) return
    try {
      await deleteRevenda(deletingRevenda._id)
      setDeletingRevenda(null)
    } catch (error) {
      console.error('Erro ao excluir revenda:', error)
    }
  }

  const getProdutosCount = (revendaId: string) => {
    return produtos.filter((p) => p.revenda_id === revendaId).length
  }

  const getTotalMensalidades = () => {
    return revendas.reduce((total, revenda) => total + (revenda.valor_mensalidade || 0), 0)
  }

  const totalRevendas = revendas.length
  const ativas = revendas.filter((r) => r.status === 'ativa').length
  const totalProdutos = produtos.length
  const totalValor = getTotalMensalidades().toLocaleString('pt-BR', { minimumFractionDigits: 2 })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Crown className="w-8 h-8 text-indigo-600 mr-3" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-sm text-gray-500">Gestão de Revendas</p>
              </div>
            </div>

            <div className="flex items-center space-x-2 md:space-x-4">
              {/* Desktop: botão normal */}
              <button
                onClick={() => setShowCreateModal(true)}
                className="hidden md:flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Plus className="w-5 h-5 mr-2" />
                Nova Revenda
              </button>

              {onLogout && (
                <button
                  onClick={onLogout}
                  className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  aria-label="Sair"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        {/* Stats - mobile 2x2, desktop 4 col */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-6 md:mb-8">
          {/* Total Revendas */}
          <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-xl">
                <Store className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs md:text-sm font-medium text-gray-600">Revendas</p>
                <p className="text-xl md:text-2xl font-bold text-gray-900">{totalRevendas}</p>
              </div>
            </div>
          </div>

          {/* Ativas */}
          <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-xl">
                <Users className="w-5 h-5 md:w-6 md:h-6 text-green-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs md:text-sm font-medium text-gray-600">Ativas</p>
                <p className="text-xl md:text-2xl font-bold text-gray-900">{ativas}</p>
              </div>
            </div>
          </div>

          {/* Produtos */}
          <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-xl">
                <TrendingUp className="w-5 h-5 md:w-6 md:h-6 text-yellow-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs md:text-sm font-medium text-gray-600">Produtos</p>
                <p className="text-xl md:text-2xl font-bold text-gray-900">{totalProdutos}</p>
              </div>
            </div>
          </div>

          {/* Valor Total - leve destaque */}
          <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-indigo-100">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-purple-100 rounded-xl">
                <DollarSign className="w-5 h-5 md:w-6 md:h-6 text-purple-600" />
              </div>
              <div className="min-w-0">
                <p className="text-xs md:text-sm font-medium text-gray-600">Valor Total</p>
                <p className="text-base md:text-2xl font-bold text-gray-900 leading-snug">
                  R$ {totalValor}
                </p>
                <p className="hidden md:block text-xs text-gray-500 mt-1">Mensalidades totais</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters - mobile compacto + modal */}
        <div className="bg-white rounded-2xl p-4 md:p-6 shadow-sm mb-6 md:mb-8">
          <div className="flex flex-col md:flex-row gap-3 md:gap-4">
            {/* Search + mobile filter button */}
            <div className="flex-1">
              <div className="relative flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar revendas..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                {/* Mobile: botão filtro */}
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="md:hidden inline-flex items-center justify-center w-12 h-12 rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-50"
                  aria-label="Filtros"
                  title="Filtros"
                >
                  <Filter className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Desktop: select status normal */}
            <div className="hidden md:block md:w-64">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Todos os status</option>
                <option value="ativa">Ativa</option>
                <option value="inativa">Inativa</option>
                <option value="suspensa">Suspensa</option>
              </select>
            </div>
          </div>
        </div>

        {/* Revendas */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : filteredRevendas.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl">
            <Store className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {revendas.length === 0 ? 'Nenhuma revenda cadastrada' : 'Nenhuma revenda encontrada'}
            </h3>
            <p className="text-gray-500 mb-6">
              {revendas.length === 0 ? 'Comece criando sua primeira revenda' : 'Tente ajustar os filtros ou termos de busca'}
            </p>

            {revendas.length === 0 && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
              >
                <Plus className="w-5 h-5 mr-2" />
                Criar Primeira Revenda
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {filteredRevendas.map((revenda) => (
              <div key={revenda._id} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 md:p-6">
                <div className="flex items-start justify-between mb-3 md:mb-4">
                  <div className="flex items-center min-w-0">
                    <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center shrink-0">
                      <Store className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div className="ml-3 min-w-0">
                      <h3 className="text-base md:text-lg font-semibold text-gray-900 truncate">
                        {revenda.nome}
                      </h3>
                      <p className="text-sm text-gray-500 truncate">{revenda.email}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(revenda.status)}`}>
                    {revenda.status}
                  </span>
                </div>

                <div className="text-sm text-gray-700 mb-3 md:mb-4">
                  <span className="text-gray-500">Produtos:</span>{' '}
                  <span className="font-semibold">{getProdutosCount(revenda._id)}</span>
                  <span className="text-gray-400"> • </span>
                  <span className="text-gray-500">Criada em:</span>{' '}
                  <span className="font-semibold">
                    {new Date(revenda.createdAt).toLocaleDateString('pt-BR')}
                  </span>
                </div>

                {/* Actions: mobile em linha (como SaaS), desktop mantém botão grande + ícones */}
                <div className="md:hidden">
                  <div className="flex items-center justify-between border border-gray-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => handleViewRevenda(revenda)}
                      className="flex-1 flex items-center justify-center gap-2 py-3 text-indigo-700 hover:bg-indigo-50 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      <span className="text-sm font-medium">Ver</span>
                    </button>
                    <div className="w-px bg-gray-200" />
                    <button
                      onClick={() => handleEditRevenda(revenda)}
                      className="flex-1 flex items-center justify-center gap-2 py-3 text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      <span className="text-sm font-medium">Editar</span>
                    </button>
                    <div className="w-px bg-gray-200" />
                    <button
                      onClick={() => handleDeleteRevenda(revenda)}
                      className="flex-1 flex items-center justify-center gap-2 py-3 text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span className="text-sm font-medium">Excluir</span>
                    </button>
                  </div>
                </div>

                <div className="hidden md:flex space-x-2">
                  <button
                    onClick={() => handleViewRevenda(revenda)}
                    className="flex-1 flex items-center justify-center px-3 py-2 bg-indigo-600 text-white text-sm rounded-xl hover:bg-indigo-700 transition-colors"
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Ver Informações
                  </button>
                  <button
                    onClick={() => handleEditRevenda(revenda)}
                    className="flex items-center justify-center px-3 py-2 bg-blue-100 text-blue-700 text-sm rounded-xl hover:bg-blue-200 transition-colors"
                    title="Editar Revenda"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteRevenda(revenda)}
                    className="flex items-center justify-center px-3 py-2 bg-red-100 text-red-700 text-sm rounded-xl hover:bg-red-200 transition-colors"
                    title="Excluir Revenda"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Mobile FAB - só no celular */}
      <button
        onClick={() => setShowCreateModal(true)}
        className="md:hidden fixed bottom-6 right-6 w-14 h-14 rounded-full bg-indigo-600 text-white shadow-lg hover:bg-indigo-700 active:scale-95 transition"
        aria-label="Nova Revenda"
        title="Nova Revenda"
      >
        <Plus className="w-6 h-6 mx-auto" />
      </button>

      {/* Mobile Filters Bottom Sheet */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="absolute left-0 right-0 bottom-0 bg-white rounded-t-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Filtros</h3>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="w-10 h-10 rounded-xl hover:bg-gray-100 flex items-center justify-center"
                aria-label="Fechar"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">Todos</option>
                  <option value="ativa">Ativa</option>
                  <option value="inativa">Inativa</option>
                  <option value="suspensa">Suspensa</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    setStatusFilter('')
                    setMobileFiltersOpen(false)
                  }}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50"
                >
                  Limpar
                </button>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
                >
                  Aplicar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Revenda Modal */}
      {showCreateModal && (
        <CreateRevendaModal onClose={() => setShowCreateModal(false)} onSuccess={() => setShowCreateModal(false)} />
      )}

      {/* Revenda Info Modal */}
      {selectedRevenda && <RevendaInfoModal revenda={selectedRevenda} onClose={() => setSelectedRevenda(null)} />}

      {/* Edit Revenda Modal */}
      {editingRevenda && (
        <EditRevendaModal
          revenda={editingRevenda}
          onClose={() => setEditingRevenda(null)}
          onSuccess={() => setEditingRevenda(null)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingRevenda && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Excluir Revenda</h3>
              <p className="text-gray-600 mb-6">
                Tem certeza que deseja excluir a revenda <strong>{deletingRevenda.nome}</strong>?
                Esta ação não pode ser desfeita e todos os produtos associados também serão removidos.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => setDeletingRevenda(null)}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Excluir
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DashboardMetre
