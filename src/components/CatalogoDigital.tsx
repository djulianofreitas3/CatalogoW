import React, { useState, useEffect } from 'react'
import {Search, Filter, ShoppingCart, Heart, Share2, Clock, Phone, MapPin, Flame, Star, Tag, Sparkles, Gift, TrendingUp, Zap, Crown, Award} from 'lucide-react'
import CarrinhoModal from './CarrinhoModal'
import CheckoutModal from './CheckoutModal'
import ProdutoDetalhesModal from './ProdutoDetalhesModal'
import LayoutPadrao from './LayoutPadrao'
import LayoutConvencional from './LayoutConvencional'
import LayoutCotidiano from './LayoutCotidiano'
import { useProdutos } from '../hooks/useProdutos'
import { useColecoes } from '../hooks/useColecoes'
import { useCategorias } from '../hooks/useCategorias'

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

interface CartItem {
  id: string
  nome: string
  preco: number
  quantidade: number
  imagem?: string
  variacoes?: Record<string, string>
}

interface Revenda {
  _id: string
  nome: string
  email: string
  telefone?: string
  endereco?: string
  configuracoes?: {
    logo?: string
    cores?: {
      primaria?: string
      secundaria?: string
    }
    catalogo_publico?: boolean
    catalogo?: {
      layout_tipo?: 'padrao' | 'convencional' | 'cotidiano'
      nome_exibicao?: string
      descricao?: string
      imagem_fundo?: string
      tema?: 'claro' | 'escuro'
      layout?: 'grid' | 'lista'
      telefone_contato?: string
      endereco_contato?: string
      fundo_header?: {
        tipo?: 'cor' | 'gradiente'
        cor?: string
        gradiente?: {
          cor1?: string
          cor2?: string
          direcao?: 'horizontal' | 'vertical' | 'diagonal'
        }
        cor_icones?: string
        telefone?: string
        endereco?: string
        horario?: string
      }
      fundo_footer?: {
        tipo?: 'cor' | 'gradiente'
        cor?: string
        gradiente?: {
          cor1?: string
          cor2?: string
          direcao?: 'horizontal' | 'vertical' | 'diagonal'
        }
        cor_icones?: string
        telefone?: string
        endereco?: string
      }
    }
  }
}

interface CatalogoDigitalProps {
  revenda?: Revenda
  produtos?: Produto[] // Tornamos opcional para usar o hook
  onBack: () => void
}

