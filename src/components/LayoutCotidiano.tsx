import React, { useState, useEffect, useRef } from 'react'
import {Heart, ShoppingCart, Star, Clock} from 'lucide-react'

interface Categoria {
  _id: string
  nome: string
  emoji: string
  revenda_id: string
  layout_tipo: string
  ordem?: number
}

interface Produto {
  _id: string
  nome: string
  descricao?: string
  preco: number
  preco_promocional?: number
  categoria: string
  imagens?: string[]
  estoque?: number
  disponivel?: boolean
  revenda_id: string
  tags?: string[]
  destaque?: boolean
  colecoes?: string[]
  variacoes?: Array<{
    nome: string
    valores: Array<{
      valor: string
      preco?: number
      estoque?: number
    }>
  }>
  createdAt: string
  updatedAt: string
  avaliacao?: number
  tempoEntrega?: string
}

interface LayoutCotidianoProps {
  produtosDestaque: Produto[]
  produtosNormais: Produto[]
  tema: 'claro' | 'escuro'
  corPrimaria: string
  corSecundaria: string
  corBotaoComprar: string
  corPrecoProduto: string
  favorites: Set<string>
  toggleFavorite: (id: string) => void
  addToCart: (produto: Produto, event?: React.MouseEvent) => void
  handleShare: (produto: Produto) => void
  setSelectedProduto: (produto: Produto) => void
  setShowProdutoModal: (show: boolean) => void
  formatPrice: (price: number) => string
  tituloPromocoes?: string
  produtosPromocaoIds?: string[]
  todosProdutos?: Produto[]
  categorias?: Categoria[]
  tempoCarrossel?: number
}

