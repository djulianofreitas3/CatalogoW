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

interface CategoriaTourProps {
  isActive: boolean
  onComplete: () => void
  onSkip: () => void
}

const CategoriaTour: React.FC<CategoriaTourProps> = ({ isActive, onComplete, onSkip }) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [, forceUpdate] = useState(0)

  const steps: TourStep[] = [
    {
      targetId: 'tour-categoria-nova',
      title: 'Criar Nova Categoria',
      description: 'Clique aqui para adicionar uma nova categoria ao seu catálogo.',
      action: 'click',
      position: 'bottom'
    },
    {
      targetId: 'tour-categoria-nome',
      title: 'Nome da Categoria',
      description: 'Digite o nome da categoria (ex: Pizzas, Hambúrgueres, Bebidas).',
      action: 'fill',
      waitForAction: true,
      position: 'bottom'
    },
    {
      targetId: 'tour-categoria-salvar',
      title: 'Salvar Categoria',
      description: 'Clique em "Salvar" para criar a categoria.',
      action: 'click',
      position: 'top'
    },
    {
      targetId: 'tour-categoria-fechar',
      title: 'Fechar Modal',
      description: 'Pronto! Agora você pode fechar este modal e voltar para criar o produto.',
      action: 'click',
      position: 'bottom'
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
    
    const element = document.getElementById(targetId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      
      setTimeout(() => forceUpdate(v => v + 1), 100)
      setTimeout(() => forceUpdate(v => v + 1), 300)
      setTimeout(() => forceUpdate(v => v + 1), 500)
      
      element.style.position = 'relative'
      element.style.zIndex = '9999'
      element.style.pointerEvents = 'auto'
      
      const interactiveElements = element.querySelectorAll('input, select, textarea, button, label, a')
      interactiveElements.forEach((el) => {
        const htmlEl = el as HTMLElement
        htmlEl.style.position = 'relative'
        htmlEl.style.zIndex = '10000'
        htmlEl.style.pointerEvents = 'auto'
      })
    }
    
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
  }, [currentStep, isActive, steps])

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
    const element = document.getElementById(targetId)
    if (!element) return { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }
    
    const rect = element.getBoundingClientRect()
    const style: any = {}
    const isMobile = window.innerWidth < 640
    const tooltipWidth = isMobile ? Math.min(320, window.innerWidth - 32) : 384
    const tooltipHeight = 250
    const margin = isMobile ? 12 : 20
    const edgeMargin = 16
    
    let finalPosition = position
    
    // Mobile: sempre usar bottom para evitar overflow horizontal
    if (isMobile) {
      finalPosition = 'bottom'
    } else {
      // Desktop: lógica de posicionamento inteligente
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
    <div className="fixed inset-0 z-[9998] pointer-events-none">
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
              zIndex: 9998
            }}
          />
          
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
              zIndex: 9998
            }}
          />
        </>
      )}
      
      {/* Tooltip - responsivo mobile */}
      <div
        className="absolute bg-white rounded-2xl shadow-2xl animate-fadeIn p-4 sm:p-6 w-[calc(100vw-32px)] sm:max-w-sm pointer-events-auto"
        style={{
          ...getTooltipStyle(step.targetId, step.position || 'right'),
          zIndex: 10000
        }}
      >
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="text-xs sm:text-sm font-semibold text-indigo-600 mb-1">
              Passo {currentStep + 1} de {steps.length}
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-gray-900">{step.title}</h3>
          </div>
          
          <button 
            onClick={onSkip} 
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors ml-2"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
          </button>
        </div>
        
        <p className="text-sm sm:text-base text-gray-600 mb-4 leading-relaxed">
          {step.description}
        </p>
        
        {step.action && (
          <div className="mb-4 p-2 sm:p-3 bg-blue-50 border border-blue-200 rounded-lg">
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
            className="flex items-center px-3 sm:px-4 py-2 bg-indigo-600 text-white text-sm sm:text-base font-semibold rounded-lg hover:bg-indigo-700 transition-all active:scale-95"
          >
            {currentStep < steps.length - 1 ? (
              <>
                Próximo
                <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 ml-2" />
              </>
            ) : (
              <>
                <Check className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                Finalizar
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default CategoriaTour
