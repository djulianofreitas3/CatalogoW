import React, { useState, useEffect } from 'react'
import { useProdutos } from '../hooks/useProdutos'
import { useRevendas } from '../hooks/useRevendas'
import {Package, Plus, Search, Filter, Edit, Trash2, Eye, Settings, LogOut, Palette, Copy, Check, Menu, X, Tag, PackageSearch, ArrowRight} from 'lucide-react'
import CreateProdutoModal from './CreateProdutoModal'
import CatalogoDigital from './CatalogoDigital'
import ConfiguracoesCatalogo from './ConfiguracoesCatalogo'
import EditProdutoModal from './EditProdutoModal'
import GerenciarColecoes from './GerenciarColecoes'
import GerenciarCategorias from './GerenciarCategorias'
import ControleEstoque from './ControleEstoque'
import TutorialOnboarding from './TutorialOnboarding'
import toast from 'react-hot-toast'

interface DashboardProProps {
  revendaId: string
  onLogout?: () => void
}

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
  createdAt: string
  updatedAt: string
}

const DashboardPro: React.FC<DashboardProProps> = ({ revendaId, onLogout }) => {
  const { produtos, loading, deleteProduto } = useProdutos({ revendaId })
  const { revendas, fetchRevendas, getRevendaById } = useRevendas()

  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  const [selectedProduto, setSelectedProduto] = useState<Produto | null>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  const [showPreview, setShowPreview] = useState(false)
  const [showConfiguracoes, setShowConfiguracoes] = useState(false)

  const [currentRevenda, setCurrentRevenda] = useState<any>(revendas.find(r => r._id === revendaId))

  const [linkCopied, setLinkCopied] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [showGerenciarColecoes, setShowGerenciarColecoes] = useState(false)
  const [showGerenciarCategorias, setShowGerenciarCategorias] = useState(false)
  const [showControleEstoque, setShowControleEstoque] = useState(false)
  const [showTutorial, setShowTutorial] = useState(false)
  const [startProductTour, setStartProductTour] = useState(false)
  const [showTutorialMenu, setShowTutorialMenu] = useState(false)
  const [showCatalogoTour, setShowCatalogoTour] = useState(false)
  const [startEstoqueTour, setStartEstoqueTour] = useState(false)
  const [startColecaoTour, setStartColecaoTour] = useState(false)

  // Atualizar revenda atual quando revendas mudam
  useEffect(() => {
    const revenda = revendas.find(r => r._id === revendaId)
    setCurrentRevenda(revenda)
  }, [revendas, revendaId])

  // Refresh automático dos dados da revenda
  useEffect(() => {
    if (revendaId) {
      fetchRevendas()
    }
  }, [revendaId, fetchRevendas])

  // Novo useEffect para controlar a exibição do tutorial
  useEffect(() => {
    const key = `tutorial_completed_${revendaId}`
    const done = localStorage.getItem(key)
    if (!done) setShowTutorial(true)
  }, [revendaId])

  // Função para abrir o modal de criação com tour ativo
  const handleOpenProductModalWithTour = () => {
    setStartProductTour(true)
    setShowCreateModal(true)
  }

  // Função para iniciar o tutorial de Criar Produto
  const handleStartProductTutorial = () => {
    setShowTutorialMenu(false)
    handleOpenProductModalWithTour()
  }

  // Função para iniciar o tutorial de Personalizar Catálogo
  const handleStartCatalogoTutorial = () => {
    setShowTutorialMenu(false)
    setShowConfiguracoes(true)
    setTimeout(() => {
      setShowCatalogoTour(true)
    }, 300)
  }

  // Função para iniciar o tutorial de Gerenciar Coleções
  const handleStartColecaoTutorial = () => {
    setShowTutorialMenu(false)
    setStartColecaoTour(true)
    setShowGerenciarColecoes(true)
  }

  // Função para iniciar o tutorial de Controle de Estoque
  const handleStartEstoqueTutorial = () => {
    setShowTutorialMenu(false)
    setStartEstoqueTour(true)
    setShowControleEstoque(true)
  }

  // Função para forçar atualização da revenda específica
  const refreshCurrentRevenda = async () => {
    try {
      const updatedRevenda = await getRevendaById(revendaId)
      if (updatedRevenda) {
        setCurrentRevenda(updatedRevenda)
        console.log('Revenda atualizada:', updatedRevenda)
      }
      // Também atualiza a lista completa
      await fetchRevendas()
    } catch (error) {
      console.error('Erro ao atualizar revenda:', error)
    }
  }

  // Função para copiar link público do catálogo
  const copyPublicLink = async () => {
    if (!currentRevenda) {
      toast.error('Revenda não encontrada')
      return
    }

    // Atualizar dados antes de gerar o link
    await refreshCurrentRevenda()

    // Gerar URL pública do catálogo
    const baseUrl = window.location.origin
    const publicUrl = `${baseUrl}/catalogo/${revendaId}`

    try {
      await navigator.clipboard.writeText(publicUrl)
      setLinkCopied(true)
      toast.success('Link do catálogo copiado!')

      setTimeout(() => {
        setLinkCopied(false)
      }, 2000)
    } catch (error) {
      // Fallback para browsers mais antigos
      const textArea = document.createElement('textarea')
      textArea.value = publicUrl
      document.body.appendChild(textArea)
      textArea.focus()
      textArea.select()

      try {
        document.execCommand('copy')
        setLinkCopied(true)
        toast.success('Link do catálogo copiado!')
        setTimeout(() => {
          setLinkCopied(false)
        }, 2000)
      } catch (fallbackError) {
        toast.error('Erro ao copiar link')
      }

      document.body.removeChild(textArea)
    }
  }

  // ✅ IMPORTANTE: deixar isso ANTES do generateCatalogHTML (porque ele usa essa função)
  const getDescricaoPreview = (html?: string) => {
    if (!html) return ''
    try {
      const doc = new DOMParser().parseFromString(html, 'text/html')
      return (doc.body.textContent || '').replace(/\s+/g, ' ').trim()
    } catch {
      return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
    }
  }

  // Função para abrir preview do catálogo em nova janela
  const openCatalogPreview = async () => {
    if (!currentRevenda) {
      toast.error('Revenda não encontrada')
      return
    }

    // Atualizar dados antes de abrir o preview
    await refreshCurrentRevenda()

    // Criar uma nova janela
    const newWindow = window.open('', '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes')

    if (!newWindow) {
      toast.error('Pop-up bloqueado. Permita pop-ups para este site.')
      return
    }

    // HTML básico para a nova janela
    const catalogHTML = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Preview - ${
          currentRevenda?.configuracoes?.catalogo?.nome_exibicao || currentRevenda?.nome
        }</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
          body { margin: 0; padding: 0; }
          .line-clamp-2 {
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
        </style>
      </head>
      <body>
        <div id="catalog-root">
          <div class="min-h-screen bg-gray-50 flex items-center justify-center">
            <div class="text-center">
              <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
              <p class="text-gray-600">Carregando preview do catálogo...</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `

    newWindow.document.write(catalogHTML)
    newWindow.document.close()

    // Simular o componente CatalogoDigital na nova janela
    setTimeout(() => {
      const catalogContent = generateCatalogHTML(currentRevenda, produtos)
      const root = newWindow.document.getElementById('catalog-root')
      if (root) root.innerHTML = catalogContent

      addCatalogFunctionality(newWindow)
      toast.success('Preview do catálogo aberto em nova aba!')
    }, 500)
  }

  // Função para gerar o HTML do catálogo
  const generateCatalogHTML = (revenda: any, produtosList: Produto[]) => {
    const config = revenda?.configuracoes?.catalogo
    const cores = revenda?.configuracoes?.cores

    const nomeExibicao = config?.nome_exibicao || revenda?.nome || 'Catálogo Digital'
    const descricao = config?.descricao || 'Os melhores produtos da cidade!'
    const imagemFundo =
      config?.imagem_fundo ||
      'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
    const corPrimaria = cores?.primaria || '#ef4444'
    const corSecundaria = cores?.secundaria || '#dc2626'
    const tema = config?.tema || 'claro'
    const logo = revenda?.configuracoes?.logo
    const telefone = config?.telefone_contato || revenda?.telefone || '(55) 11999-887766'
    const endereco = config?.endereco_contato || revenda?.endereco || 'Rua das Flores, 123 - Centro'

    const produtosDisponiveis = (produtosList || []).filter(p => p.disponivel !== false)

    return `
      <div class="${tema === 'escuro' ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen">
        <!-- Header -->
        <header class="${tema === 'escuro' ? 'bg-gray-800' : 'bg-white'} shadow-sm sticky top-0 z-40">
          <div class="max-w-7xl mx-auto px-4 py-4">
            <div class="flex items-center justify-between">
              <button onclick="window.close()" class="${
                tema === 'escuro' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
              } transition-colors flex items-center">
                ← Fechar Preview
              </button>

              <div class="flex items-center">
                ${
                  logo
                    ? `
                  <img src="${logo}" alt="${nomeExibicao}" class="w-12 h-12 rounded-full object-cover mr-4 border-2" style="border-color: ${corPrimaria}">
                `
                    : `
                  <div class="w-12 h-12 rounded-full flex items-center justify-center mr-4 text-white font-bold text-lg" style="background-color: ${corPrimaria}">
                    ${nomeExibicao.charAt(0).toUpperCase()}
                  </div>
                `
                }
                <div>
                  <h1 class="text-xl font-bold ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}">
                    ${nomeExibicao}
                  </h1>
                  <p class="text-sm ${tema === 'escuro' ? 'text-gray-300' : 'text-gray-600'}">
                    ${descricao}
                  </p>
                </div>
              </div>

              <div class="flex items-center space-x-3">
                <div class="flex items-center px-3 py-2 rounded-full text-sm font-medium ${
                  tema === 'escuro' ? 'bg-green-800 text-green-200' : 'bg-green-100 text-green-800'
                }">
                  <div class="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  Aberto agora
                </div>
                <button class="relative p-2 rounded-full transition-all hover:scale-110" style="background-color: ${corPrimaria}">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.68 4.32a1 1 0 001.36 1.36L10 16M7 13v4a2 2 0 002 2h4a2 2 0 002-2v-1"></path>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </header>

        <!-- Informações de Contato -->
        <div class="${tema === 'escuro' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b">
          <div class="max-w-7xl mx-auto px-4 py-3">
            <div class="flex items-center justify-center space-x-8 text-sm">
              <div class="flex items-center ${tema === 'escuro' ? 'text-gray-300' : 'text-gray-600'}">
                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12,6 12,12 16,14"></polyline>
                </svg>
                <span>Seg-Dom: 18h às 23h</span>
              </div>
              <div class="flex items-center ${tema === 'escuro' ? 'text-gray-300' : 'text-gray-600'}">
                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                </svg>
                <span>${telefone}</span>
              </div>
              <div class="flex items-center ${tema === 'escuro' ? 'text-gray-300' : 'text-gray-600'}">
                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                <span>${endereco}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Hero Banner -->
        <div class="relative h-64 bg-cover bg-center flex items-center justify-center" style="background-image: url(${imagemFundo})">
          <div class="absolute inset-0 bg-black/50"></div>
          <div class="relative text-center text-white z-10 max-w-4xl px-4">
            <h2 class="text-4xl md:text-5xl font-bold mb-4">${nomeExibicao}</h2>
            <p class="text-xl md:text-2xl opacity-90 mb-8">${descricao}</p>
            <button class="px-8 py-4 rounded-full text-white font-semibold text-lg transition-all hover:scale-105 shadow-lg" style="background-color: ${corPrimaria}">
              <svg class="w-6 h-6 inline mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.68 4.32a1 1 0 001.36 1.36L10 16M7 13v4a2 2 0 002 2h4a2 2 0 002-2v-1"></path>
              </svg>
              Explorar Produtos
            </button>
          </div>
        </div>

        <!-- Produtos -->
        <div class="max-w-7xl mx-auto px-4 py-8">
          <div class="mb-8">
            <h3 class="text-2xl font-bold ${tema === 'escuro' ? 'text-white' : 'text-gray-900'} mb-2">
              Nossos Produtos
            </h3>
            <p class="${tema === 'escuro' ? 'text-gray-300' : 'text-gray-600'}">
              ${produtosDisponiveis.length} produtos disponíveis
            </p>
          </div>

          ${
            produtosDisponiveis.length === 0
              ? `
            <div class="text-center py-16 ${tema === 'escuro' ? 'bg-gray-800' : 'bg-white'} rounded-2xl">
              <div class="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style="background-color: ${corPrimaria}20">
                <svg class="w-10 h-10" style="color: ${corPrimaria}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
                </svg>
              </div>
              <h3 class="text-xl font-semibold mb-3 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}">
                Nenhum produto disponível
              </h3>
              <p class="${tema === 'escuro' ? 'text-gray-400' : 'text-gray-600'}">
                Em breve novos produtos serão adicionados!
              </p>
            </div>
          `
              : `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              ${produtosDisponiveis
                .map(
                  produto => `
                <div class="${tema === 'escuro' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-2xl shadow-sm border overflow-hidden group hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
                  ${
                    produto.imagens && produto.imagens.length > 0
                      ? `
                    <div class="relative h-48 overflow-hidden">
                      <img src="${produto.imagens[0]}" alt="${produto.nome}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300">
                      <button class="absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center transition-all bg-white/90 text-gray-600 hover:bg-white">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                        </svg>
                      </button>
                    </div>
                  `
                      : ''
                  }
                  
                  <div class="p-6">
                    <div class="flex items-start justify-between mb-3">
                      <div class="flex-1">
                        <h3 class="text-lg font-semibold mb-2 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}">
                          ${produto.nome}
                        </h3>
                        <span class="px-3 py-1 text-xs font-medium rounded-full text-white" style="background-color: ${corSecundaria}">
                          ${produto.categoria}
                        </span>
                      </div>
                    </div>

                    ${
                      produto.descricao
                        ? `
                      <p class="text-sm mb-4 line-clamp-2 ${tema === 'escuro' ? 'text-gray-300' : 'text-gray-600'}">
                        ${getDescricaoPreview(produto.descricao)}
                      </p>
                    `
                        : ''
                    }

                    <div class="flex items-center justify-between">
                      <div>
                        <span class="text-2xl font-bold" style="color: ${corPrimaria}">
                          R$ ${produto.preco.toFixed(2).replace('.', ',')}
                        </span>
                        ${
                          produto.estoque !== undefined && produto.estoque < 10
                            ? `
                          <p class="text-xs mt-1 ${tema === 'escuro' ? 'text-orange-400' : 'text-orange-600'}">
                            Apenas ${produto.estoque} em estoque
                          </p>
                        `
                            : ''
                        }
                      </div>

                      <div class="flex space-x-2">
                        <button class="w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                          tema === 'escuro' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z"></path>
                          </svg>
                        </button>
                        <button class="px-4 py-2 rounded-full text-white font-semibold transition-all hover:scale-105" style="background-color: ${corPrimaria}">
                          <svg class="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-1.68 4.32a1 1 0 001.36 1.36L10 16M7 13v4a2 2 0 002 2h4a2 2 0 002-2v-1"></path>
                          </svg>
                          Comprar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>
          `
          }
        </div>

        <!-- Footer -->
        <footer class="${tema === 'escuro' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-t mt-16">
          <div class="max-w-7xl mx-auto px-4 py-8">
            <div class="flex flex-col md:flex-row items-center justify-between">
              <div class="flex items-center mb-4 md:mb-0">
                ${
                  logo
                    ? `
                  <img src="${logo}" alt="${nomeExibicao}" class="w-10 h-10 rounded-full object-cover mr-4 border-2" style="border-color: ${corPrimaria}">
                `
                    : `
                  <div class="w-10 h-10 rounded-full flex items-center justify-center mr-4 text-white font-bold" style="background-color: ${corPrimaria}">
                    ${nomeExibicao.charAt(0).toUpperCase()}
                  </div>
                `
                }
                <div>
                  <h4 class="font-bold ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}">
                    ${nomeExibicao}
                  </h4>
                  <p class="text-sm ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-600'}">
                    ${descricao}
                  </p>
                </div>
              </div>
              
              <div class="text-center md:text-right">
                <div class="text-sm mb-2 ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-600'} space-y-1">
                  <div class="flex items-center justify-center md:justify-end">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                    </svg>
                    <span>${telefone}</span>
                  </div>
                  <div class="flex items-center justify-center md:justify-end">
                    <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                      <circle cx="12" cy="10" r="3"></circle>
                    </svg>
                    <span>${endereco}</span>
                  </div>
                </div>
                <p class="text-xs ${tema === 'escuro' ? 'text-gray-500' : 'text-gray-500'}">
                  © 2024 ${nomeExibicao}. Todos os direitos reservados.
                </p>
              </div>
            </div>
          </div>
        </footer>
      </div>
    `
  }

  // Função para adicionar funcionalidades básicas ao catálogo
  const addCatalogFunctionality = (windowRef: Window) => {
    windowRef.document.title = `Preview - ${
      currentRevenda?.configuracoes?.catalogo?.nome_exibicao || currentRevenda?.nome
    }`
  }

  const filteredProdutos = produtos.filter((produto: Produto) => {
    const matchesSearch =
      produto.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getDescricaoPreview(produto.descricao).toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = !categoryFilter || produto.categoria === categoryFilter
    return matchesSearch && matchesCategory
  })

  const categories = Array.from(new Set(produtos.map((p: Produto) => p.categoria))).filter(Boolean)

  const handleEditProduto = (produto: Produto) => {
    setSelectedProduto(produto)
    setShowEditModal(true)
  }

  const handleDeleteProduto = (produto: Produto) => {
    setSelectedProduto(produto)
    setShowDeleteModal(true)
  }

  const confirmDelete = async () => {
    if (selectedProduto) {
      try {
        await deleteProduto(selectedProduto._id)
        setShowDeleteModal(false)
        setSelectedProduto(null)
      } catch (error) {
        console.error('Erro ao excluir produto:', error)
      }
    }
  }

  const handleConfigSave = async () => {
    await refreshCurrentRevenda()
    setShowConfiguracoes(false)
  }

  // Se está mostrando o preview do catálogo
  if (showPreview) {
    return (
      <CatalogoDigital
        revenda={currentRevenda}
        produtos={produtos}
        onBack={() => setShowPreview(false)}
      />
    )
  }

  // Se está mostrando as configurações
  if (showConfiguracoes) {
    return (
      <ConfiguracoesCatalogo
        revenda={currentRevenda}
        onBack={() => {
          setShowConfiguracoes(false)
          setShowCatalogoTour(false)
        }}
        onSave={handleConfigSave}
        activeTour={showCatalogoTour}
        onTourComplete={() => {
          setShowCatalogoTour(false)
          toast.success('Tutorial concluído!')
        }}
        onTourSkip={() => {
          setShowCatalogoTour(false)
          toast.info('Tutorial cancelado')
        }}
      />
    )
  }

  // Se está mostrando o controle de estoque
  if (showControleEstoque) {
    return (
      <ControleEstoque
        produtos={produtos}
        onBack={() => {
          setShowControleEstoque(false)
          setStartEstoqueTour(false)
        }}
        revendaId={revendaId}
        startTour={startEstoqueTour}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 fixed lg:relative z-50 w-80 lg:w-80 w-full h-full bg-white shadow-xl border-r border-gray-200 transition-transform duration-300 ease-in-out overflow-y-auto`}
      >
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="p-4 lg:p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Package className="w-7 h-7 lg:w-8 lg:h-8 text-indigo-600 mr-2 lg:mr-3 flex-shrink-0" />
                <div className="min-w-0">
                  <h1 className="text-base lg:text-xl font-bold text-gray-900 truncate">
                    {currentRevenda?.configuracoes?.catalogo?.nome_exibicao ||
                      currentRevenda?.nome ||
                      'Dashboard Pro'}
                  </h1>
                  <p className="text-xs lg:text-sm text-gray-500">Gestão de Produtos</p>
                </div>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Sidebar Actions */}
          <div className="flex-1 p-4 lg:p-6 space-y-3 lg:space-y-4">
            <h3 className="text-xs lg:text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3 lg:mb-4">
              Ações do Catálogo
            </h3>

            {/* Copiar Link */}
            <button
              id="tutorial-copiar-link"
              onClick={copyPublicLink}
              className="w-full flex items-center p-3 lg:p-4 bg-green-50 text-green-700 rounded-xl hover:bg-green-100 transition-colors border border-green-200 active:scale-95"
            >
              {linkCopied ? (
                <Check className="w-5 h-5 lg:w-5 lg:h-5 mr-2 lg:mr-3 flex-shrink-0" />
              ) : (
                <Copy className="w-5 h-5 lg:w-5 lg:h-5 mr-2 lg:mr-3 flex-shrink-0" />
              )}
              <div className="text-left flex-1 min-w-0">
                <div className="font-semibold text-sm lg:text-base">
                  {linkCopied ? 'Link Copiado!' : 'Copiar Link'}
                </div>
                <div className="text-xs opacity-75 truncate">Link público do catálogo</div>
              </div>
            </button>

            {/* (Opcional) Botão de preview em nova aba - se você quiser usar */}
            {/* 
            <button
              onClick={openCatalogPreview}
              className="w-full flex items-center p-3 lg:p-4 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-colors border border-blue-200 active:scale-95"
            >
              <Eye className="w-5 h-5 lg:w-5 lg:h-5 mr-2 lg:mr-3 flex-shrink-0" />
              <div className="text-left flex-1 min-w-0">
                <div className="font-semibold text-sm lg:text-base">Abrir Preview</div>
                <div className="text-xs opacity-75 truncate">Ver catálogo em nova aba</div>
              </div>
            </button>
            */}

            {/* Personalizar Catálogo */}
            <button
              id="tutorial-personalizar"
              onClick={() => {
                setShowConfiguracoes(true)
                setSidebarOpen(false)
              }}
              className="w-full flex items-center p-3 lg:p-4 bg-orange-50 text-orange-700 rounded-xl hover:bg-orange-100 transition-colors border border-orange-200 active:scale-95"
            >
              <Palette className="w-5 h-5 lg:w-5 lg:h-5 mr-2 lg:mr-3 flex-shrink-0" />
              <div className="text-left flex-1 min-w-0">
                <div className="font-semibold text-sm lg:text-base">Personalizar Catálogo</div>
                <div className="text-xs opacity-75 truncate">Cores, temas e layout</div>
              </div>
            </button>

            {/* Gerenciar Coleções - Só aparece se layout NÃO for cotidiano */}
            {currentRevenda?.configuracoes?.catalogo?.layout_tipo !== 'cotidiano' && (
              <button
                id="btn-gerenciar-colecoes"
                onClick={() => {
                setShowGerenciarColecoes(true)
                setSidebarOpen(false)
              }}
                className="w-full flex items-center p-3 lg:p-4 bg-pink-50 text-pink-700 rounded-xl hover:bg-pink-100 transition-colors border border-pink-200 active:scale-95"
              >
                <Tag className="w-5 h-5 lg:w-5 lg:h-5 mr-2 lg:mr-3 flex-shrink-0" />
                <div className="text-left flex-1 min-w-0">
                  <div className="font-semibold text-sm lg:text-base">Gerenciar Coleções</div>
                  <div className="text-xs opacity-75 truncate">Criar e organizar coleções</div>
                </div>
              </button>
            )}

            {/* Novo Produto */}
            <button
              id="btn-novo-produto"
              onClick={() => {
                setShowCreateModal(true)
                setSidebarOpen(false)
              }}
              className="w-full flex items-center p-3 lg:p-4 bg-indigo-50 text-indigo-700 rounded-xl hover:bg-indigo-100 transition-colors border border-indigo-200 active:scale-95"
            >
              <Plus className="w-5 h-5 lg:w-5 lg:h-5 mr-2 lg:mr-3 flex-shrink-0" />
              <div className="text-left flex-1 min-w-0">
                <div className="font-semibold text-sm lg:text-base">Novo Produto</div>
                <div className="text-xs opacity-75 truncate">Adicionar ao catálogo</div>
              </div>
            </button>

            {/* Controle de Estoque */}
            <button
              id="btn-estoque"
              onClick={() => {
                setShowControleEstoque(true)
                setSidebarOpen(false)
              }}
              className="w-full flex items-center p-3 lg:p-4 bg-purple-50 text-purple-700 rounded-xl hover:bg-purple-100 transition-colors border border-purple-200 active:scale-95"
            >
              <PackageSearch className="w-5 h-5 lg:w-5 lg:h-5 mr-2 lg:mr-3 flex-shrink-0" />
              <div className="text-left flex-1 min-w-0">
                <div className="font-semibold text-sm lg:text-base">Controle de Estoque</div>
                <div className="text-xs opacity-75 truncate">Gerencie o estoque</div>
              </div>
            </button>

            {/* Botão Tutorial */}
            <button
              id="btn-tutorial"
              onClick={() => {
                setShowTutorialMenu(true)
                setSidebarOpen(false)
              }}
              className="w-full flex items-center p-3 lg:p-4 bg-blue-50 text-blue-700 rounded-xl hover:bg-blue-100 transition-colors border border-blue-200 active:scale-95"
            >
              <Eye className="w-5 h-5 lg:w-5 lg:h-5 mr-2 lg:mr-3 flex-shrink-0" />
              <div className="text-left flex-1 min-w-0">
                <div className="font-semibold text-sm lg:text-base">Tutorial</div>
                <div className="text-xs opacity-75 truncate">Rever o tour guiado</div>
              </div>
            </button>

            <div className="border-t border-gray-200 pt-3 lg:pt-4 mt-4 lg:mt-6">
              <h3 className="text-xs lg:text-sm font-semibold text-gray-700 uppercase tracking-wide mb-3 lg:mb-4">
                Estatísticas
              </h3>

              {/* Stats Cards */}
              <div className="space-y-2 lg:space-y-3">
                <div className="bg-blue-50 rounded-xl p-3 lg:p-4 border border-blue-200">
                  <div className="flex items-center">
                    <div className="p-1.5 lg:p-2 bg-blue-100 rounded-lg flex-shrink-0">
                      <Package className="w-4 h-4 lg:w-4 lg:h-4 text-blue-600" />
                    </div>
                    <div className="ml-2 lg:ml-3 flex-1 min-w-0">
                      <p className="text-xs font-medium text-blue-600">Total Produtos</p>
                      <p className="text-base lg:text-lg font-bold text-blue-900">{produtos.length}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 rounded-xl p-3 lg:p-4 border border-green-200">
                  <div className="flex items-center">
                    <div className="p-1.5 lg:p-2 bg-green-100 rounded-lg flex-shrink-0">
                      <Eye className="w-4 h-4 lg:w-4 lg:h-4 text-green-600" />
                    </div>
                    <div className="ml-2 lg:ml-3 flex-1 min-w-0">
                      <p className="text-xs font-medium text-green-600">Disponíveis</p>
                      <p className="text-base lg:text-lg font-bold text-green-900">
                        {produtos.filter((p: Produto) => p.disponivel !== false).length}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-50 rounded-xl p-3 lg:p-4 border border-yellow-200">
                  <div className="flex items-center">
                    <div className="p-1.5 lg:p-2 bg-yellow-100 rounded-lg flex-shrink-0">
                      <Filter className="w-4 h-4 lg:w-4 lg:h-4 text-yellow-600" />
                    </div>
                    <div className="ml-2 lg:ml-3 flex-1 min-w-0">
                      <p className="text-xs font-medium text-yellow-600">Categorias</p>
                      <p className="text-base lg:text-lg font-bold text-yellow-900">{categories.length}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-purple-50 rounded-xl p-3 lg:p-4 border border-purple-200">
                  <div className="flex items-center">
                    <div className="p-1.5 lg:p-2 bg-purple-100 rounded-lg flex-shrink-0">
                      <Settings className="w-4 h-4 lg:w-4 lg:h-4 text-purple-600" />
                    </div>
                    <div className="ml-2 lg:ml-3 flex-1 min-w-0">
                      <p className="text-xs font-medium text-purple-600">Valor Médio</p>
                      <p className="text-base lg:text-lg font-bold text-purple-900">
                        R${' '}
                        {produtos.length > 0
                          ? (produtos.reduce((sum: number, p: Produto) => sum + p.preco, 0) / produtos.length)
                              .toFixed(2)
                              .replace('.', ',')
                          : '0,00'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Footer */}
          {onLogout && (
            <div className="p-6 border-t border-gray-200">
              <button
                onClick={onLogout}
                className="w-full flex items-center justify-center px-4 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <LogOut className="w-5 h-5 mr-2" />
                Sair
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Overlay para mobile */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Mobile Header */}
        <header className="lg:hidden bg-white shadow-sm border-b px-4 py-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center">
              <Package className="w-6 h-6 text-indigo-600 mr-2" />
              <h1 className="text-lg font-bold text-gray-900">Dashboard Pro</h1>
            </div>
            <div className="w-10"></div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-6">
          {/* Filters */}
          <div className="bg-white rounded-xl p-6 shadow-sm mb-8">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar produtos..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="md:w-64">
                <select
                  value={categoryFilter}
                  onChange={e => setCategoryFilter(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">Todas as categorias</option>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : filteredProdutos.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl">
              <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {produtos.length === 0 ? 'Nenhum produto cadastrado' : 'Nenhum produto encontrado'}
              </h3>
              <p className="text-gray-500 mb-6">
                {produtos.length === 0
                  ? 'Comece criando seu primeiro produto'
                  : 'Tente ajustar os filtros ou termos de busca'}
              </p>
              {produtos.length === 0 && (
                <button
                  id="btn-novo-produto"
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Criar Primeiro Produto
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-6">
              {filteredProdutos.map(produto => (
                <div
                  key={produto._id}
                  className="bg-white rounded-lg md:rounded-xl shadow-sm border border-gray-200 overflow-hidden"
                >
                  {produto.imagens && produto.imagens.length > 0 && (
                    <img
                      src={produto.imagens[0]}
                      alt={produto.nome}
                      className="w-full h-32 md:h-48 object-cover"
                    />
                  )}

                  <div className="p-3 md:p-6">
                    <div className="flex items-start justify-between mb-2 gap-2">
                      <h3 className="text-sm md:text-lg font-semibold text-gray-900 line-clamp-2 flex-1">
                        {produto.nome}
                      </h3>
                      <span
                        className={`px-1.5 md:px-2 py-0.5 md:py-1 text-[10px] md:text-xs font-medium rounded-full whitespace-nowrap flex-shrink-0 ${
                          produto.disponivel !== false
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {produto.disponivel !== false ? 'Disponível' : 'Indisponível'}
                      </span>
                    </div>

                    {produto.descricao && (
                      <p className="text-xs md:text-sm text-gray-600 mb-2 md:mb-3 hidden md:block max-h-16 overflow-hidden">
                        {getDescricaoPreview(produto.descricao)}
                      </p>
                    )}

                    <div className="space-y-1 md:space-y-2 mb-3 md:mb-4">
                      <div className="flex justify-between text-xs md:text-sm">
                        <span className="text-gray-500 hidden md:inline">Preço:</span>
                        <span className="font-semibold md:font-medium text-green-600 text-sm md:text-base">
                          R$ {produto.preco.toFixed(2).replace('.', ',')}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs md:text-sm">
                        <span className="text-gray-500 hidden md:inline">Categoria:</span>
                        <span className="font-medium text-[11px] md:text-sm truncate">{produto.categoria}</span>
                      </div>
                      {produto.estoque !== undefined && (
                        <div className="flex justify-between text-xs md:text-sm">
                          <span className="text-gray-500 hidden md:inline">Estoque:</span>
                          <span className="font-medium text-[11px] md:text-sm">{produto.estoque}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
                      <button
                        onClick={() => handleEditProduto(produto)}
                        className="flex-1 flex items-center justify-center px-2 md:px-3 py-2 bg-indigo-600 text-white text-xs md:text-sm rounded-lg hover:bg-indigo-700 transition-colors active:scale-95"
                      >
                        <Edit className="w-3 h-3 md:w-4 md:h-4 mr-1 md:mr-2" />
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteProduto(produto)}
                        className="md:flex-initial flex items-center justify-center px-2 md:px-3 py-2 bg-red-100 text-red-700 text-xs md:text-sm rounded-lg hover:bg-red-200 transition-colors active:scale-95"
                      >
                        <Trash2 className="w-3 h-3 md:w-4 md:h-4 md:mr-0" />
                        <span className="ml-1 md:hidden">Excluir</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Create Product Modal */}
      {showCreateModal && (
        <CreateProdutoModal
          revendaId={revendaId}
          revenda={currentRevenda}
          onClose={() => {
            setShowCreateModal(false)
            setStartProductTour(false)
          }}
          onSuccess={() => {
            setShowCreateModal(false)
            setStartProductTour(false)
          }}
          startTour={startProductTour}
        />
      )}

      {/* Edit Product Modal */}
      {showEditModal && selectedProduto && (
        <EditProdutoModal
          produto={selectedProduto}
          revenda={currentRevenda}
          onClose={() => {
            setShowEditModal(false)
            setSelectedProduto(null)
          }}
          onSuccess={() => {
            setShowEditModal(false)
            setSelectedProduto(null)
            refreshCurrentRevenda()
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedProduto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Excluir Produto</h3>
              <p className="text-gray-600 mb-6">
                Tem certeza que deseja excluir o produto <strong>"{selectedProduto.nome}"</strong>? Esta ação não
                pode ser desfeita.
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowDeleteModal(false)
                    setSelectedProduto(null)
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Excluir
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Gerenciar Coleções Modal */}
      {showGerenciarColecoes && (
        <GerenciarColecoes
          isOpen={showGerenciarColecoes}
          onClose={() => {
            setShowGerenciarColecoes(false)
            setStartColecaoTour(false)
          }}
          revendaId={revendaId}
          startTour={startColecaoTour}
        />
      )}

      {/* Gerenciar Categorias Modal */}
      {showGerenciarCategorias && (
        <GerenciarCategorias
          isOpen={showGerenciarCategorias}
          onClose={() => setShowGerenciarCategorias(false)}
          revendaId={revendaId}
        />
      )}

      {/* Tutorial Onboarding */}
      {showTutorial && (
        <TutorialOnboarding
          revendaId={revendaId}
          onComplete={() => setShowTutorial(false)}
          onRequestOpenSidebar={() => setSidebarOpen(true)} // ✅ ESSENCIAL NO MOBILE
          onRequestCreateProduct={handleOpenProductModalWithTour} // ✅ abre modal com tour
        />
      )}

      {/* Modal de Seleção de Tutorial */}
      {showTutorialMenu && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 animate-fadeIn">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Eye className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Escolha o Tutorial</h3>
              <p className="text-gray-600">
                Selecione qual tutorial guiado você deseja visualizar
              </p>
            </div>

            <div className="space-y-3">
              {/* Opção 1: Tutorial de Criar Produto */}
              <button
                onClick={handleStartProductTutorial}
                className="w-full flex items-center p-4 bg-indigo-50 text-indigo-700 rounded-xl hover:bg-indigo-100 transition-all border-2 border-indigo-200 hover:border-indigo-300 active:scale-95"
              >
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
                  <Plus className="w-6 h-6 text-indigo-600" />
                </div>
                <div className="text-left flex-1">
                  <div className="font-bold text-base mb-1">Criar Produto</div>
                  <div className="text-sm opacity-75">Aprenda a adicionar produtos ao catálogo passo a passo</div>
                </div>
                <ArrowRight className="w-5 h-5 flex-shrink-0 ml-2" />
              </button>

              {/* Opção 2: Tutorial de Personalizar Catálogo */}
              <button
                onClick={handleStartCatalogoTutorial}
                className="w-full flex items-center p-4 bg-orange-50 text-orange-700 rounded-xl hover:bg-orange-100 transition-all border-2 border-orange-200 hover:border-orange-300 active:scale-95"
              >
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
                  <Palette className="w-6 h-6 text-orange-600" />
                </div>
                <div className="text-left flex-1">
                  <div className="font-bold text-base mb-1">Personalizar Catálogo</div>
                  <div className="text-sm opacity-75">Descubra como customizar cores, layout e aparência</div>
                </div>
                <ArrowRight className="w-5 h-5 flex-shrink-0 ml-2" />
              </button>

              {/* Opção 3: Tutorial de Gerenciar Coleções */}
              <button
                onClick={handleStartColecaoTutorial}
                className="w-full flex items-center p-4 bg-purple-50 text-purple-700 rounded-xl hover:bg-purple-100 transition-all border-2 border-purple-200 hover:border-purple-300 active:scale-95"
              >
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
                  <Tag className="w-6 h-6 text-purple-600" />
                </div>
                <div className="text-left flex-1">
                  <div className="font-bold text-base mb-1">Gerenciar Coleções</div>
                  <div className="text-sm opacity-75">Aprenda a criar e organizar coleções de produtos</div>
                </div>
                <ArrowRight className="w-5 h-5 flex-shrink-0 ml-2" />
              </button>

              {/* Opção 4: Tutorial de Controle de Estoque */}
              <button
                onClick={handleStartEstoqueTutorial}
                className="w-full flex items-center p-4 bg-green-50 text-green-700 rounded-xl hover:bg-green-100 transition-all border-2 border-green-200 hover:border-green-300 active:scale-95"
              >
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
                  <PackageSearch className="w-6 h-6 text-green-600" />
                </div>
                <div className="text-left flex-1">
                  <div className="font-bold text-base mb-1">Controle de Estoque</div>
                  <div className="text-sm opacity-75">Aprenda a gerenciar e monitorar o estoque dos produtos</div>
                </div>
                <ArrowRight className="w-5 h-5 flex-shrink-0 ml-2" />
              </button>
            </div>

            <button
              onClick={() => setShowTutorialMenu(false)}
              className="w-full mt-4 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DashboardPro