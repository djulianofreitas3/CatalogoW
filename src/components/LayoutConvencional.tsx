import React from 'react'
import {Heart, ShoppingCart, Share2, Tag} from 'lucide-react'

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

interface LayoutConvencionalProps {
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
}

const LayoutConvencional: React.FC<LayoutConvencionalProps> = ({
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
  formatPrice
}) => {
  const todosProdutos = [...produtosDestaque, ...produtosNormais]

  return (
    <div className="space-y-6">
      {todosProdutos.map((produto) => (
        <div 
          key={produto._id} 
          className={`${tema === 'escuro' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} rounded-xl shadow-sm border overflow-hidden group hover:shadow-md transition-all duration-300`}
        >
          <div className="flex flex-col md:flex-row">
            {/* Imagem do Produto */}
            {produto.imagens && produto.imagens.length > 0 && (
              <div 
                className="relative w-full md:w-72 h-56 overflow-hidden cursor-pointer flex-shrink-0"
                onClick={() => {
                  setSelectedProduto(produto)
                  setShowProdutoModal(true)
                }}
              >
                <img
                  src={produto.imagens[0]}
                  alt={produto.nome}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                
                {produto.destaque && (
                  <div 
                    className="absolute top-3 left-3 px-3 py-1 rounded-md text-white text-xs font-bold shadow-lg"
                    style={{ backgroundColor: corPrimaria }}
                  >
                    EM DESTAQUE
                  </div>
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleFavorite(produto._id)
                  }}
                  className={`absolute top-3 right-3 w-9 h-9 rounded-md flex items-center justify-center transition-all ${
                    favorites.has(produto._id)
                      ? 'bg-red-500 text-white'
                      : 'bg-white/90 text-gray-600 hover:bg-white'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${favorites.has(produto._id) ? 'fill-current' : ''}`} />
                </button>
              </div>
            )}
            
            {/* Informações do Produto */}
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className={`text-xl font-bold mb-2 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                      {produto.nome}
                    </h3>
                    <div className="flex items-center gap-2 mb-3">
                      <Tag className="w-4 h-4" style={{ color: corSecundaria }} />
                      <span 
                        className="text-sm font-medium"
                        style={{ color: corSecundaria }}
                      >
                        {produto.categoria}
                      </span>
                    </div>
                  </div>
                </div>

                {produto.descricao && (
                  <p className={`text-base mb-4 ${tema === 'escuro' ? 'text-gray-300' : 'text-gray-600'}`}>
                    {produto.descricao}
                  </p>
                )}

                {produto.estoque !== undefined && produto.estoque < 10 && (
                  <p className={`text-sm mb-3 ${tema === 'escuro' ? 'text-orange-400' : 'text-orange-600'} font-medium`}>
                    ⚠️ Apenas {produto.estoque} unidades restantes
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: tema === 'escuro' ? '#374151' : '#e5e7eb' }}>
                <div>
                  <p className={`text-sm mb-1 ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Preço
                  </p>
                  <span className="text-3xl font-bold" style={{ color: corPrecoProduto }}>
                    {formatPrice(produto.preco)}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation()
                      handleShare(produto)
                    }}
                    className={`w-11 h-11 rounded-md flex items-center justify-center transition-all ${tema === 'escuro' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={(e) => addToCart(produto, e)}
                    className="px-6 py-3 rounded-md text-white font-semibold transition-all hover:scale-105 flex items-center gap-2"
                    style={{ backgroundColor: corBotaoComprar }}
                  >
                    <ShoppingCart className="w-5 h-5" />
                    Adicionar ao Carrinho
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default LayoutConvencional