const LayoutCotidiano: React.FC<LayoutCotidianoProps> = ({
  produtosDestaque,
  produtosNormais,
  tema,
  corPrimaria,
  corSecundaria,
  corBotaoComprar,
  corPrecoProduto,
  favorites,
  toggleFavorite,
  addToCart,
  handleShare,
  setSelectedProduto,
  setShowProdutoModal,
  formatPrice,
  tituloPromocoes = 'Promoções do Dia',
  produtosPromocaoIds = [],
  todosProdutos = [],
  categorias = [],
  tempoCarrossel = 3
}) => {
  // Estado para controlar o carrossel e filtro de categoria
  const [activePromoIndex, setActivePromoIndex] = useState(0)
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<string | null>(null)
  const promoScrollRef = useRef<HTMLDivElement>(null)
  const produtosRef = useRef<HTMLDivElement>(null)

  // Função para filtrar produtos por categoria e scrollar até a seção
  const handleCategoriaClick = (categoria: string) => {
    setCategoriaSelecionada(categoria)
    
    // Scroll suave até a seção de produtos
    if (produtosRef.current) {
      produtosRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }
  
  // Filtrar produtos normais por categoria
  const produtosFiltrados = categoriaSelecionada
    ? produtosNormais.filter(p => p.categoria === categoriaSelecionada)
    : produtosNormais

  const produtosDestaquesMock = [
    {
      _id: 'mock1',
      nome: '2 Pizzas Grandes',
      descricao: 'Peça 2 pizzas grandes e ganhe 10% de desconto!',
      preco: 59.90,
      imagens: ['https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80'],
      categoria: 'Pizza'
    },
    {
      _id: 'mock2',
      nome: 'Combo Burguer',
      descricao: 'Hamburguer + Batata + Refrigerante',
      preco: 34.90,
      imagens: ['https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80'],
      categoria: 'Hamburguer'
    }
  ]

  const produtosPopularesMock = [
    {
      _id: 'mock3',
      nome: 'Pizza Margherita',
      preco: 45.90,
      imagens: ['https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&q=80'],
      categoria: 'Pizza',
      avaliacao: 4.8,
      tempoEntrega: '20-30 min'
    },
    {
      _id: 'mock4',
      nome: 'X-Tudo Especial',
      preco: 28.90,
      imagens: ['https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&q=80'],
      categoria: 'Hamburguer',
      avaliacao: 4.5,
      tempoEntrega: '25-35 min'
    },
    {
      _id: 'mock5',
      nome: 'Salada Caesar',
      preco: 22.90,
      imagens: ['https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400&q=80'],
      categoria: 'Saudável',
      avaliacao: 4.6,
      tempoEntrega: '15-25 min'
    },
    {
      _id: 'mock6',
      nome: 'Sushi Combo',
      preco: 52.90,
      imagens: ['https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&q=80'],
      categoria: 'Japonês',
      avaliacao: 4.9,
      tempoEntrega: '30-40 min'
    },
    {
      _id: 'mock7',
      nome: 'Refrigerante 2L',
      preco: 8.90,
      imagens: ['https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=400&q=80'],
      categoria: 'Bebidas',
      avaliacao: 4.3,
      tempoEntrega: '10-15 min'
    }
  ]

  // Filtrar produtos reais das promoções ou usar dados mockados
  const produtosPromocoes = produtosPromocaoIds.length > 0 && todosProdutos.length > 0
    ? todosProdutos.filter(p => produtosPromocaoIds.includes(p._id))
    : []

  console.log('🎨 LayoutCotidiano - Renderizando')
  console.log('📋 IDs de promoções recebidos:', produtosPromocaoIds)
  console.log('📦 Total de produtos:', todosProdutos.length)
  console.log('✨ Produtos filtrados para promoções:', produtosPromocoes.length)
  console.log('🎯 Produtos finais:', produtosPromocoes)

  // Usar produtos reais se disponíveis, senão usar mock
  const produtosParaExibir = produtosPromocoes.length > 0 ? produtosPromocoes : produtosDestaquesMock
  console.log('🖼️ Produtos a exibir:', produtosParaExibir.length, produtosParaExibir.map(p => p.nome))
  
  // Auto-scroll do carrossel com tempo configurável
  useEffect(() => {
    // Não criar intervalo se houver 0 ou 1 item no carrossel
    if (produtosParaExibir.length <= 1) {
      return
    }

    // Garantir tempo mínimo de 1 segundo
    const tempoEmSegundos = Math.max(tempoCarrossel || 3, 1)
    
    const intervalId = setInterval(() => {
      setActivePromoIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % produtosParaExibir.length
        
        // Scroll suave para o próximo item
        if (promoScrollRef.current) {
          const containerWidth = promoScrollRef.current.offsetWidth
          const scrollAmount = nextIndex * containerWidth
          promoScrollRef.current.scrollTo({
            left: scrollAmount,
            behavior: 'smooth'
          })
        }
        
        return nextIndex
      })
    }, tempoEmSegundos * 1000) // Converte segundos para milissegundos

    // Limpar corretamente o intervalo
    return () => clearInterval(intervalId)
  }, [produtosParaExibir.length, tempoCarrossel])

  return (
    <>
      {/* Botão Voltar quando categoria selecionada */}
      {categoriaSelecionada && (
        <button
          onClick={() => setCategoriaSelecionada(null)}
          className={`mb-4 flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all hover:scale-105 ${
            tema === 'escuro' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900 shadow-sm'
          }`}
          style={{ borderLeft: `4px solid ${corPrimaria}` }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Voltar para todas as categorias
        </button>
      )}

      {/* Categorias em Cards */}
      {!categoriaSelecionada && categorias.length > 0 && (
        <div className="mb-8">
          <div className="grid grid-cols-4 gap-4">
            {categorias.map((categoria) => (
              <button
                key={categoria._id}
                onClick={() => handleCategoriaClick(categoria.nome)}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all hover:scale-105 ${
                  categoriaSelecionada === categoria.nome
                    ? 'ring-2 ring-offset-2'
                    : ''
                } ${
                  tema === 'escuro' 
                    ? 'bg-gray-800 hover:bg-gray-700' 
                    : 'bg-white hover:bg-gray-50 shadow-sm'
                }`}
                style={categoriaSelecionada === categoria.nome ? { ringColor: corPrimaria } : {}}
              >
                <div className="text-4xl mb-2">{categoria.emoji}</div>
                <span className={`text-xs font-medium text-center ${tema === 'escuro' ? 'text-gray-300' : 'text-gray-700'}`}>
                  {categoria.nome}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Seção Destaques (Banners Horizontais) - Ocultar quando categoria selecionada */}
      {!categoriaSelecionada && (
      <div className="mb-8">
        <h2 className={`text-2xl font-bold mb-4 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
          {tituloPromocoes}
        </h2>
        
        <div 
          ref={promoScrollRef}
          className="flex overflow-x-auto gap-4 pb-2 scrollbar-hide snap-x snap-mandatory"
          onScroll={(e) => {
            // Atualiza o índice ativo baseado na posição do scroll
            const scrollLeft = e.currentTarget.scrollLeft
            const containerWidth = e.currentTarget.offsetWidth
            const newIndex = Math.round(scrollLeft / containerWidth)
            setActivePromoIndex(newIndex)
          }}
        >
          {produtosParaExibir.map((produto) => (
              <div 
                key={produto._id} 
                className="relative min-w-[calc(100%-2rem)] h-[160px] rounded-2xl overflow-hidden cursor-pointer flex-shrink-0 shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] snap-center"
                onClick={() => {
                  setSelectedProduto(produto)
                  setShowProdutoModal(true)
                }}
                style={{
                  background: `linear-gradient(135deg, ${corPrimaria}, ${corSecundaria})`
                }}
              >
                {/* Imagem de fundo com overlay */}
                {produto.imagens && produto.imagens.length > 0 && (
                  <>
                    <img
                      src={produto.imagens[0]}
                      alt={produto.nome}
                      className="absolute inset-0 w-full h-full object-cover opacity-40"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent"></div>
                  </>
                )}
                
                {/* Conteúdo */}
                <div className="relative h-full p-6 flex flex-col justify-center">
                  <h3 className="text-2xl font-black text-white mb-2 drop-shadow-lg">
                    {produto.nome}
                  </h3>
                  <div 
                    className="text-white/90 text-sm font-medium mb-3 line-clamp-2"
                    dangerouslySetInnerHTML={{ 
                      __html: produto.descricao?.substring(0, 100) || 'Aproveite essa oferta especial!' 
                    }}
                  />
                  <div className="flex items-center gap-2">
                    {produto.preco_promocional ? (
                      <>
                        <span className="text-xl font-bold text-white">
                          {formatPrice(produto.preco_promocional)}
                        </span>
                        <span className="text-sm text-white/70 line-through">
                          {formatPrice(produto.preco)}
                        </span>
                      </>
                    ) : (
                      <span className="text-xl font-bold text-white">
                        {formatPrice(produto.preco)}
                      </span>
                    )}
                    <span className="px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-full">
                      OFERTA
                    </span>
                  </div>
                </div>
              </div>
            ))}
        </div>
        
        {/* Indicadores de página (bolinhas) */}
        <div className="flex justify-center gap-2 mt-4">
          {produtosParaExibir.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setActivePromoIndex(index)
                if (promoScrollRef.current) {
                  const containerWidth = promoScrollRef.current.offsetWidth
                  const scrollAmount = index * containerWidth
                  promoScrollRef.current.scrollTo({
                    left: scrollAmount,
                    behavior: 'smooth'
                  })
                }
              }}
              className={`w-2 h-2 rounded-full transition-all ${
                activePromoIndex === index
                  ? 'bg-white w-6'
                  : tema === 'escuro' 
                    ? 'bg-gray-600 hover:bg-gray-500' 
                    : 'bg-gray-300 hover:bg-gray-400'
              }`}
              style={{
                backgroundColor: activePromoIndex === index ? corPrimaria : undefined
              }}
              aria-label={`Ir para promoção ${index + 1}`}
            />
          ))}
        </div>
      </div>
      )}

      {/* Produtos Populares (Lista Horizontal) */}
      <div ref={produtosRef}>
        <h2 className={`text-2xl font-bold mb-4 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
          {categoriaSelecionada ? categoriaSelecionada : 'Mais Pedidos'}
        </h2>
        
        {/* Mensagem quando não há produtos na categoria */}
        {categoriaSelecionada && produtosFiltrados.length === 0 ? (
          <div className={`text-center py-16 px-4 rounded-2xl ${tema === 'escuro' ? 'bg-gray-800' : 'bg-gray-50'}`}>
            <div className="text-6xl mb-4">📦</div>
            <h3 className={`text-xl font-bold mb-2 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
              Nenhum produto cadastrado
            </h3>
            <p className={`${tema === 'escuro' ? 'text-gray-400' : 'text-gray-600'}`}>
              Ainda não há produtos na categoria "{categoriaSelecionada}"
            </p>
          </div>
        ) : (
        <div className="space-y-4">
          {(produtosFiltrados.length > 0 ? produtosFiltrados : produtosPopularesMock).map((produto) => (
              <div 
                key={produto._id} 
                className={`${tema === 'escuro' ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-sm overflow-hidden group hover:shadow-lg transition-all duration-300 flex cursor-pointer`}
                onClick={() => {
                  setSelectedProduto(produto)
                  setShowProdutoModal(true)
                }}
              >
                {/* Imagem */}
                {produto.imagens && produto.imagens.length > 0 && (
                  <div className="relative w-28 h-28 flex-shrink-0">
                    <img
                      src={produto.imagens[0]}
                      alt={produto.nome}
                      className="w-full h-full object-cover rounded-l-2xl group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                )}
                
                {/* Informações */}
                <div className="flex-1 p-4 flex flex-col justify-between">
                  <div>
                    <h3 className={`text-lg font-bold mb-1 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                      {produto.nome}
                    </h3>
                    
                    {/* Avaliação */}
                    <div className="flex items-center gap-1 mb-2">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star 
                          key={index} 
                          className={`w-4 h-4 ${
                            index < Math.floor(produto.avaliacao || 4) 
                              ? 'text-yellow-400 fill-current' 
                              : 'text-gray-300 fill-current'
                          }`} 
                        />
                      ))}
                      <span className={`text-xs ml-1 ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {produto.avaliacao || 4.0}
                      </span>
                    </div>
                    
                    {/* Tempo de entrega e preço */}
                    <div className={`flex items-center gap-3 text-xs ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-500'}`}>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{produto.tempoEntrega || '15-30 min'}</span>
                      </div>
                      <span>•</span>
                      {produto.preco_promocional ? (
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-base" style={{ color: corPrecoProduto }}>
                            {formatPrice(produto.preco_promocional)}
                          </span>
                          <span className="text-xs line-through opacity-60">
                            {formatPrice(produto.preco)}
                          </span>
                        </div>
                      ) : (
                        <span className="font-bold text-base" style={{ color: corPrecoProduto }}>
                          {formatPrice(produto.preco)}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {/* Botão de adicionar */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      addToCart(produto, e)
                    }}
                    className="self-end px-4 py-2 rounded-full text-white text-sm font-bold transition-all hover:scale-105 shadow-md mt-2"
                    style={{ backgroundColor: corBotaoComprar }}
                  >
                    <ShoppingCart className="w-4 h-4 inline mr-1" />
                    Pedir
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        </div>

      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </>
  )
}

export default LayoutCotidiano