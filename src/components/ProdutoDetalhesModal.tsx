import React from 'react'
import {X, ShoppingCart, Heart, Share2, Tag} from 'lucide-react'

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

interface ProdutoDetalhesModalProps {
  isOpen: boolean
  onClose: () => void
  produto: Produto | null
  onAddToCart: (produto: Produto, event?: React.MouseEvent, variacoes?: Record<string, string>) => void
  onToggleFavorite: (id: string) => void
  isFavorite: boolean
  corPrimaria: string
  corSecundaria: string
  corBotaoComprar: string
  corPrecoProduto: string
  tema: 'claro' | 'escuro'
}

const ProdutoDetalhesModal: React.FC<ProdutoDetalhesModalProps> = ({
  isOpen,
  onClose,
  produto,
  onAddToCart,
  onToggleFavorite,
  isFavorite,
  corPrimaria,
  corSecundaria,
  corBotaoComprar,
  corPrecoProduto,
  tema
}) => {
  const [showShareToast, setShowShareToast] = React.useState(false)
  const [selectedImageIndex, setSelectedImageIndex] = React.useState(0)
  const [selectedVariacoes, setSelectedVariacoes] = React.useState<Record<string, string>>({})

  // Identificar tipos de variações - suportar AMBOS os formatos (objeto e-commerce e array)
  const variacoes = produto?.variacoes
  
  // Formato e-commerce: { Cor/Voltagem/Metro/etc: [...], combinacoes: [...] }
  const isFormatoEcommerce = variacoes && typeof variacoes === 'object' && !Array.isArray(variacoes)
  
  let variacaoCor: any = null
  let variacaoTamanho: any = null
  let variacaoVoltagem: any = null
  let variacaoTamanhoCm: any = null
  let variacaoMetro: any = null
  let variacaoPeso: any = null
  let outrasVariacoes: any[] = []
  
  if (isFormatoEcommerce) {
    // Formato e-commerce (objeto)
    const varEcommerce = variacoes as any
    
    // IMPORTANTE: Verificar se TEM Cor antes de processar
    const temCor = varEcommerce.Cor && Array.isArray(varEcommerce.Cor) && varEcommerce.Cor.length > 0
    
    // Cor (APENAS se existir)
    if (temCor) {
      variacaoCor = {
        nome: 'Cor',
        valores: varEcommerce.Cor.map((cor: string) => ({ valor: cor }))
      }
    }
    
    // Tamanho (APENAS quando há TamanhoPorCor - ou seja, quando tem Cor)
    if (temCor && varEcommerce.TamanhoPorCor) {
      const todosOsTamanhos = new Set<string>()
      Object.values(varEcommerce.TamanhoPorCor).forEach((tamanhos: any) => {
        if (Array.isArray(tamanhos)) {
          tamanhos.forEach((t: string) => todosOsTamanhos.add(t))
        }
      })
      if (todosOsTamanhos.size > 0) {
        variacaoTamanho = {
          nome: 'Tamanho',
          valores: Array.from(todosOsTamanhos).map((tam: string) => ({ valor: tam }))
        }
      }
    }
    
    // Voltagem (APENAS se NÃO tiver Cor)
    if (!temCor && varEcommerce.Voltagem && Array.isArray(varEcommerce.Voltagem) && varEcommerce.Voltagem.length > 0) {
      variacaoVoltagem = {
        nome: 'Voltagem',
        valores: varEcommerce.Voltagem.map((volt: string) => ({ valor: volt }))
      }
    }
    
    // Tamanho (cm) (APENAS se NÃO tiver Cor)
    if (!temCor && varEcommerce['Tamanho (cm)'] && Array.isArray(varEcommerce['Tamanho (cm)']) && varEcommerce['Tamanho (cm)'].length > 0) {
      variacaoTamanhoCm = {
        nome: 'Tamanho (cm)',
        valores: varEcommerce['Tamanho (cm)'].map((tam: string) => ({ valor: tam }))
      }
    }
    
    // Metro (APENAS se NÃO tiver Cor)
    if (!temCor && varEcommerce.Metro && Array.isArray(varEcommerce.Metro) && varEcommerce.Metro.length > 0) {
      variacaoMetro = {
        nome: 'Metro',
        valores: varEcommerce.Metro.map((metro: string) => ({ valor: metro }))
      }
    }
    
    // Peso (APENAS se NÃO tiver Cor)
    if (!temCor && varEcommerce.Peso && Array.isArray(varEcommerce.Peso) && varEcommerce.Peso.length > 0) {
      variacaoPeso = {
        nome: 'Peso',
        valores: varEcommerce.Peso.map((peso: string) => ({ valor: peso }))
      }
    }
  } else if (Array.isArray(variacoes)) {
    // Formato array
    variacaoCor = variacoes.find(v => v.nome === 'Cor')
    variacaoTamanho = variacoes.find(v => v.nome === 'Tamanho')
    variacaoVoltagem = variacoes.find(v => v.nome === 'Voltagem')
    variacaoTamanhoCm = variacoes.find(v => v.nome === 'Tamanho (cm)')
    variacaoMetro = variacoes.find(v => v.nome === 'Metro')
    variacaoPeso = variacoes.find(v => v.nome === 'Peso')
    outrasVariacoes = variacoes.filter(v => 
      v.nome !== 'Cor' && 
      v.nome !== 'Tamanho' &&
      v.nome !== 'Voltagem' &&
      v.nome !== 'Tamanho (cm)' &&
      v.nome !== 'Metro' &&
      v.nome !== 'Peso'
    )
  }

  // Primeira cor disponível (valor estável)
  const primeiraCor = variacaoCor?.valores[0]?.valor || ''
  
  // Cor efetivamente selecionada (usa seleção do usuário ou padrão)
  const corSelecionada = selectedVariacoes['cor'] || primeiraCor

  // ✨ NOVA LÓGICA: Tamanhos disponíveis apenas para a cor selecionada
  const tamanhosDisponiveis = React.useMemo(() => {
    // Se não tem variação de tamanho, retorna vazio
    if (!variacaoTamanho) return []
    
    // Se não tem variação de cor, mostra todos os tamanhos
    if (!variacaoCor) return variacaoTamanho.valores
    
    // Se não há cor selecionada ainda, retorna vazio (força usuário selecionar cor primeiro)
    if (!corSelecionada) return []
    
    // ✅ FORMATO E-COMMERCE: Usar TamanhoPorCor se disponível
    if (isFormatoEcommerce && variacoes && typeof variacoes === 'object' && 'TamanhoPorCor' in variacoes) {
      const varEcommerce = variacoes as any
      const tamanhosParaCor = varEcommerce.TamanhoPorCor[corSelecionada] || []
      return tamanhosParaCor.map((tam: string) => ({ valor: tam }))
    }
    
    // ✅ FORMATO ANTIGO: Filtra tamanhos disponíveis (estoque > 0)
    return variacaoTamanho.valores.filter((tamanho: any) => {
      // Se o tamanho não tem controle de estoque individual, considera disponível
      if (tamanho.estoque === undefined) return true
      // Se tem estoque definido, só mostra se > 0
      return tamanho.estoque > 0
    })
  }, [variacaoTamanho, corSelecionada, isFormatoEcommerce, variacoes, variacaoCor])

  // Auto-selecionar primeira cor ao abrir (APENAS SE NÃO TIVER SELEÇÃO)
  React.useEffect(() => {
    if (isOpen && produto && variacaoCor && primeiraCor && !selectedVariacoes['cor']) {
      setSelectedVariacoes({
        cor: primeiraCor,
        tamanho: '' // Força usuário a escolher tamanho após escolher cor
      })
    }
  }, [isOpen, produto?._id, primeiraCor])

  if (!isOpen || !produto) return null

  // Calcular preço baseado nas variações selecionadas
  const calcularPrecoAtual = () => {
    let precoBase = produto.preco_promocional && produto.preco_promocional > 0 ? produto.preco_promocional : produto.preco
    
    // Se houver variações selecionadas, verificar se alguma tem preço específico
    if (produto.variacoes && Array.isArray(produto.variacoes) && Object.keys(selectedVariacoes).length > 0) {
      for (const variacao of produto.variacoes) {
        const valorSelecionado = selectedVariacoes[variacao.nome.toLowerCase()]
        if (valorSelecionado) {
          const opcao = variacao.valores.find(v => v.valor === valorSelecionado)
          if (opcao?.preco && opcao.preco > 0) {
            precoBase = opcao.preco
            break // Usar o primeiro preço específico encontrado
          }
        }
      }
    }
    
    return precoBase
  }

  const precoAtual = calcularPrecoAtual()

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(price)
  }

  const handleShare = async () => {
    // Criar URL específica do produto
    const productUrl = `${window.location.origin}/catalogo/${produto.revenda_id}/produto/${produto._id}`
    
    const shareData = {
      title: produto.nome,
      text: `${produto.nome} - ${formatPrice(produto.preco)}\n${produto.descricao || ''}`,
      url: productUrl
    }

    try {
      // Tentar usar Web Share API (mobile)
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        // Fallback: copiar link
        await navigator.clipboard.writeText(productUrl)
        setShowShareToast(true)
        setTimeout(() => setShowShareToast(false), 3000)
      }
    } catch (error) {
      console.error('Erro ao compartilhar:', error)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div 
        className={`relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl ${
          tema === 'escuro' ? 'bg-gray-800' : 'bg-white'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Botão Fechar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/90 hover:bg-white flex items-center justify-center transition-all shadow-lg"
        >
          <X className="w-6 h-6 text-gray-800" />
        </button>

        <div className="grid md:grid-cols-2 gap-6 p-6">
          {/* Coluna Esquerda - Imagem */}
          <div className="relative">
            {produto.imagens && produto.imagens.length > 0 ? (
              <div className="relative rounded-xl overflow-hidden">
                <img
                  src={produto.imagens[selectedImageIndex]}
                  alt={produto.nome}
                  className="w-full h-96 object-cover"
                />
                
                {/* Badge de Destaque */}
                {produto.destaque && (
                  <div className="absolute top-4 left-4 bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center shadow-lg">
                    ⭐ DESTAQUE
                  </div>
                )}


              </div>
            ) : (
              <div className="w-full h-96 bg-gray-200 rounded-xl flex items-center justify-center">
                <Tag className="w-16 h-16 text-gray-400" />
              </div>
            )}

            {/* Miniaturas (se houver mais imagens) */}
            {produto.imagens && produto.imagens.length > 1 && (
              <div className="flex gap-2 mt-4 overflow-x-auto">
                {produto.imagens.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`${produto.nome} - ${idx + 1}`}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`w-20 h-20 rounded-lg object-cover cursor-pointer transition-all ${
                      selectedImageIndex === idx
                        ? 'ring-4 ring-offset-2 opacity-100 scale-105'
                        : 'opacity-60 hover:opacity-100'
                    }`}
                    style={selectedImageIndex === idx ? { ringColor: corPrimaria } : {}}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Coluna Direita - Informações */}
          <div className="flex flex-col">
            {/* Categoria */}
            <span 
              className="inline-block px-4 py-2 text-sm font-medium rounded-full text-white mb-4 w-fit"
              style={{ backgroundColor: corSecundaria }}
            >
              {produto.categoria}
            </span>

            {/* Nome */}
            <h2 className={`text-3xl font-bold mb-4 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
              {produto.nome}
            </h2>

            {/* Preço */}
            <div className="mb-6">
              {produto.preco_promocional && produto.preco_promocional > 0 && precoAtual === (produto.preco_promocional) ? (
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    <span className="text-2xl font-bold text-gray-400 line-through">
                      {formatPrice(produto.preco)}
                    </span>
                    <span className="px-3 py-1 bg-red-500 text-white text-sm font-bold rounded-full">
                      {Math.round(((produto.preco - produto.preco_promocional) / produto.preco) * 100)}% OFF
                    </span>
                  </div>
                  <span className="text-4xl font-bold" style={{ color: corPrecoProduto }}>
                    {formatPrice(precoAtual)}
                  </span>
                  <p className="text-sm mt-2 text-green-600 font-medium">
                    💰 Economize {formatPrice(produto.preco - produto.preco_promocional)}
                  </p>
                </div>
              ) : (
                <span className="text-4xl font-bold" style={{ color: corPrecoProduto }}>
                  {formatPrice(precoAtual)}
                </span>
              )}
              {produto.estoque !== undefined && produto.estoque < 10 && (
                <p className="text-sm mt-2 text-orange-600 font-medium">
                  ⚠️ Apenas {produto.estoque} unidades em estoque
                </p>
              )}
            </div>

            {/* SELEÇÃO DE COR (se existir) */}
            {variacaoCor && (
              <div className="mb-6">
                <label className={`block text-base font-bold mb-3 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                  Cor: <span className="font-normal text-gray-600">{corSelecionada}</span>
                </label>
                <div className="flex flex-wrap gap-3">
                  {variacaoCor.valores.map((cor, idx) => {
                    const isSelected = corSelecionada === cor.valor
                    const isEsgotado = cor.estoque !== undefined && cor.estoque === 0
                    return (
                      <button
                        key={idx}
                        onClick={() => !isEsgotado && setSelectedVariacoes(prev => ({ 
                          ...prev, 
                          cor: cor.valor,
                          tamanho: '' // Resetar tamanho ao mudar cor
                        }))}
                        disabled={isEsgotado}
                        className={`px-5 py-3 rounded-lg border-2 transition-all font-medium ${
                          isEsgotado
                            ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                            : isSelected
                            ? 'border-blue-500 bg-blue-500 text-white shadow-md scale-105'
                            : tema === 'escuro'
                            ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-blue-400 hover:bg-gray-600'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-blue-400 hover:bg-gray-50'
                        }`}
                      >
                        {cor.valor}
                        {isEsgotado && <span className="text-xs ml-1">(Esgotado)</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* SELEÇÃO DE TAMANHO (se existir e se cor estiver selecionada) */}
            {variacaoTamanho && corSelecionada && (
              <div className="mb-6">
                <label className={`block text-base font-bold mb-3 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                  Tamanho: <span className="font-normal text-gray-600">{selectedVariacoes['tamanho'] || 'Selecione'}</span>
                </label>
                <div className="flex flex-wrap gap-3">
                  {tamanhosDisponiveis.map((tamanho, idx) => {
                    const isSelected = selectedVariacoes['tamanho'] === tamanho.valor
                    const isEsgotado = tamanho.estoque !== undefined && tamanho.estoque === 0
                    return (
                      <button
                        key={idx}
                        onClick={() => !isEsgotado && setSelectedVariacoes(prev => ({ ...prev, tamanho: tamanho.valor }))}
                        disabled={isEsgotado}
                        className={`px-5 py-3 rounded-lg border-2 transition-all font-medium ${
                          isEsgotado
                            ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                            : isSelected
                            ? 'border-blue-500 bg-blue-500 text-white shadow-md scale-105'
                            : tema === 'escuro'
                            ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-blue-400 hover:bg-gray-600'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-blue-400 hover:bg-gray-50'
                        }`}
                      >
                        {tamanho.valor}
                        {isEsgotado && <span className="text-xs ml-1">(Esgotado)</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* SELEÇÃO DE VOLTAGEM (se existir) */}
            {variacaoVoltagem && (
              <div className="mb-6">
                <label className={`block text-base font-bold mb-3 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                  Voltagem: <span className="font-normal text-gray-600">{selectedVariacoes['voltagem'] || 'Selecione'}</span>
                </label>
                <div className="flex flex-wrap gap-3">
                  {variacaoVoltagem.valores.map((voltagem, idx) => {
                    const isSelected = selectedVariacoes['voltagem'] === voltagem.valor
                    const isEsgotado = voltagem.estoque !== undefined && voltagem.estoque === 0
                    return (
                      <button
                        key={idx}
                        onClick={() => !isEsgotado && setSelectedVariacoes(prev => ({ ...prev, voltagem: voltagem.valor }))}
                        disabled={isEsgotado}
                        className={`px-5 py-3 rounded-lg border-2 transition-all font-medium ${
                          isEsgotado
                            ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                            : isSelected
                            ? 'border-blue-500 bg-blue-500 text-white shadow-md scale-105'
                            : tema === 'escuro'
                            ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-blue-400 hover:bg-gray-600'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-blue-400 hover:bg-gray-50'
                        }`}
                      >
                        ⚡ {voltagem.valor}
                        {isEsgotado && <span className="text-xs ml-1">(Esgotado)</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* SELEÇÃO DE TAMANHO (CM) (se existir) */}
            {variacaoTamanhoCm && (
              <div className="mb-6">
                <label className={`block text-base font-bold mb-3 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                  Tamanho (cm): <span className="font-normal text-gray-600">{selectedVariacoes['tamanho (cm)'] || 'Selecione'}</span>
                </label>
                <div className="flex flex-wrap gap-3">
                  {variacaoTamanhoCm.valores.map((tamanho, idx) => {
                    const isSelected = selectedVariacoes['tamanho (cm)'] === tamanho.valor
                    const isEsgotado = tamanho.estoque !== undefined && tamanho.estoque === 0
                    return (
                      <button
                        key={idx}
                        onClick={() => !isEsgotado && setSelectedVariacoes(prev => ({ ...prev, 'tamanho (cm)': tamanho.valor }))}
                        disabled={isEsgotado}
                        className={`px-5 py-3 rounded-lg border-2 transition-all font-medium ${
                          isEsgotado
                            ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                            : isSelected
                            ? 'border-blue-500 bg-blue-500 text-white shadow-md scale-105'
                            : tema === 'escuro'
                            ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-blue-400 hover:bg-gray-600'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-blue-400 hover:bg-gray-50'
                        }`}
                      >
                        📐 {tamanho.valor} cm
                        {isEsgotado && <span className="text-xs ml-1">(Esgotado)</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* SELEÇÃO DE METRO (se existir) */}
            {variacaoMetro && (
              <div className="mb-6">
                <label className={`block text-base font-bold mb-3 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                  Metro: <span className="font-normal text-gray-600">{selectedVariacoes['metro'] || 'Selecione'}</span>
                </label>
                <div className="flex flex-wrap gap-3">
                  {variacaoMetro.valores.map((metro, idx) => {
                    const isSelected = selectedVariacoes['metro'] === metro.valor
                    const isEsgotado = metro.estoque !== undefined && metro.estoque === 0
                    return (
                      <button
                        key={idx}
                        onClick={() => !isEsgotado && setSelectedVariacoes(prev => ({ ...prev, metro: metro.valor }))}
                        disabled={isEsgotado}
                        className={`px-5 py-3 rounded-lg border-2 transition-all font-medium ${
                          isEsgotado
                            ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                            : isSelected
                            ? 'border-blue-500 bg-blue-500 text-white shadow-md scale-105'
                            : tema === 'escuro'
                            ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-blue-400 hover:bg-gray-600'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-blue-400 hover:bg-gray-50'
                        }`}
                      >
                        📏 {metro.valor} m
                        {isEsgotado && <span className="text-xs ml-1">(Esgotado)</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* SELEÇÃO DE PESO (se existir) */}
            {variacaoPeso && (
              <div className="mb-6">
                <label className={`block text-base font-bold mb-3 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                  Peso: <span className="font-normal text-gray-600">{selectedVariacoes['peso'] || 'Selecione'}</span>
                </label>
                <div className="flex flex-wrap gap-3">
                  {variacaoPeso.valores.map((peso, idx) => {
                    const isSelected = selectedVariacoes['peso'] === peso.valor
                    const isEsgotado = peso.estoque !== undefined && peso.estoque === 0
                    return (
                      <button
                        key={idx}
                        onClick={() => !isEsgotado && setSelectedVariacoes(prev => ({ ...prev, peso: peso.valor }))}
                        disabled={isEsgotado}
                        className={`px-5 py-3 rounded-lg border-2 transition-all font-medium ${
                          isEsgotado
                            ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                            : isSelected
                            ? 'border-blue-500 bg-blue-500 text-white shadow-md scale-105'
                            : tema === 'escuro'
                            ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-blue-400 hover:bg-gray-600'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-blue-400 hover:bg-gray-50'
                        }`}
                      >
                        ⚖️ {peso.valor} kg
                        {isEsgotado && <span className="text-xs ml-1">(Esgotado)</span>}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* OUTRAS VARIAÇÕES (que não sejam os tipos padrão) */}
            {outrasVariacoes && outrasVariacoes.length > 0 && (
              <div className="mb-6 space-y-6">
                {outrasVariacoes.map((variacao, varIndex) => (
                  <div key={varIndex}>
                    <label className={`block text-base font-bold mb-3 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                      {variacao.nome}:
                    </label>
                    <div className="flex flex-wrap gap-3">
                      {variacao.valores.map((valor, valIndex) => {
                        const isSelected = selectedVariacoes[variacao.nome.toLowerCase()] === valor.valor
                        const isEsgotado = valor.estoque !== undefined && valor.estoque === 0
                        return (
                          <button
                            key={valIndex}
                            onClick={() => !isEsgotado && setSelectedVariacoes(prev => ({ ...prev, [variacao.nome.toLowerCase()]: valor.valor }))}
                            disabled={isEsgotado}
                            className={`px-5 py-2.5 rounded-lg border-2 transition-all font-medium text-sm ${
                              isEsgotado
                                ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                                : isSelected
                                ? 'border-blue-500 bg-blue-500 text-white shadow-md'
                                : tema === 'escuro'
                                ? 'border-gray-600 bg-gray-700 text-gray-300 hover:border-blue-400 hover:bg-gray-600'
                                : 'border-gray-300 bg-white text-gray-700 hover:border-blue-400 hover:bg-gray-50'
                            }`}
                          >
                            {valor.valor}
                            {isEsgotado && <span className="text-xs ml-1">(Esgotado)</span>}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Descrição */}
            {produto.descricao && (
              <div className="mb-6">
                <h3 className={`text-lg font-semibold mb-2 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                  Descrição
                </h3>
                <div 
                  className={`text-base leading-relaxed ${tema === 'escuro' ? 'text-gray-300' : 'text-gray-600'}`}
                  dangerouslySetInnerHTML={{ __html: produto.descricao }}
                  style={{
                    whiteSpace: 'pre-wrap',
                    wordWrap: 'break-word'
                  }}
                />
              </div>
            )}

            {/* Tags */}
            {produto.tags && produto.tags.length > 0 && (
              <div className="mb-6">
                <h3 className={`text-sm font-semibold mb-2 ${tema === 'escuro' ? 'text-white' : 'text-gray-900'}`}>
                  Tags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {produto.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className={`px-3 py-1 text-xs rounded-full ${
                        tema === 'escuro' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Botões de Ação */}
            <div className="mt-auto pt-6 border-t flex gap-3">
              <button
                onClick={handleShare}
                className={`flex-1 py-4 rounded-xl font-semibold transition-all hover:scale-105 ${
                  tema === 'escuro' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Share2 className="w-5 h-5 inline mr-2" />
                Compartilhar
              </button>
              
              <button
                onClick={() => {
                  // Criar produto temporário com preço correto
                  const produtoComPrecoAtual = { ...produto, preco: precoAtual, preco_promocional: undefined }
                  onAddToCart(produtoComPrecoAtual, undefined, selectedVariacoes)
                  onClose()
                }}
                className="flex-1 py-4 rounded-xl text-white font-bold transition-all hover:scale-105 shadow-lg"
                style={{ backgroundColor: corBotaoComprar }}
              >
                <ShoppingCart className="w-5 h-5 inline mr-2" />
                Adicionar ao Carrinho
              </button>
            </div>
          </div>
        </div>

        {/* Toast de Compartilhamento */}
        {showShareToast && (
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20 animate-bounce">
            <div 
              className="px-6 py-3 rounded-xl shadow-lg text-white font-semibold flex items-center space-x-2"
              style={{ backgroundColor: corPrimaria }}
            >
              <Share2 className="w-5 h-5" />
              <span>Link copiado! ✅</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProdutoDetalhesModal
