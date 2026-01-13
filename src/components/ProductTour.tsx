import React, { useState, useEffect } from 'react'
import {ArrowRight, X, Check} from 'lucide-react'

interface TourStep {
  targetId: string
  title: string
  description: string
  action?: 'click' | 'fill' | 'select' | 'check'
  waitForAction?: boolean
  position?: 'top' | 'bottom' | 'left' | 'right'
}

interface ProductTourProps {
  isActive: boolean
  onComplete: () => void
  onSkip: () => void
  onOpenCategoriaModal?: () => void
}

const ProductTour: React.FC<ProductTourProps> = ({ isActive, onComplete, onSkip, onOpenCategoriaModal }) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [, forceUpdate] = useState(0)
  const [isMobile, setIsMobile] = useState(false)

  // Detectar se é mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const steps: TourStep[] = [
    {
      targetId: 'tour-produto-nome',
      title: 'Nome do Produto',
      description: 'Comece digitando o nome do seu produto. Ex: Camiseta Básica, Smartphone, etc.',
      action: 'fill',
      waitForAction: true,
      position: 'bottom'
    },
    {
      targetId: 'tour-produto-preco',
      title: 'Preço do Produto',
      description: 'Defina o preço de venda do produto em reais (R$).',
      action: 'fill',
      waitForAction: true,
      position: 'bottom'
    },
    {
      targetId: 'tour-produto-preco-promocional',
      title: 'Preço Promocional (Opcional)',
      description: 'Se o produto está em promoção, adicione o preço promocional. Caso contrário, pode pular.',
      position: 'bottom'
    },
    {
      targetId: 'tour-produto-gerenciar-categorias',
      title: 'Gerenciar Categorias',
      description: 'Clique aqui para criar ou gerenciar as categorias dos seus produtos.',
      action: 'click',
      position: 'left'
    },
    {
      targetId: 'tour-produto-categoria-select',
      title: 'Selecionar Categoria',
      description: 'Agora selecione a categoria do produto que você acabou de criar.',
      action: 'select',
      waitForAction: true,
      position: 'bottom'
    },
    {
      targetId: 'tour-produto-estoque',
      title: 'Quantidade em Estoque',
      description: 'Informe quantas unidades você tem disponível para venda.',
      action: 'fill',
      position: 'bottom'
    },
    {
      targetId: 'tour-produto-status',
      title: 'Status do Produto',
      description: 'Escolha se o produto está disponível ou indisponível para venda.',
      action: 'select',
      position: 'bottom'
    },
    {
      targetId: 'tour-produto-destaque',
      title: 'Produto em Destaque',
      description: 'Marque esta opção se quiser destacar o produto no catálogo com um badge especial.',
      action: 'check',
      position: 'right'
    },
    {
      targetId: 'tour-produto-descricao',
      title: 'Descrição do Produto',
      description: 'Use o editor para adicionar uma descrição detalhada com formatação rica (negrito, cores, tamanhos, etc.).',
      position: 'top'
    },
    {
      targetId: 'tour-produto-upload',
      title: 'Upload de Foto',
      description: 'Clique em "Upload" para adicionar fotos do seu produto. Você pode adicionar várias imagens.',
      action: 'click',
      position: 'left'
    },
    {
      targetId: 'tour-produto-colecoes',
      title: 'Coleções (Opcional)',
      description: 'Se você criou coleções, pode selecionar em qual(is) este produto aparecerá.',
      position: 'top'
    },
    {
      targetId: 'tour-produto-variacoes-add',
      title: 'Adicionar Variações',
      description: 'Clique aqui para adicionar variações como Cor, Tamanho, Voltagem, etc.',
      action: 'click',
      position: 'left'
    },
    {
      targetId: 'tour-produto-tags',
      title: 'Tags do Produto',
      description: 'Adicione tags para facilitar a busca e organização (ex: verão, promoção, lançamento).',
      position: 'top'
    },
    {
      targetId: 'tour-produto-criar',
      title: 'Criar Produto',
      description: 'Pronto! Agora clique em "Criar Produto" para finalizar e adicionar ao seu catálogo.',
      action: 'click',
      position: 'top'
    }
  ]

  useEffect(() => {
    if (!isActive) return
    
    const update = () => forceUpdate(v => v + 1)
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [isActive])

  useEffect(() => {
    if (!isActive) return
    
    const targetId = steps[currentStep]?.targetId
    if (!targetId) return
    
    // Se for o passo de gerenciar categorias, adicionar listener ao botão
    if (targetId === 'tour-produto-gerenciar-categorias' && onOpenCategoriaModal) {
      const button = document.getElementById(targetId)
      const handleClick = (e: Event) => {
        e.preventDefault()
        e.stopPropagation()
        onOpenCategoriaModal()
      }
      
      if (button) {
        button.addEventListener('click', handleClick)
        return () => button.removeEventListener('click', handleClick)
      }
    }
    
    const element = document.getElementById(targetId)
    if (element) {
      // No mobile: scroll instantâneo e alinhado ao topo para garantir que o tooltip embaixo fique visível
      // No desktop: scroll suave centralizado
      const isMobileDevice = window.innerWidth < 768
      if (isMobileDevice) {
        element.scrollIntoView({ behavior: 'auto', block: 'start' })
      } else {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
      
      // Aguardar scroll completar - tempos reduzidos para mobile
      const delays = isMobileDevice ? [50, 150] : [100, 300, 500]
      delays.forEach(delay => {
        setTimeout(() => forceUpdate(v => v + 1), delay)
      })
      
      // Elevar o elemento destacado acima de tudo
      element.style.position = 'relative'
      element.style.zIndex = '9999'
      element.style.pointerEvents = 'auto'
      
      // Garantir que todos elementos interativos dentro dele sejam clicáveis
      const interactiveElements = element.querySelectorAll('input, select, textarea, button, label, a')
      interactiveElements.forEach((el) => {
        const htmlEl = el as HTMLElement
        htmlEl.style.position = 'relative'
        htmlEl.style.zIndex = '10000'
        htmlEl.style.pointerEvents = 'auto'
      })
    }
    
    // Cleanup: restaurar estilos ao trocar de passo
    return () => {
      const element = document.getElementById(targetId)
      if (element) {
        element.style.zIndex = ''
        element.style.position = ''
        element.style.pointerEvents = ''
        
        const interactiveElements = element.querySelectorAll('input, select, textarea, button, label, a')
        interactiveElements.forEach((el) => {
          const htmlEl = el as HTMLElement
          htmlEl.style.zIndex = ''
          htmlEl.style.position = ''
          htmlEl.style.pointerEvents = ''
        })
      }
    }
  }, [currentStep, isActive, steps, onOpenCategoriaModal])

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(s => s + 1)
    } else {
      onComplete()
    }
  }

  const getSpotlightStyle = (targetId: string) => {
    const element = document.getElementById(targetId)
    if (!element) return null
    
    // Usar o elemento diretamente (já tem label dentro pela nova estrutura)
    const rect = element.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return null
    
    return {
      top: rect.top - 12,
      left: rect.left - 12,
      width: rect.width + 24,
      height: rect.height + 24
    }
  }

  const getTooltipStyle = (targetId: string, position: string = 'right') => {
    // ✅ NO MOBILE: Somente passos 13 e 14 (tags e criar produto) têm tooltip acima
    if (isMobile) {
      // Verificar se é especificamente o passo 13 ou 14
      if (targetId === 'tour-produto-tags' || targetId === 'tour-produto-criar') {
        // Para passos 13 e 14, posicionar acima do elemento
        const element = document.getElementById(targetId)
        if (element) {
          const rect = element.getBoundingClientRect()
          return {
            position: 'fixed',
            left: '50%',
            bottom: `${window.innerHeight - rect.top + 20}px`,
            transform: 'translateX(-50%)',
            width: 'calc(100% - 32px)',
            maxWidth: '420px'
          }
        }
      }
      
      // Todos os demais passos: fixo na parte inferior da tela
      return {
        position: 'fixed',
        left: '50%',
        bottom: '16px',
        transform: 'translateX(-50%)',
        width: 'calc(100% - 32px)',
        maxWidth: '420px'
      }
    }

    const element = document.getElementById(targetId)
    if (!element) return { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }
    
    const rect = element.getBoundingClientRect()
    const style: any = {}
    const tooltipWidth = 384 // max-w-sm = 24rem = 384px
    const tooltipHeight = 250 // altura estimada do tooltip
    const margin = 20
    const edgeMargin = 16 // margem das bordas da tela
    
    let finalPosition = position
    
    // Verificar qual posição funciona melhor
    switch (position) {
      case 'right':
        if (rect.right + margin + tooltipWidth > window.innerWidth - edgeMargin) {
          // Não cabe à direita, tentar esquerda
          if (rect.left - margin - tooltipWidth > edgeMargin) {
            finalPosition = 'left'
          } else {
            // Não cabe nem à direita nem à esquerda, usar bottom
            finalPosition = 'bottom'
          }
        }
        break
      case 'left':
        if (rect.left - margin - tooltipWidth < edgeMargin) {
          // Não cabe à esquerda, tentar direita
          if (rect.right + margin + tooltipWidth < window.innerWidth - edgeMargin) {
            finalPosition = 'right'
          } else {
            // Não cabe nem à esquerda nem à direita, usar bottom
            finalPosition = 'bottom'
          }
        }
        break
      case 'top':
        if (rect.top - margin - tooltipHeight < edgeMargin) {
          finalPosition = 'bottom'
        }
        break
      case 'bottom':
        if (rect.bottom + margin + tooltipHeight > window.innerHeight - edgeMargin) {
          if (rect.top - margin - tooltipHeight > edgeMargin) {
            finalPosition = 'top'
          }
        }
        break
    }
    
    // Aplicar posicionamento final
    switch (finalPosition) {
      case 'right':
        style.top = rect.top + rect.height / 2
        style.left = rect.right + margin
        style.transform = 'translateY(-50%)'
        // Garantir que não ultrapasse a borda direita
        if (style.left + tooltipWidth > window.innerWidth - edgeMargin) {
          style.left = window.innerWidth - tooltipWidth - edgeMargin
        }
        break
      case 'left':
        style.top = rect.top + rect.height / 2
        style.right = window.innerWidth - rect.left + margin
        style.transform = 'translateY(-50%)'
        // Garantir que não ultrapasse a borda esquerda
        if (window.innerWidth - style.right - tooltipWidth < edgeMargin) {
          style.right = window.innerWidth - tooltipWidth - edgeMargin
        }
        break
      case 'top':
        style.bottom = window.innerHeight - rect.top + margin
        style.left = Math.max(edgeMargin, Math.min(rect.left + rect.width / 2, window.innerWidth - tooltipWidth / 2 - edgeMargin))
        style.transform = 'translateX(-50%)'
        break
      case 'bottom':
        style.top = rect.bottom + margin
        style.left = Math.max(edgeMargin, Math.min(rect.left + rect.width / 2, window.innerWidth - tooltipWidth / 2 - edgeMargin))
        style.transform = 'translateX(-50%)'
        break
    }
    
    return style
  }

  if (!isActive) return null
  
  const step = steps[currentStep]
  const spotlight = getSpotlightStyle(step.targetId)

  return (
    <div className="fixed inset-0 z-[9998] pointer-events-none">
      {/* Overlay escuro com recorte - 4 divs ao redor do elemento destacado */}
      {spotlight && (
        <>
          {/* Top overlay */}
          <div
            className="absolute bg-black/75 transition-all duration-300 pointer-events-none"
            style={{
              top: 0,
              left: 0,
              right: 0,
              height: spotlight.top,
              zIndex: 9998
            }}
          />
          
          {/* Bottom overlay */}
          <div
            className="absolute bg-black/75 transition-all duration-300 pointer-events-none"
            style={{
              top: spotlight.top + spotlight.height,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 9998
            }}
          />
          
          {/* Left overlay */}
          <div
            className="absolute bg-black/75 transition-all duration-300 pointer-events-none"
            style={{
              top: spotlight.top,
              left: 0,
              width: spotlight.left,
              height: spotlight.height,
              zIndex: 9998
            }}
          />
          
          {/* Right overlay */}
          <div
            className="absolute bg-black/75 transition-all duration-300 pointer-events-none"
            style={{
              top: spotlight.top,
              left: spotlight.left + spotlight.width,
              right: 0,
              height: spotlight.height,
              zIndex: 9998
            }}
          />
          
          {/* Borda azul brilhante ao redor do elemento destacado */}
          <div
            className="absolute rounded-xl transition-all duration-300 pointer-events-none"
            style={{
              top: spotlight.top,
              left: spotlight.left,
              width: spotlight.width,
              height: spotlight.height,
              border: '3px solid rgb(99, 102, 241)',
              boxShadow: `
                0 0 0 4px rgba(99, 102, 241, 0.3),
                0 0 30px rgba(99, 102, 241, 0.6),
                0 0 60px rgba(99, 102, 241, 0.4)
              `,
              zIndex: 9998
            }}
          />
        </>
      )}
      
      {/* Tooltip - card de instruções */}
      <div
        className={`bg-white rounded-2xl shadow-2xl animate-fadeIn pointer-events-auto ${
          isMobile ? 'p-4' : 'p-6 max-w-sm absolute'
        }`}
        style={{
          ...getTooltipStyle(step.targetId, step.position || 'right'),
          zIndex: 10000
        }}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className={`font-semibold text-indigo-600 mb-1 ${
              isMobile ? 'text-xs' : 'text-sm'
            }`}>
              Passo {currentStep + 1} de {steps.length}
            </div>
            <h3 className={`font-bold text-gray-900 ${
              isMobile ? 'text-base' : 'text-xl'
            }`}>{step.title}</h3>
          </div>
          
          <button 
            onClick={onSkip} 
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors ml-2"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>
        
        <p className={`text-gray-600 mb-4 leading-relaxed ${
          isMobile ? 'text-sm' : 'text-base'
        }`}>
          {step.description}
        </p>
        
        {step.action && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-800 flex items-center">
              {step.action === 'click' && '👆 Clique no elemento destacado'}
              {step.action === 'fill' && '✍️ Preencha o campo destacado'}
              {step.action === 'select' && '📋 Selecione uma opção'}
              {step.action === 'check' && '☑️ Marque/desmarque conforme desejar'}
            </p>
          </div>
        )}
        
        <div className="flex items-center justify-between">
          <div className="flex space-x-1">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`h-2 w-2 rounded-full transition-colors ${
                  index === currentStep ? 'bg-indigo-600' : index < currentStep ? 'bg-green-500' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
          
          <button
            onClick={handleNext}
            className="flex items-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-all active:scale-95"
          >
            {currentStep < steps.length - 1 ? (
              <>
                Próximo
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            ) : (
              <>
                <Check className="w-4 h-4 mr-2" />
                Finalizar
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProductTour
