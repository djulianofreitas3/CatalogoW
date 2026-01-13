import React from 'react'
import {Heart, ShoppingCart, Share2, Star, Flame} from 'lucide-react'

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
}

interface LayoutPadraoProps {
  produtosDestaque: Produto[]
  produtosNormais: Produto[]
  tema: 'claro' | 'escuro'
  layout: 'grid' | 'lista'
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
}

const LayoutPadrao: React.FC<LayoutPadraoProps> = ({
  produtosDestaque,
  produtosNormais,
  tema,
  layout,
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
  formatPrice
}) => {
  return (
    <>
      {/* Seção de Destaques */}
      {produtosDestaque.length > 0 && (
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
                    
                    <div className="absolute top-3 left-3 bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center shadow-lg">
                      <Flame className="w-3 h-3 mr-1" />
                      OFERTA
                    </div>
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
                    <div 
                      className={`text-sm mb-4 line-clamp-2 ${tema === 'escuro' ? 'text-gray-300' : 'text-gray-600'}`}
                      dangerouslySetInnerHTML={{ __html: produto.descricao }}
                    />
                  )}

                  <div className="flex items-center justify-between">
                    <div>
                      {produto.preco_promocional && produto.preco_promocional > 0 ? (
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-sm font-medium text-gray-400 line-through">
                              {formatPrice(produto.preco)}
                            </span>
                            <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">
                              {Math.round(((produto.preco - produto.preco_promocional) / produto.preco) * 100)}% OFF
                            </span>
                          </div>
                          <span className="text-2xl font-bold" style={{ color: corPrecoProduto }}>
                            {formatPrice(produto.preco_promocional)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-2xl font-bold" style={{ color: corPrecoProduto }}>
                          {formatPrice(produto.preco)}
                        </span>
                      )}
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

      {/* Seção de Catálogo */}
      {produtosNormais.length > 0 && (
        <div>
          <div className="flex items-center mb-6">
            <h2 className={`text-3xl font-bold ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
              CATÁLOGO
            </h2>
            <div className={`flex-1 h-1 ml-4 rounded-full ${tema === 'escuro' ? 'bg-gray-700' : 'bg-gray-300'}`}></div>
          </div>
          
          <div className={layout === 'grid' 
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
            : 'space-y-4'
          }>
            {produtosNormais.map((produto) => (
              <div 
                key={produto._id} 
                className={`${tema === 'escuro' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-2xl shadow-sm border overflow-hidden group hover:shadow-lg transition-all duration-300 hover:scale-[1.02] ${
                  layout === 'lista' ? 'flex' : ''
                }`}
              >
                {produto.imagens && produto.imagens.length > 0 && (
                  <div 
                    className={`relative ${layout === 'lista' ? 'w-48 h-32' : 'h-48'} overflow-hidden cursor-pointer`}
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
                  </div>
                )}
                
                <div className="p-6 flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className={`text-lg font-semibold mb-2 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                        {produto.nome}
                      </h3>
                      <span 
                        className="px-3 py-1 text-xs font-medium rounded-full text-white"
                        style={{ backgroundColor: corSecundaria }}
                      >
                        {produto.categoria}
                      </span>
                    </div>
                  </div>

                  {produto.descricao && (
                    <div 
                      className={`text-sm mb-4 line-clamp-2 ${tema === 'escuro' ? 'text-gray-300' : 'text-gray-600'}`}
                      dangerouslySetInnerHTML={{ __html: produto.descricao }}
                    />
                  )}

                  <div className="flex items-center justify-between">
                    <div>
                      {produto.preco_promocional && produto.preco_promocional > 0 ? (
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-sm font-medium text-gray-400 line-through">
                              {formatPrice(produto.preco)}
                            </span>
                            <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">
                              {Math.round(((produto.preco - produto.preco_promocional) / produto.preco) * 100)}% OFF
                            </span>
                          </div>
                          <span className="text-2xl font-bold" style={{ color: corPrecoProduto }}>
                            {formatPrice(produto.preco_promocional)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-2xl font-bold" style={{ color: corPrecoProduto }}>
                          {formatPrice(produto.preco)}
                        </span>
                      )}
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
  )
}

export default LayoutPadrao