const CatalogoDigital: React.FC<CatalogoDigitalProps> = ({ revenda, produtos: produtosProp, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedColecao, setSelectedColecao] = useState<string | null>(null)
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [showCarrinho, setShowCarrinho] = useState(false)
  const [showCheckout, setShowCheckout] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [selectedProduto, setSelectedProduto] = useState<Produto | null>(null)
  const [showProdutoModal, setShowProdutoModal] = useState(false)
  const [showShareToast, setShowShareToast] = useState(false)
  const [shareToastProduct, setShareToastProduct] = useState('')
  const [flyingImage, setFlyingImage] = useState<{ src: string; startX: number; startY: number } | null>(null)
  const [cartBadgePulse, setCartBadgePulse] = useState(false)

  // Usar hook para buscar produtos filtrados por revenda
  const { produtos: produtosHook, loading } = useProdutos({ 
    revendaId: revenda?._id 
  })

  // Buscar coleções da revenda
  const { colecoes } = useColecoes({ revendaId: revenda?._id })

  // Usar produtos do hook se não foram passados via props
  const produtos = produtosProp || produtosHook

  // Mapeamento de ícones não é mais necessário - usando imagens

  // Configurações do catálogo com fallbacks
  const config = revenda?.configuracoes?.catalogo
  const cores = revenda?.configuracoes?.cores
  
  const nomeExibicao = config?.nome_exibicao || revenda?.nome || 'Catálogo Digital'
  const descricao = config?.descricao || 'Os melhores produtos da cidade!'
  const imagemFundo = config?.imagem_fundo || 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1'
  const corPrimaria = cores?.primaria || '#ef4444'
  const corSecundaria = cores?.secundaria || '#dc2626'
  const corColecoes = cores?.colecoes || corPrimaria
  const corBotaoComprar = cores?.botao_comprar || corPrimaria
  const corPrecoProduto = cores?.preco_produto || corPrimaria
  const tema = config?.tema || 'claro'
  const layout = config?.layout || 'grid'
  const layoutTipo = config?.layout_tipo || 'padrao'
  
  // Buscar categorias da revenda (após definir layoutTipo)
  const { categorias } = useCategorias({ revendaId: revenda?._id, layoutTipo })
  const logo = revenda?.configuracoes?.logo
  const telefone = config?.telefone_contato || revenda?.telefone || '(55) 11999-887766'
  const endereco = config?.endereco_contato || revenda?.endereco || 'Rua das Flores, 123 - Centro'
  
  // Configurações separadas do Header
  const headerCorIcones = config?.fundo_header?.cor_icones || corPrimaria
  const headerTelefone = config?.fundo_header?.telefone || telefone
  const headerEndereco = config?.fundo_header?.endereco || endereco
  const headerHorario = config?.fundo_header?.horario || 'Seg-Dom: 18h às 23h'
  
  // Configurações separadas do Footer
  const footerCorIcones = config?.fundo_footer?.cor_icones || corPrimaria
  const footerTelefone = config?.fundo_footer?.telefone || telefone
  const footerEndereco = config?.fundo_footer?.endereco || endereco

  // Configurações de fundo
  const fundoHeader = config?.fundo_header
  const fundoFooter = config?.fundo_footer

  // Função para gerar CSS do gradiente
  const generateBackgroundStyle = (fundoConfig?: { tipo?: 'cor' | 'gradiente', cor?: string, gradiente?: { cor1?: string, cor2?: string, direcao?: string } }, fallbackColor = '#ffffff') => {
    if (!fundoConfig || fundoConfig.tipo === 'cor') {
      return { backgroundColor: fundoConfig?.cor || fallbackColor }
    } else if (fundoConfig.tipo === 'gradiente' && fundoConfig.gradiente) {
      let direction = 'to right'
      if (fundoConfig.gradiente.direcao === 'vertical') direction = 'to bottom'
      if (fundoConfig.gradiente.direcao === 'diagonal') direction = 'to bottom right'
      
      return {
        background: `linear-gradient(${direction}, ${fundoConfig.gradiente.cor1 || corPrimaria}, ${fundoConfig.gradiente.cor2 || corSecundaria})`
      }
    }
    return { backgroundColor: fallbackColor }
  }

  // Estilos de fundo
  const headerBackgroundStyle = generateBackgroundStyle(fundoHeader, tema === 'escuro' ? '#1f2937' : '#ffffff')
  const footerBackgroundStyle = generateBackgroundStyle(fundoFooter, tema === 'escuro' ? '#1f2937' : '#ffffff')

  // Determinar se o texto deve ser claro ou escuro baseado no fundo
  const getTextColor = (fundoConfig?: { tipo?: 'cor' | 'gradiente', cor?: string }) => {
    if (fundoConfig?.tipo === 'gradiente' || (fundoConfig?.tipo === 'cor' && fundoConfig?.cor && fundoConfig.cor !== '#ffffff')) {
      return 'text-white'
    }
    return tema === 'escuro' ? 'text-white' : 'text-gray-900'
  }

  const headerTextColor = getTextColor(fundoHeader)
  const footerTextColor = getTextColor(fundoFooter)

  // Estado para status de funcionamento
  const [statusFuncionamento, setStatusFuncionamento] = useState<{
    status: 'aberto' | 'fechado' | 'fechara_breve'
    texto: string
    cor: string
  }>({ status: 'aberto', texto: 'Aberto agora', cor: 'text-green-600' })

  // Função para calcular status de funcionamento
  const calcularStatusFuncionamento = () => {
    const horarios = config?.horarios
    if (!horarios) {
      return { status: 'aberto' as const, texto: 'Aberto agora', cor: 'text-green-600' }
    }

    const agora = new Date()
    const diaSemana = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'][agora.getDay()]
    const horarioHoje = horarios[diaSemana as keyof typeof horarios]

    if (!horarioHoje || !horarioHoje.ativo) {
      return { status: 'fechado' as const, texto: 'Fechado', cor: 'text-red-600' }
    }

    const horaAtual = agora.getHours() * 60 + agora.getMinutes()
    const [horaAbertura, minutoAbertura] = horarioHoje.abertura.split(':').map(Number)
    const [horaFechamento, minutoFechamento] = horarioHoje.fechamento.split(':').map(Number)
    const minutosAbertura = horaAbertura * 60 + minutoAbertura
    const minutosFechamento = horaFechamento * 60 + minutoFechamento

    if (horaAtual < minutosAbertura || horaAtual >= minutosFechamento) {
      return { status: 'fechado' as const, texto: 'Fechado', cor: 'text-red-600' }
    }

    const minutosParaFechar = minutosFechamento - horaAtual
    if (minutosParaFechar <= 30) {
      return { status: 'fechara_breve' as const, texto: 'Fechará em breve', cor: 'text-yellow-600' }
    }

    return { status: 'aberto' as const, texto: 'Aberto agora', cor: 'text-green-600' }
  }

  // Atualizar status a cada minuto
  useEffect(() => {
    const atualizarStatus = () => {
      setStatusFuncionamento(calcularStatusFuncionamento())
    }
    
    atualizarStatus() // Atualizar imediatamente
    const interval = setInterval(atualizarStatus, 60000) // Atualizar a cada 1 minuto
    
    return () => clearInterval(interval)
  }, [config?.horarios])

  // Detectar produto específico na URL e abrir modal
  useEffect(() => {
    const path = window.location.pathname
    const match = path.match(/\/catalogo\/[a-f0-9]{24}\/produto\/([a-f0-9]{24})/)
    if (match && produtos) {
      const produtoId = match[1]
      const produto = produtos.find(p => p._id === produtoId)
      if (produto) {
        setSelectedProduto(produto)
        setShowProdutoModal(true)
        // Limpar URL para remover o produto específico mas manter o catálogo
        window.history.replaceState({}, '', `/catalogo/${revenda?._id}`)
      }
    }
  }, [produtos, revenda?._id])

  // Log para debug
  useEffect(() => {
    console.log('CatalogoDigital - Revenda ID:', revenda?._id)
    console.log('CatalogoDigital - Total produtos:', produtos?.length)
    console.log('CatalogoDigital - Produtos da revenda:', produtos?.filter(p => p.revenda_id === revenda?._id).length)
    console.log('CatalogoDigital - Coleções carregadas:', colecoes)
    colecoes.forEach(col => {
      console.log(`Coleção "${col.nome}" - Ícone:`, col.icone)
    })
  }, [revenda?._id, produtos, colecoes])

  // Filtrar produtos
  const filteredProdutos = produtos?.filter(produto => {
    const matchesSearch = produto.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         produto.descricao?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || produto.categoria === selectedCategory
    const matchesColecao = !selectedColecao || (produto.colecoes && produto.colecoes.includes(selectedColecao))
    const isAvailable = produto.disponivel !== false
    const belongsToRevenda = produto.revenda_id === revenda?._id
    return matchesSearch && matchesCategory && matchesColecao && isAvailable && belongsToRevenda
  }) || []

  // Separar produtos em destaque e normais
  const produtosDestaque = filteredProdutos.filter(p => p.destaque)
  const produtosNormais = filteredProdutos.filter(p => !p.destaque)

  // Obter categorias únicas (apenas da revenda atual)
  const categories = Array.from(new Set(
    produtos?.filter(p => p.disponivel !== false && p.revenda_id === revenda?._id)
      .map(p => p.categoria)
  )).filter(Boolean)

  const toggleFavorite = (productId: string) => {
    const newFavorites = new Set(favorites)
    if (newFavorites.has(productId)) {
      newFavorites.delete(productId)
    } else {
      newFavorites.add(productId)
    }
    setFavorites(newFavorites)
  }

  const addToCart = (produto: Produto, event?: React.MouseEvent, variacoesSelecionadas?: Record<string, string>) => {
    // Fly effect animation
    if (event && produto.imagens?.[0]) {
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
      setFlyingImage({
        src: produto.imagens[0],
        startX: rect.left + rect.width / 2,
        startY: rect.top + rect.height / 2
      })
      setTimeout(() => setFlyingImage(null), 800)
      
      // Cart badge pulse
      setTimeout(() => {
        setCartBadgePulse(true)
        setTimeout(() => setCartBadgePulse(false), 200)
      }, 600)
    }

    // Usar preço promocional se disponível
    const precoFinal = produto.preco_promocional && produto.preco_promocional > 0 ? produto.preco_promocional : produto.preco

    setCartItems(prev => {
      // Criar identificador único considerando variações
      const variacoesKey = variacoesSelecionadas ? JSON.stringify(variacoesSelecionadas) : ''
      const itemKey = `${produto._id}${variacoesKey}`
      
      const existingItem = prev.find(item => {
        const itemVarKey = item.variacoes ? JSON.stringify(item.variacoes) : ''
        return item.id === produto._id && itemVarKey === variacoesKey
      })
      
      if (existingItem) {
        setToastMessage(`${produto.nome} adicionado novamente ao carrinho! 🛒`)
        setShowToast(true)
        setTimeout(() => setShowToast(false), 3000)
        return prev.map(item => {
          const itemVarKey = item.variacoes ? JSON.stringify(item.variacoes) : ''
          return item.id === produto._id && itemVarKey === variacoesKey
            ? { ...item, quantidade: item.quantidade + 1 }
            : item
        })
      } else {
        setToastMessage(`${produto.nome} adicionado ao carrinho! ✅`)
        setShowToast(true)
        setTimeout(() => setShowToast(false), 3000)
        return [...prev, {
          id: produto._id,
          nome: produto.nome,
          preco: precoFinal,
          quantidade: 1,
          imagem: produto.imagens?.[0],
          variacoes: variacoesSelecionadas
        }]
      }
    })
  }

  const updateCartQuantity = (id: string, quantidade: number) => {
    if (quantidade <= 0) {
      removeFromCart(id)
    } else {
      setCartItems(prev =>
        prev.map(item =>
          item.id === id ? { ...item, quantidade } : item
        )
      )
    }
  }

  const removeFromCart = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id))
  }

  const clearCart = () => {
    setCartItems([])
  }

  const getTotalCartItems = () => {
    return cartItems.reduce((sum, item) => sum + item.quantidade, 0)
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price)
  }

  const handleCheckout = () => {
    setShowCarrinho(false)
    setShowCheckout(true)
  }

  const handleBackToCart = () => {
    setShowCheckout(false)
    setShowCarrinho(true)
  }

  const handleShare = async (produto: Produto) => {
    // Criar URL específica do produto
    const productUrl = `${window.location.origin}/catalogo/${revenda?._id}/produto/${produto._id}`
    
    const shareData = {
      title: produto.nome,
      text: `${produto.nome} - ${formatPrice(produto.preco)}\n${produto.descricao || ''}`,
      url: productUrl
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(productUrl)
        setShareToastProduct(produto.nome)
        setShowShareToast(true)
        setTimeout(() => setShowShareToast(false), 3000)
      }
    } catch (error) {
      console.error('Erro ao compartilhar:', error)
    }
  }

  // Mostrar loading enquanto carrega
  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${tema === 'escuro' ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-t-transparent rounded-full animate-spin mx-auto mb-4" style={{ borderColor: corPrimaria, borderTopColor: 'transparent' }}></div>
          <p className={`text-lg ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>Carregando catálogo...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen ${tema === 'escuro' ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header com fundo personalizado */}
      <header 
        className="shadow-sm sticky top-0 z-40"
        style={headerBackgroundStyle}
      >
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-start justify-between">
            {/* Lado Esquerdo: Logo + Informações em coluna */}
            <div className="flex flex-col flex-1">
              {/* Linha 1: Logo + Nome + Descrição + Carrinho */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-start space-x-3">
                  {/* Logo */}
                  {logo ? (
                    <img
                      src={logo}
                      alt={nomeExibicao}
                      className="w-12 h-12 rounded-full object-cover border-2 border-white/30 flex-shrink-0"
                    />
                  ) : (
                    <div 
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-base border-2 border-white/30 flex-shrink-0"
                      style={{ backgroundColor: corPrimaria }}
                    >
                      {nomeExibicao.charAt(0).toUpperCase()}
                    </div>
                  )}

                  {/* Nome e Descrição */}
                  <div>
                    <h1 className={`text-base font-bold ${headerTextColor} drop-shadow-sm leading-tight`}>
                      {nomeExibicao}
                    </h1>
                    <p className={`text-xs ${headerTextColor} opacity-90 drop-shadow-sm`}>
                      {descricao}
                    </p>
                  </div>
                </div>

                {/* Carrinho no canto superior direito */}
                <button
                  id="cart-icon"
                  onClick={() => setShowCarrinho(true)}
                  className="relative p-2 rounded-full transition-all hover:scale-110"
                  style={{ backgroundColor: corPrimaria }}
                >
                  <ShoppingCart className="w-5 h-5 text-white" />
                  {getTotalCartItems() > 0 && (
                    <span className={`absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-white transition-transform ${cartBadgePulse ? 'scale-125' : 'scale-100'}`}>
                      {getTotalCartItems()}
                    </span>
                  )}
                </button>
              </div>

              {/* Linha 2: Horário + Telefone na mesma linha */}
              <div className="flex items-center justify-between mb-1">
                <div className={`flex items-center text-xs ${headerTextColor} opacity-80`}>
                  <Clock className="w-3.5 h-3.5 mr-1.5 flex-shrink-0" style={{ color: headerCorIcones }} />
                  <span>{headerHorario}</span>
                </div>
                <div className={`flex items-center text-xs ${headerTextColor} opacity-80`}>
                  <Phone className="w-3.5 h-3.5 mr-1.5" style={{ color: headerCorIcones }} />
                  <span>{headerTelefone}</span>
                </div>
              </div>

              {/* Linha 3: Endereço */}
              <div className={`flex items-center text-xs mb-1 ${headerTextColor} opacity-80`}>
                <MapPin className="w-3.5 h-3.5 mr-1.5 flex-shrink-0" style={{ color: headerCorIcones }} />
                <span>{headerEndereco}</span>
              </div>

              {/* Linha 4: Status Dinâmico */}
              <div className={`flex items-center text-xs font-medium ${statusFuncionamento.cor}`}>
                <div className={`w-2 h-2 rounded-full mr-1.5 ${statusFuncionamento.status === 'aberto' ? 'bg-green-600' : statusFuncionamento.status === 'fechara_breve' ? 'bg-yellow-600' : 'bg-red-600'}`}></div>
                <span>{statusFuncionamento.texto}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Banner - Hidden for Cotidiano layout */}
      {layoutTipo !== 'cotidiano' && (
        <div 
          className="relative h-64 bg-cover bg-center flex items-center justify-center"
          style={{ backgroundImage: `url(${imagemFundo})` }}
        >
          <div className="absolute inset-0 bg-black/50"></div>
          <div className="relative text-center text-white z-10 max-w-4xl px-4">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">{nomeExibicao}</h2>
            <p className="text-xl md:text-2xl opacity-90">{descricao}</p>
          </div>
        </div>
      )}

      {/* Search and Filters - Hidden for Cotidiano layout */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Navegação de Coleções */}
        {layoutTipo !== 'cotidiano' && colecoes.length > 0 && (
          <div className={`${tema === 'escuro' ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-sm mb-6`}>
            <h3 className={`text-lg font-semibold mb-4 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
              Explorar por Coleções
            </h3>
            <div className="flex overflow-x-auto gap-4 pb-2">
              <button
                onClick={() => setSelectedColecao(null)}
                className={`flex flex-col items-center justify-center min-w-[100px] p-4 rounded-xl transition-all ${
                  !selectedColecao
                    ? 'bg-gradient-to-br shadow-lg scale-105'
                    : tema === 'escuro'
                    ? 'bg-gray-700 hover:bg-gray-600'
                    : 'bg-gray-100 hover:bg-gray-200'
                }`}
                style={!selectedColecao ? { background: `linear-gradient(135deg, ${corColecoes}, ${corSecundaria})` } : {}}
              >
                <Filter className={`w-8 h-8 mb-2 ${!selectedColecao ? 'text-white' : tema === 'escuro' ? 'text-gray-300' : 'text-gray-600'}`} />
                <span className={`text-xs font-medium ${!selectedColecao ? 'text-white' : tema === 'escuro' ? 'text-gray-300' : 'text-gray-700'}`}>Todos</span>
              </button>
              {colecoes.map((colecao) => (
                <button
                  key={colecao._id}
                  onClick={() => setSelectedColecao(colecao._id)}
                  className={`flex flex-col items-center justify-center min-w-[100px] p-4 rounded-xl transition-all hover:scale-105 ${
                    selectedColecao === colecao._id
                      ? 'bg-gradient-to-br shadow-lg scale-105'
                      : tema === 'escuro'
                      ? 'bg-gray-700 hover:bg-gray-600'
                      : 'bg-white hover:bg-gray-50 border-2 border-gray-200'
                  }`}
                  style={selectedColecao === colecao._id ? { background: `linear-gradient(135deg, ${corColecoes}, ${corSecundaria})` } : {}}
                >
                  <div className={`w-20 h-20 mb-2 rounded-lg flex items-center justify-center overflow-hidden ${
                    selectedColecao === colecao._id ? 'bg-white/20' : 'bg-white shadow-sm'
                  }`}>
                    {colecao.icone ? (
                      <img 
                        src={colecao.icone} 
                        alt={colecao.nome} 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          console.error('Erro ao carregar imagem:', colecao.icone)
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <Tag className="w-8 h-8 text-gray-400" />
                    )}
                  </div>
                  <span className={`text-xs font-medium text-center ${selectedColecao === colecao._id ? 'text-white' : tema === 'escuro' ? 'text-gray-300' : 'text-gray-700'}`}>
                    {colecao.nome}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {layoutTipo !== 'cotidiano' && (
          <div className={`${tema === 'escuro' ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-sm mb-8`}>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-400'}`} />
                <input
                  type="text"
                  placeholder="Buscar produtos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all ${
                    tema === 'escuro' 
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  style={{ '--tw-ring-color': corPrimaria } as React.CSSProperties}
                />
              </div>
            </div>

            <div className="md:w-64">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all ${
                  tema === 'escuro' 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                style={{ '--tw-ring-color': corPrimaria } as React.CSSProperties}
              >
                <option value="">Todas as categorias</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Category Pills */}
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-6">
              <button
                onClick={() => setSelectedCategory('')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  !selectedCategory
                    ? 'text-white shadow-md'
                    : tema === 'escuro'
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                style={!selectedCategory ? { backgroundColor: corPrimaria } : {}}
              >
                <Filter className="w-4 h-4 inline mr-2" />
                Todos ({filteredProdutos.length})
              </button>
              {categories.map(category => {
                const count = produtos.filter(p => p.categoria === category && p.disponivel !== false && p.revenda_id === revenda?._id).length
                return (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      selectedCategory === category
                        ? 'text-white shadow-md'
                        : tema === 'escuro'
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                    style={selectedCategory === category ? { backgroundColor: corPrimaria } : {}}
                  >
                    {category} ({count})
                  </button>
                )
              })}
            </div>
          )}
          </div>
        )}

        {/* Products Grid/List */}
        {filteredProdutos.length === 0 ? (
          <div className={`text-center py-16 ${tema === 'escuro' ? 'bg-gray-800' : 'bg-white'} rounded-2xl`}>
            <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center" style={{ backgroundColor: `${corPrimaria}20` }}>
              <Search className="w-10 h-10" style={{ color: corPrimaria }} />
            </div>
            <h3 className={`text-xl font-semibold mb-3 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
              Nenhum produto encontrado
            </h3>
            <p className={`${tema === 'escuro' ? 'text-gray-400' : 'text-gray-600'} mb-8`}>
              {produtos.length === 0 ? 'Esta revenda ainda não possui produtos cadastrados.' : 'Tente ajustar os filtros ou termos de busca'}
            </p>
            {produtos.length > 0 && (
              <button
                onClick={() => {
                  setSearchTerm('')
                  setSelectedCategory('')
                }}
                className="px-6 py-3 rounded-xl text-white font-semibold transition-all hover:scale-105"
                style={{ backgroundColor: corPrimaria }}
              >
                Ver Todos os Produtos
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Renderização condicional por tipo de layout */}
            {layoutTipo === 'convencional' ? (
              <LayoutConvencional
                produtosDestaque={produtosDestaque}
                produtosNormais={produtosNormais}
                tema={tema}
                corPrimaria={corPrimaria}
                corSecundaria={corSecundaria}
                corBotaoComprar={corBotaoComprar}
                corPrecoProduto={corPrecoProduto}
                favorites={favorites}
                toggleFavorite={toggleFavorite}
                addToCart={addToCart}
                handleShare={handleShare}
                setSelectedProduto={setSelectedProduto}
                setShowProdutoModal={setShowProdutoModal}
                formatPrice={formatPrice}
              />
            ) : layoutTipo === 'cotidiano' ? (
              <LayoutCotidiano
                produtosDestaque={produtosDestaque}
                produtosNormais={produtosNormais}
                tema={tema}
                corPrimaria={corPrimaria}
                corSecundaria={corSecundaria}
                corBotaoComprar={corBotaoComprar}
                corPrecoProduto={corPrecoProduto}
                favorites={favorites}
                toggleFavorite={toggleFavorite}
                addToCart={addToCart}
                handleShare={handleShare}
                setSelectedProduto={setSelectedProduto}
                setShowProdutoModal={setShowProdutoModal}
                formatPrice={formatPrice}
                tituloPromocoes={config?.promocoes_cotidiano?.titulo || 'Promoções do Dia'}
                produtosPromocaoIds={config?.promocoes_cotidiano?.produtos_ids || []}
                todosProdutos={produtos}
                categorias={categorias}
                tempoCarrossel={config?.promocoes_cotidiano?.tempo_carrossel}
              />
            ) : (
              <LayoutPadrao
                produtosDestaque={produtosDestaque}
                produtosNormais={produtosNormais}
                tema={tema}
                layout={layout}
                corPrimaria={corPrimaria}
                corSecundaria={corSecundaria}
                corBotaoComprar={corBotaoComprar}
                corPrecoProduto={corPrecoProduto}
                favorites={favorites}
                toggleFavorite={toggleFavorite}
                addToCart={addToCart}
                handleShare={handleShare}
                setSelectedProduto={setSelectedProduto}
                setShowProdutoModal={setShowProdutoModal}
                formatPrice={formatPrice}
              />
            )}

            {/* REMOVER CÓDIGO ANTIGO ABAIXO - Mantido apenas por referência */}
            {false && produtosDestaque.length > 0 && (
              <div className="mb-12">
                <div className="flex items-center mb-6">
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                    DESTAQUES
                  </h2>
                  <div className="flex-1 h-1 bg-gradient-to-r from-orange-500 to-transparent ml-4 rounded-full"></div>
                </div>
                
                <div className="flex overflow-x-auto gap-6 pb-4 snap-x snap-mandatory scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                  {produtosDestaque.map((produto) => (
                    <div 
                      key={produto._id} 
                      className={`${tema === 'escuro' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-2xl shadow-sm border overflow-hidden group hover:shadow-lg transition-all duration-300 hover:scale-[1.02] ring-2 ring-orange-400 flex-shrink-0 w-80 snap-start`}
                    >
                      {produto.imagens && produto.imagens.length > 0 && (
                        <div 
                          className="relative h-48 overflow-hidden cursor-pointer"
                          onClick={() => {
                            setSelectedProduto(produto)
                            setShowProdutoModal(true)
                          }}
                        >
                          <img
                            src={produto.imagens[0]}
                            alt={produto.nome}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                          
                          {/* Badge de Destaque */}
                          <div className="absolute top-3 left-3 bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center shadow-lg">
                            <Flame className="w-3 h-3 mr-1" />
                            OFERTA
                          </div>

                          <button
                            onClick={() => toggleFavorite(produto._id)}
                            className={`absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                              favorites.has(produto._id)
                                ? 'bg-red-500 text-white'
                                : 'bg-white/90 text-gray-600 hover:bg-white'
                            }`}
                          >
                            <Heart className={`w-5 h-5 ${favorites.has(produto._id) ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      )}
                      
                      <div className="p-6 flex-1">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center mb-2">
                              <h3 className={`text-lg font-semibold ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                                {produto.nome}
                              </h3>
                              <Star className="w-5 h-5 text-orange-500 ml-2 fill-current" />
                            </div>
                            <span 
                              className="px-3 py-1 text-xs font-medium rounded-full text-white"
                              style={{ backgroundColor: corSecundaria }}
                            >
                              {produto.categoria}
                            </span>
                          </div>
                        </div>

                        {produto.descricao && (
                          <p className={`text-sm mb-4 line-clamp-2 ${tema === 'escuro' ? 'text-gray-300' : 'text-gray-600'}`}>
                            {produto.descricao}
                          </p>
                        )}

                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-2xl font-bold" style={{ color: corPrecoProduto }}>
                              {formatPrice(produto.preco)}
                            </span>
                            {produto.estoque !== undefined && produto.estoque < 10 && (
                              <p className={`text-xs mt-1 ${tema === 'escuro' ? 'text-orange-400' : 'text-orange-600'}`}>
                                Apenas {produto.estoque} em estoque
                              </p>
                            )}
                          </div>

                          <div className="flex space-x-2">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation()
                                handleShare(produto)
                              }}
                              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${tema === 'escuro' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                            >
                              <Share2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={(e) => addToCart(produto, e)}
                              className="px-4 py-2 rounded-full text-white font-semibold transition-all hover:scale-105"
                              style={{ backgroundColor: corBotaoComprar }}
                            >
                              <ShoppingCart className="w-4 h-4 inline mr-2" />
                              Comprar
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}


          </>
        )}
      </div>

      {/* Footer com fundo personalizado */}
      <footer 
        className="border-t mt-16"
        style={footerBackgroundStyle}
      >
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center mb-4 md:mb-0">
              {logo ? (
                <img
                  src={logo}
                  alt={nomeExibicao}
                  className="w-10 h-10 rounded-full object-cover mr-4 border-2 border-white/30"
                />
              ) : (
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center mr-4 text-white font-bold border-2 border-white/30"
                  style={{ backgroundColor: corPrimaria }}
                >
                  {nomeExibicao.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <h4 className={`font-bold ${footerTextColor} drop-shadow-sm`}>
                  {nomeExibicao}
                </h4>
                <p className={`text-sm ${footerTextColor} opacity-90 drop-shadow-sm`}>
                  {descricao}
                </p>
              </div>
            </div>
            
            <div className="text-center md:text-right">
              <div className={`text-sm mb-2 ${footerTextColor} opacity-90 space-y-1`}>
                <div className="flex items-center justify-center md:justify-end">
                  <Phone className="w-4 h-4 mr-2" style={{ color: footerCorIcones }} />
                  <span>{footerTelefone}</span>
                </div>
                <div className="flex items-center justify-center md:justify-end">
                  <MapPin className="w-4 h-4 mr-2" style={{ color: footerCorIcones }} />
                  <span>{footerEndereco}</span>
                </div>
              </div>
              <p className={`text-xs ${footerTextColor} opacity-70`}>
                © 2024 {nomeExibicao}. Todos os direitos reservados.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Carrinho Modal */}
      <CarrinhoModal
        isOpen={showCarrinho}
        onClose={() => setShowCarrinho(false)}
        items={cartItems}
        onUpdateQuantity={updateCartQuantity}
        onRemoveItem={removeFromCart}
        onClearCart={clearCart}
        onCheckout={handleCheckout}
        corPrimaria={corPrimaria}
        tema={tema}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={showCheckout}
        onClose={() => setShowCheckout(false)}
        onBack={handleBackToCart}
        items={cartItems}
        corPrimaria={corPrimaria}
        tema={tema}
        telefoneContato={telefone}
        nomeRevenda={nomeExibicao}
        onOrderComplete={clearCart}
      />

      {/* Produto Detalhes Modal */}
      <ProdutoDetalhesModal
        isOpen={showProdutoModal}
        onClose={() => setShowProdutoModal(false)}
        produto={selectedProduto}
        onAddToCart={addToCart}
        onToggleFavorite={toggleFavorite}
        isFavorite={selectedProduto ? favorites.has(selectedProduto._id) : false}
        corPrimaria={corPrimaria}
        corSecundaria={corSecundaria}
        corBotaoComprar={corBotaoComprar}
        corPrecoProduto={corPrecoProduto}
        tema={tema}
      />

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-4 right-4 z-50 animate-slide-in-right">
          <div 
            className="px-6 py-3 rounded-xl shadow-lg text-white font-medium flex items-center space-x-2 backdrop-blur-sm"
            style={{ backgroundColor: corPrimaria }}
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="text-sm">{toastMessage}</span>
          </div>
        </div>
      )}
      
      <style>{`
        @keyframes slide-in-right {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.3s ease-out;
        }
        @keyframes fly-to-cart {
          0% {
            transform: translate(0, 0) scale(1);
            opacity: 1;
          }
          50% {
            opacity: 1;
          }
          100% {
            transform: translate(var(--tx), var(--ty)) scale(0.2);
            opacity: 0;
          }
        }
        .fly-animation {
          animation: fly-to-cart 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
      `}</style>

      {/* Flying Image Animation */}
      {flyingImage && (() => {
        const cartIcon = document.getElementById('cart-icon')
        const cartRect = cartIcon?.getBoundingClientRect()
        if (!cartRect) return null
        
        const deltaX = cartRect.left + cartRect.width / 2 - flyingImage.startX
        const deltaY = cartRect.top + cartRect.height / 2 - flyingImage.startY
        
        return (
          <div
            className="fixed z-[9999] pointer-events-none fly-animation"
            style={{
              left: flyingImage.startX,
              top: flyingImage.startY,
              '--tx': `${deltaX}px`,
              '--ty': `${deltaY}px`
            } as React.CSSProperties}
          >
            <img
              src={flyingImage.src}
              alt="Flying product"
              className="w-20 h-20 object-cover rounded-lg shadow-2xl"
            />
          </div>
        )
      })()}

      {/* Share Toast Notification */}
      {showShareToast && (
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 animate-bounce">
          <div 
            className="px-8 py-5 rounded-2xl shadow-2xl text-white font-semibold flex items-center space-x-3 backdrop-blur-sm border-2 border-white/30"
            style={{ backgroundColor: corPrimaria }}
          >
            <Share2 className="w-6 h-6" />
            <span className="text-lg">Link de {shareToastProduct} copiado! 📋</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default CatalogoDigital