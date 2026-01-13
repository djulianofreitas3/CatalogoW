import React, { useState, useEffect } from 'react'
import {ArrowRight, X, Check} from 'lucide-react'

interface TourStep {
  targetId: string
  title: string
  description: string
  action?: 'click' | 'fill' | 'select' | 'check'
  waitForAction?: boolean
  position?: 'top' | 'bottom' | 'left' | 'right'
  sectionName?: string
  sectionIcon?: string
}

interface ColecaoTourProps {
  isActive: boolean
  onComplete: () => void
  onSkip: () => void
}

const ColecaoTour: React.FC<ColecaoTourProps> = ({ isActive, onComplete, onSkip }) => {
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
      targetId: 'tour-colecao-criar-nova',
      title: 'Criar Nova Coleção',
      description: 'Comece clicando aqui para criar uma nova coleção. As coleções são agrupamentos especiais de produtos como "Promoções", "Novidades" ou "Bestsellers".',
      action: 'click',
      position: 'bottom',
      sectionName: 'Criar Coleção',
      sectionIcon: '➕'
    },
    {
      targetId: 'tour-colecao-nome',
      title: 'Nome da Coleção',
      description: 'Digite um nome atraente para sua coleção. Exemplos: "Promoções de Verão", "Lançamentos", "Mais Vendidos".',
      action: 'fill',
      position: 'bottom',
      sectionName: 'Informações Básicas',
      sectionIcon: '✏️'
    },
    {
      targetId: 'tour-colecao-icone-url',
      title: 'URL do Ícone',
      description: 'Você pode colar a URL de uma imagem que será o ícone da coleção. Ou use as opções abaixo para fazer upload ou escolher um ícone pronto.',
      position: 'bottom',
      sectionName: 'Ícone da Coleção',
      sectionIcon: '🖼️'
    },
    {
      targetId: 'tour-colecao-upload',
      title: 'Fazer Upload de Ícone',
      description: 'Clique aqui para fazer upload de uma imagem do seu dispositivo. Formatos aceitos: PNG, JPG, WEBP.',
      action: 'click',
      position: 'bottom',
      sectionName: 'Ícone da Coleção',
      sectionIcon: '📤'
    },
    {
      targetId: 'tour-colecao-sugestoes',
      title: 'Ícones Pré-definidos',
      description: 'Ou escolha um dos ícones prontos que já temos disponíveis! Basta clicar em uma das opções.',
      action: 'click',
      position: 'top',
      sectionName: 'Ícone da Coleção',
      sectionIcon: '🎨'
    },
    {
      targetId: 'tour-colecao-salvar',
      title: 'Salvar Coleção',
      description: 'Após preencher o nome e escolher o ícone, clique aqui para salvar sua nova coleção!',
      action: 'click',
      position: 'bottom',
      sectionName: 'Salvar',
      sectionIcon: '💾'
    },
    {
      targetId: 'tour-colecao-lista',
      title: 'Lista de Coleções',
      description: 'Aqui você verá todas as suas coleções criadas. Você pode reordenar arrastando, editar ou excluir cada uma.',
      position: 'top',
      sectionName: 'Gerenciar Coleções',
      sectionIcon: '📋'
    },
    {
      targetId: 'tour-colecao-acoes',
      title: 'Ações da Coleção',
      description: 'Use o botão azul para editar uma coleção ou o botão vermelho para excluí-la. Você também pode arrastar para reordenar.',
      position: 'left',
      sectionName: 'Gerenciar Coleções',
      sectionIcon: '⚙️'
    }
  ]

  useEffect(() => {
    if (!isActive) return
    
    const update = () => forceUpdate(v => v + 1)
    window.addEventListener('resize', update)
    
    return () => {
      window.removeEventListener('resize', update)
    }
  }, [isActive])

  useEffect(() => {
    if (!isActive) return
    
    const targetId = steps[currentStep]?.targetId
    if (!targetId) return
    
    // Aguardar antes de fazer scroll
    const scrollTimeout = setTimeout(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              const element = document.getElementById(targetId)
              if (element) {
                const isMobileDevice = window.innerWidth < 768
                
                // Elevar o elemento destacado
                element.style.position = 'relative'
                element.style.zIndex = '10001'
                element.style.pointerEvents = 'auto'
                
                // Garantir que elementos interativos sejam clicáveis
                const interactiveElements = element.querySelectorAll('input, select, textarea, button, label, a')
                interactiveElements.forEach((el) => {
                  const htmlEl = el as HTMLElement
                  htmlEl.style.position = 'relative'
                  htmlEl.style.zIndex = '10002'
                  htmlEl.style.pointerEvents = 'auto'
                })
                
                if (isMobileDevice) {
                  const rect = element.getBoundingClientRect()
                  const absoluteTop = window.pageYOffset + rect.top
                  const offset = 100
                  const targetPosition = absoluteTop - offset
                  
                  window.scrollTo({
                    top: Math.max(0, targetPosition),
                    behavior: 'smooth'
                  })
                  
                  const updateTimeout = setTimeout(() => {
                    forceUpdate(v => v + 1)
                  }, 600)
                  
                  return () => clearTimeout(updateTimeout)
                } else {
                  element.scrollIntoView({ behavior: 'smooth', block: 'center' })
                  
                  const updateTimeout = setTimeout(() => {
                    forceUpdate(v => v + 1)
                  }, 500)
                  
                  return () => clearTimeout(updateTimeout)
                }
              }
            })
          })
        })
      })
    }, 700)
    
    // Cleanup
    return () => {
      clearTimeout(scrollTimeout)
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
  }, [currentStep, isActive])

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
    if (isMobile) {
      const shouldShowTop = ['tour-colecao-salvar', 'tour-colecao-acoes'].includes(targetId)
      
      if (shouldShowTop) {
        return {
          position: 'fixed',
          left: '50%',
          top: '16px',
          transform: 'translateX(-50%)',
          width: 'calc(100% - 32px)',
          maxWidth: '420px',
          zIndex: 10003
        }
      }
      
      return {
        position: 'fixed',
        left: '50%',
        bottom: '16px',
        transform: 'translateX(-50%)',
        width: 'calc(100% - 32px)',
        maxWidth: '420px',
        zIndex: 10003
      }
    }

    const element = document.getElementById(targetId)
    if (!element) return { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }
    
    const rect = element.getBoundingClientRect()
    const style: any = {}
    const tooltipWidth = 384
    const tooltipHeight = 250
    const margin = 20
    const edgeMargin = 16
    
    let finalPosition = position
    
    // Verificar qual posição funciona melhor
    switch (position) {
      case 'right':
        if (rect.right + margin + tooltipWidth > window.innerWidth - edgeMargin) {
          if (rect.left - margin - tooltipWidth > edgeMargin) {
            finalPosition = 'left'
          } else {
            finalPosition = 'bottom'
          }
        }
        break
      case 'left':
        if (rect.left - margin - tooltipWidth < edgeMargin) {
          if (rect.right + margin + tooltipWidth < window.innerWidth - edgeMargin) {
            finalPosition = 'right'
          } else {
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
        if (style.left + tooltipWidth > window.innerWidth - edgeMargin) {
          style.left = window.innerWidth - tooltipWidth - edgeMargin
        }
        break
      case 'left':
        style.top = rect.top + rect.height / 2
        style.right = window.innerWidth - rect.left + margin
        style.transform = 'translateY(-50%)'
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
    <div className="fixed inset-0 z-[10000] pointer-events-none">
      {/* Overlay escuro com recorte */}
      {spotlight && (
        <>
          <div
            className="absolute bg-black/75 transition-all duration-300 pointer-events-none"
            style={{
              top: 0,
              left: 0,
              right: 0,
              height: spotlight.top,
              zIndex: 10000
            }}
          />
          
          <div
            className="absolute bg-black/75 transition-all duration-300 pointer-events-none"
            style={{
              top: spotlight.top + spotlight.height,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 10000
            }}
          />
          
          <div
            className="absolute bg-black/75 transition-all duration-300 pointer-events-none"
            style={{
              top: spotlight.top,
              left: 0,
              width: spotlight.left,
              height: spotlight.height,
              zIndex: 10000
            }}
          />
          
          <div
            className="absolute bg-black/75 transition-all duration-300 pointer-events-none"
            style={{
              top: spotlight.top,
              left: spotlight.left + spotlight.width,
              right: 0,
              height: spotlight.height,
              zIndex: 10000
            }}
          />
          
          {/* Borda azul brilhante */}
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
              zIndex: 10000
            }}
          />
          
          {/* Barra vertical roxa no lado esquerdo */}
          <div
            className="absolute transition-all duration-500 pointer-events-none"
            style={{
              top: spotlight.top,
              left: 0,
              width: '6px',
              height: spotlight.height,
              background: 'linear-gradient(to bottom, rgb(139, 92, 246), rgb(124, 58, 237))',
              boxShadow: `
                0 0 20px rgba(139, 92, 246, 0.8),
                0 0 40px rgba(139, 92, 246, 0.4)
              `,
              zIndex: 10003
            }}
          />
        </>
      )}
      
      {/* Tooltip */}
      <div
        className={`bg-white rounded-2xl shadow-2xl animate-fadeIn pointer-events-auto ${
          isMobile ? 'p-4' : 'p-6 max-w-sm absolute'
        }`}
        style={{
          ...getTooltipStyle(step.targetId, step.position || 'right'),
          zIndex: 10003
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

export default ColecaoTour
