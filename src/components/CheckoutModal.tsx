
import React, { useState } from 'react'
import {ArrowLeft, X, User, MapPin, CreditCard, MessageCircleDashed as MessageCircle} from 'lucide-react'
import { lumi } from '../lib/lumi'
import toast from 'react-hot-toast'

interface CartItem {
  id: string
  nome: string
  preco: number
  quantidade: number
  imagem?: string
  variacoes?: Record<string, string>
}

interface CheckoutModalProps {
  isOpen: boolean
  onClose: () => void
  onBack: () => void
  items: CartItem[]
  corPrimaria: string
  tema: 'claro' | 'escuro'
  telefoneContato: string
  nomeRevenda: string
  onOrderComplete?: (items: CartItem[]) => void
}

const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onBack,
  items,
  corPrimaria,
  tema,
  telefoneContato,
  nomeRevenda,
  onOrderComplete
}) => {
  const [step, setStep] = useState<'dados' | 'pagamento'>('dados')
  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    endereco: '',
    bairro: '',
    cidade: '',
    complemento: '',
    formaPagamento: '',
    observacoes: ''
  })

  if (!isOpen) return null

  const total = items.reduce((sum, item) => sum + (item.preco * item.quantidade), 0)
  const totalItems = items.reduce((sum, item) => sum + item.quantidade, 0)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price)
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const isFormValid = () => {
    if (step === 'dados') {
      return formData.nome && formData.telefone && formData.endereco && formData.bairro && formData.cidade
    }
    return formData.formaPagamento
  }

  const handleContinue = () => {
    if (step === 'dados') {
      setStep('pagamento')
    } else {
      handleFinalizeOrder()
    }
  }

  const handleFinalizeOrder = async () => {
    try {
      // Criar mensagem para WhatsApp
      const itemsList = items.map(item => {
        let itemText = `• ${item.nome}`
        
        // Adicionar variações se existirem
        if (item.variacoes && Object.keys(item.variacoes).length > 0) {
          const variacoesText = Object.entries(item.variacoes)
            .map(([nome, valor]) => `${nome}: ${valor}`)
            .join(', ')
          itemText += ` (${variacoesText})`
        }
        
        itemText += ` - ${item.quantidade}x - ${formatPrice(item.preco * item.quantidade)}`
        return itemText
      }).join('\n')

      const message = `🛍️ *NOVO PEDIDO - ${nomeRevenda}*

*PRODUTOS:*
${itemsList}

*TOTAL: ${formatPrice(total)}*

*DADOS DO CLIENTE:*
👤 Nome: ${formData.nome}
📱 Telefone: ${formData.telefone}

*ENDEREÇO DE ENTREGA:*
📍 ${formData.endereco}
🏘️ Bairro: ${formData.bairro}
🏙️ Cidade: ${formData.cidade}
${formData.complemento ? `🏢 Complemento: ${formData.complemento}` : ''}

*FORMA DE PAGAMENTO:*
💳 ${formData.formaPagamento}

${formData.observacoes ? `*OBSERVAÇÕES:*\n📝 ${formData.observacoes}` : ''}

_Pedido realizado através do catálogo digital_`

      // Decrementar estoque de cada produto
      console.log('📦 Decrementando estoque dos produtos...')
      for (const item of items) {
        try {
          // Buscar produto atual para obter estoque atual
          const produto = await lumi.entities.produtos.get(item.id)
          
          if (produto) {
            const estoqueAtual = produto.estoque || 0
            const novoEstoque = Math.max(0, estoqueAtual - item.quantidade)
            
            await lumi.entities.produtos.update(item.id, {
              estoque: novoEstoque,
              updatedAt: new Date().toISOString()
            })
            
            console.log(`✅ ${item.nome}: ${estoqueAtual} → ${novoEstoque}`)
          }
        } catch (error) {
          console.error(`❌ Erro ao atualizar estoque de ${item.nome}:`, error)
          // Continuar mesmo se um item falhar
        }
      }

      // Abrir WhatsApp
      const phoneNumber = telefoneContato.replace(/\D/g, '')
      const whatsappUrl = `https://wa.me/55${phoneNumber}?text=${encodeURIComponent(message)}`
      window.open(whatsappUrl, '_blank')
      
      // Notificar sucesso
      toast.success('Pedido enviado! Estoque atualizado com sucesso.')
      
      // Limpar carrinho através do callback
      if (onOrderComplete) {
        onOrderComplete(items)
      }
      
      // Fechar modal
      onClose()
    } catch (error) {
      console.error('❌ Erro ao finalizar pedido:', error)
      toast.error('Erro ao processar pedido. Tente novamente.')
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50 md:items-center">
      <div className={`${tema === 'escuro' ? 'bg-gray-800' : 'bg-white'} w-full max-w-md rounded-t-3xl md:rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[95vh]`}>
        {/* Header */}
        <div className={`flex items-center justify-between p-6 border-b ${tema === 'escuro' ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex items-center">
            <button
              onClick={step === 'dados' ? onBack : () => setStep('dados')}
              className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${tema === 'escuro' ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors`}
            >
              <ArrowLeft className={`w-5 h-5 ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-500'}`} />
            </button>
            <div>
              <h3 className={`text-lg font-bold ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                📦 Finalizar Pedido
              </h3>
              <p className={`text-sm ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-500'}`}>
                {step === 'dados' ? 'Dados Pessoais' : 'Forma de Pagamento'}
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

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'dados' ? (
            <div className="space-y-6">
              {/* Dados Pessoais */}
              <div>
                <div className="flex items-center mb-4">
                  <User className={`w-5 h-5 mr-3 ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-500'}`} />
                  <h4 className={`text-lg font-semibold ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                    Dados Pessoais
                  </h4>
                </div>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Nome completo *"
                    value={formData.nome}
                    onChange={(e) => handleInputChange('nome', e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:border-transparent transition-all ${
                      tema === 'escuro' 
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    style={{ '--tw-ring-color': corPrimaria } as React.CSSProperties}
                  />
                  <input
                    type="text"
                    placeholder="Telefone/WhatsApp *"
                    value={formData.telefone}
                    onChange={(e) => handleInputChange('telefone', e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:border-transparent transition-all ${
                      tema === 'escuro' 
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    style={{ '--tw-ring-color': corPrimaria } as React.CSSProperties}
                  />
                </div>
              </div>

              {/* Endereço de Entrega */}
              <div>
                <div className="flex items-center mb-4">
                  <MapPin className={`w-5 h-5 mr-3 ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-500'}`} />
                  <h4 className={`text-lg font-semibold ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                    Endereço de Entrega
                  </h4>
                </div>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Rua, número *"
                    value={formData.endereco}
                    onChange={(e) => handleInputChange('endereco', e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:border-transparent transition-all ${
                      tema === 'escuro' 
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    style={{ '--tw-ring-color': corPrimaria } as React.CSSProperties}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Bairro *"
                      value={formData.bairro}
                      onChange={(e) => handleInputChange('bairro', e.target.value)}
                      className={`px-4 py-3 rounded-xl border focus:ring-2 focus:border-transparent transition-all ${
                        tema === 'escuro' 
                          ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      style={{ '--tw-ring-color': corPrimaria } as React.CSSProperties}
                    />
                    <input
                      type="text"
                      placeholder="Cidade *"
                      value={formData.cidade}
                      onChange={(e) => handleInputChange('cidade', e.target.value)}
                      className={`px-4 py-3 rounded-xl border focus:ring-2 focus:border-transparent transition-all ${
                        tema === 'escuro' 
                          ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                      style={{ '--tw-ring-color': corPrimaria } as React.CSSProperties}
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Complemento (apartamento, bloco, etc)"
                    value={formData.complemento}
                    onChange={(e) => handleInputChange('complemento', e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:border-transparent transition-all ${
                      tema === 'escuro' 
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                    style={{ '--tw-ring-color': corPrimaria } as React.CSSProperties}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Forma de Pagamento */}
              <div>
                <div className="flex items-center mb-4">
                  <CreditCard className={`w-5 h-5 mr-3 ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-500'}`} />
                  <h4 className={`text-lg font-semibold ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                    Forma de Pagamento
                  </h4>
                </div>
                <div className="space-y-3">
                  {['Dinheiro', 'Cartão de Crédito', 'Cartão de Débito', 'PIX', 'VR/VA'].map((opcao) => (
                    <label
                      key={opcao}
                      className={`flex items-center p-4 rounded-xl border cursor-pointer transition-all ${
                        formData.formaPagamento === opcao
                          ? tema === 'escuro' 
                            ? 'bg-gray-700 border-gray-500' 
                            : 'bg-blue-50 border-blue-200'
                          : tema === 'escuro'
                          ? 'bg-gray-700 border-gray-600 hover:bg-gray-600'
                          : 'bg-white border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="formaPagamento"
                        value={opcao}
                        checked={formData.formaPagamento === opcao}
                        onChange={(e) => handleInputChange('formaPagamento', e.target.value)}
                        className="sr-only"
                      />
                      <div 
                        className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${
                          formData.formaPagamento === opcao 
                            ? 'border-blue-500' 
                            : 'border-gray-300'
                        }`}
                      >
                        {formData.formaPagamento === opcao && (
                          <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                        )}
                      </div>
                      <span className={`font-medium ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                        {opcao}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Observações */}
              <div>
                <h4 className={`text-lg font-semibold mb-3 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                  Observações
                </h4>
                <textarea
                  placeholder="Observações adicionais (opcional)"
                  value={formData.observacoes}
                  onChange={(e) => handleInputChange('observacoes', e.target.value)}
                  rows={3}
                  className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:border-transparent transition-all resize-none ${
                    tema === 'escuro' 
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  style={{ '--tw-ring-color': corPrimaria } as React.CSSProperties}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer com Botão */}
        <div className={`p-6 border-t ${tema === 'escuro' ? 'border-gray-700' : 'border-gray-200'} bg-white`}>
          {step === 'pagamento' && (
            <div className="flex justify-between items-center mb-4">
              <div>
                <p className={`text-sm ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-500'}`}>
                  Total do Pedido
                </p>
                <p className="text-2xl font-bold" style={{ color: corPrimaria }}>
                  {formatPrice(total)}
                </p>
              </div>
              <div className={`text-right text-sm ${tema === 'escuro' ? 'text-gray-400' : 'text-gray-500'}`}>
                {totalItems} {totalItems === 1 ? 'item' : 'itens'}
              </div>
            </div>
          )}

          <button
            onClick={handleContinue}
            disabled={!isFormValid()}
            className={`w-full py-4 rounded-2xl text-white font-bold text-lg transition-all shadow-lg flex items-center justify-center ${
              isFormValid() 
                ? 'hover:scale-[1.02]' 
                : 'opacity-50 cursor-not-allowed'
            }`}
            style={{ backgroundColor: isFormValid() ? corPrimaria : '#9CA3AF' }}
          >
            {step === 'dados' ? (
              <>
                Continuar
              </>
            ) : (
              <>
                <MessageCircle className="w-5 h-5 mr-3" />
                Enviar Pedido via WhatsApp
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default CheckoutModal
