
import React from 'react'
import {ShoppingCart, Plus, Minus, Trash2, X} from 'lucide-react'

interface CartItem {
  id: string
  nome: string
  preco: number
  quantidade: number
  imagem?: string
  variacoes?: Record<string, string>
}

interface CarrinhoModalProps {
  isOpen: boolean
  onClose: () => void
  items: CartItem[]
  onUpdateQuantity: (id: string, quantity: number) => void
  onRemoveItem: (id: string) => void
  onClearCart: () => void
  onCheckout: () => void
  corPrimaria: string
  tema: 'claro' | 'escuro'
}

const CarrinhoModal: React.FC<CarrinhoModalProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
  corPrimaria,
  tema
}) => {
  if (!isOpen) return null

  const total = items.reduce((sum, item) => sum + (item.preco * item.quantidade), 0)
  const totalItems = items.reduce((sum, item) => sum + item.quantidade, 0)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50 md:items-center">
      <div className={`${tema === 'escuro' ? 'bg-gray-800' : 'bg-white'} w-full max-w-md h-auto max-h-[90vh] rounded-t-3xl md:rounded-3xl overflow-hidden shadow-2xl`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center mr-3"
              style={{ backgroundColor: corPrimaria }}
            >
              <ShoppingCart className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className={`text-lg font-bold ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                Meu Carrinho
              </h3>
              <p className={`text-sm ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-500'}`}>
                {totalItems} {totalItems === 1 ? 'item' : 'itens'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`w-8 h-8 rounded-full flex items-center justify-center ${tema === 'escuro' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors`}
          >
            <X className={`w-5 h-5 ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-500'}`} />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto max-h-96">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingCart className={`w-16 h-16 mx-auto mb-4 ${tema === 'escuro' ? 'text-gray-600' : 'text-gray-300'}`} />
              <p className={`text-lg font-medium ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-500'}`}>
                Seu carrinho está vazio
              </p>
              <p className={`text-sm mt-2 ${tema === 'escuro' ? 'text-gray-500' : 'text-gray-400'}`}>
                Adicione produtos para continuar
              </p>
            </div>
          ) : (
            <div className="p-6 space-y-4">
              {items.map((item) => (
                <div key={item.id} className={`p-4 rounded-2xl ${tema === 'escuro' ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  {/* Linha 1: Imagem + Nome + Lixeira */}
                  <div className="flex items-start space-x-3 mb-3">
                    {item.imagem && (
                      <img
                        src={item.imagem}
                        alt={item.nome}
                        className="w-16 h-16 rounded-xl object-cover flex-shrink-0"
                      />
                    )}
                    
                    <div className="flex-1 min-w-0">
                      <h4 className={`font-semibold ${tema === 'escuro' ? 'text-white' : 'text-gray-900'} mb-1`}>
                        {item.nome}
                      </h4>
                      {item.variacoes && Object.keys(item.variacoes).length > 0 && (
                        <div className={`text-xs mb-1 ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-500'}`}>
                          {Object.entries(item.variacoes)
                            .filter(([nome, valor]) => valor && valor.toString().trim() !== '')
                            .map(([nome, valor]) => {
                              // Formatar o nome da variação de forma mais legível
                              let nomeFormatado = nome
                              if (nome === 'Cor') nomeFormatado = '🎨 Cor'
                              if (nome === 'Tamanho') nomeFormatado = '📏 Tamanho'
                              if (nome === 'Voltagem') nomeFormatado = '⚡ Voltagem'
                              if (nome === 'Tamanho (cm)') nomeFormatado = '📐 Tamanho'
                              if (nome === 'Metro') nomeFormatado = '📏 Metro'
                              if (nome === 'Peso') nomeFormatado = '⚖️ Peso'
                              
                              return (
                                <span key={nome} className="mr-2">
                                  {nomeFormatado}: <span className="font-medium">{valor}</span>
                                </span>
                              )
                            })}
                        </div>
                      )}
                      <p className={`text-sm ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-500'}`}>
                        {formatPrice(item.preco)} cada
                      </p>
                    </div>

                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-red-500 ${tema === 'escuro' ? 'hover:bg-red-900/20' : 'hover:bg-red-50'} transition-colors flex-shrink-0`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Linha 2: Controles de Quantidade + Preço Total */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onUpdateQuantity(item.id, item.quantidade - 1)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${tema === 'escuro' ? 'bg-gray-600 hover:bg-gray-500' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      
                      <span className={`font-semibold min-w-[2.5rem] text-center ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                        {item.quantidade}
                      </span>
                      
                      <button
                        onClick={() => onUpdateQuantity(item.id, item.quantidade + 1)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${tema === 'escuro' ? 'bg-gray-600 hover:bg-gray-500' : 'bg-gray-200 hover:bg-gray-300'} transition-colors`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <span className="font-bold text-lg" style={{ color: corPrimaria }}>
                      {formatPrice(item.preco * item.quantidade)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className={`p-6 border-t ${tema === 'escuro' ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="flex justify-between items-center mb-6">
              <div>
                <p className={`text-sm ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-500'}`}>
                  Total do Pedido
                </p>
                <p className="text-3xl font-bold" style={{ color: corPrimaria }}>
                  {formatPrice(total)}
                </p>
              </div>
              <div className={`text-right text-sm ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-500'}`}>
                {totalItems} {totalItems === 1 ? 'item' : 'itens'}
              </div>
            </div>

            <button
              onClick={onCheckout}
              className="w-full py-4 rounded-2xl text-white font-bold text-lg transition-all hover:scale-[1.02] shadow-lg mb-4"
              style={{ backgroundColor: corPrimaria }}
            >
              Continuar para Checkout
            </button>

            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className={`flex-1 py-3 rounded-xl font-semibold ${tema === 'escuro' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'} transition-colors`}
              >
                Continuar Comprando
              </button>
              <button
                onClick={onClearCart}
                className={`px-6 py-3 rounded-xl font-semibold ${tema === 'escuro' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'} transition-colors`}
              >
                Limpar Carrinho
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CarrinhoModal
