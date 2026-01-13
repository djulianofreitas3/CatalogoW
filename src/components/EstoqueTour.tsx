import React, { useEffect, useState } from 'react'
import {X, ArrowRight, ArrowLeft} from 'lucide-react'

interface EstoqueTourProps {
  isActive: boolean
  onComplete: () => void
  onSkip: () => void
}

interface TourStep {
  id: string
  title: string
  description: string
  targetId: string
  position: 'top' | 'bottom' | 'left' | 'right'
}

// Passos básicos do tour (sempre mostrados)
const basicTourSteps: TourStep[] = [
  {
    id: 'step-1',
    title: '📊 Cards de Estatísticas',
    description: 'Visualize rapidamente o total de produtos, itens sem estoque, e produtos com estoque baixo (abaixo de 5 e 10 unidades).',
    targetId: 'tour-estoque-stats',
    position: 'bottom'
  },
  {
    id: 'step-2',
    title: '🔍 Buscar Produtos',
    description: 'Use a barra de busca para encontrar produtos específicos pelo nome.',
    targetId: 'tour-estoque-busca',
    position: 'bottom'
  },
  {
    id: 'step-3',
    title: '🎯 Filtrar por Estoque',
    description: 'Filtre produtos por nível de estoque: todos, abaixo de 5 unidades ou abaixo de 10 unidades.',
    targetId: 'tour-estoque-filtro',
    position: 'bottom'
  },
  {
    id: 'step-4',
    title: '📦 Lista de Produtos',
    description: 'Aqui você verá todos os produtos com estoque cadastrado. Cada produto mostra imagem, nome, categoria, preço e quantidade em estoque. Quando você adicionar produtos, eles aparecerão nesta área.',
    targetId: 'tour-estoque-lista',
    position: 'top'
  }
]

// Passos avançados (só mostrados quando há produtos)
const advancedTourSteps: TourStep[] = [
  {
    id: 'step-5',
    title: '🟢 Indicador de Status',
    description: 'O badge colorido indica o status do estoque: 🔴 sem estoque, 🟠 crítico (abaixo de 5), 🟡 baixo (abaixo de 10), 🟢 normal.',
    targetId: 'tour-estoque-badge',
    position: 'bottom'
  },
  {
    id: 'step-6',
    title: '➕➖ Edição Rápida',
    description: 'No mobile, use os botões + e - para ajustar o estoque rapidamente, ou digite diretamente no campo.',
    targetId: 'tour-estoque-edicao',
    position: 'bottom'
  },
  {
    id: 'step-7',
    title: '✅ Salvar Automático',
    description: 'As alterações são salvas automaticamente quando você ajusta o estoque. Você verá um indicador "Salvando..." durante o processo.',
    targetId: 'tour-estoque-edicao',
    position: 'bottom'
  }
]

const finalStep: TourStep = {
  id: 'step-final',
  title: '🎉 Parabéns!',
  description: 'Agora você sabe gerenciar o estoque dos seus produtos! Use essas ferramentas para manter o controle e evitar faltas.',
  targetId: 'tour-estoque-stats',
  position: 'bottom'
}

const EstoqueTour: React.FC<EstoqueTourProps> = ({ isActive, onComplete, onSkip }) => {
  const [currentStep, setCurrentStep] = useState(0)
  const [highlightedElement, setHighlightedElement] = useState<HTMLElement | null>(null)
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 })

  // Verificar se há produtos com estoque cadastrados
  const hasProdutos = !!document.getElementById('tour-estoque-badge')
  
  // Montar lista de passos baseado na existência de produtos
  const tourSteps = hasProdutos 
    ? [...basicTourSteps, ...advancedTourSteps, finalStep]
    : [...basicTourSteps, finalStep]

  // Função para calcular posição do tooltip
  const calculateTooltipPosition = (element: HTMLElement, position: 'top' | 'bottom' | 'left' | 'right') => {
    const rect = element.getBoundingClientRect()
    const isMobile = window.innerWidth < 768
    const tooltipWidth = isMobile ? window.innerWidth * 0.9 : 400
    const tooltipHeight = 240
    const screenPadding = 20
    // Espaçamento generoso entre tooltip e elemento destacado
    const tooltipOffset = isMobile ? 60 : 80

    let top = 0
    let left = 0

    if (position === 'bottom') {
      top = rect.bottom + tooltipOffset
      left = Math.max(screenPadding, Math.min(window.innerWidth - tooltipWidth - screenPadding, rect.left + rect.width / 2 - tooltipWidth / 2))
    } else if (position === 'top') {
      top = Math.max(screenPadding, rect.top - tooltipHeight - tooltipOffset)
      left = Math.max(screenPadding, Math.min(window.innerWidth - tooltipWidth - screenPadding, rect.left + rect.width / 2 - tooltipWidth / 2))
    } else if (position === 'left') {
      top = Math.max(screenPadding, Math.min(window.innerHeight - tooltipHeight - screenPadding, rect.top + rect.height / 2 - tooltipHeight / 2))
      left = Math.max(screenPadding, rect.left - tooltipWidth - tooltipOffset)
    } else {
      top = Math.max(screenPadding, Math.min(window.innerHeight - tooltipHeight - screenPadding, rect.top + rect.height / 2 - tooltipHeight / 2))
      left = Math.min(window.innerWidth - tooltipWidth - screenPadding, rect.right + tooltipOffset)
    }

    // Garantir que o tooltip não saia da tela verticalmente
    if (top + tooltipHeight > window.innerHeight - screenPadding) {
      top = window.innerHeight - tooltipHeight - screenPadding
    }

    return { top, left }
  }

  useEffect(() => {
    if (!isActive) {
      setCurrentStep(0)
      setHighlightedElement(null)
      return
    }

    const step = tourSteps[currentStep]
    const element = document.getElementById(step.targetId)

    if (element) {
      // Scroll suave e aguardar animações
      const scrollAndHighlight = () => {
        const isMobile = window.innerWidth < 768
        const offset = isMobile ? 120 : 150

        const elementRect = element.getBoundingClientRect()
        const absoluteTop = window.pageYOffset + elementRect.top
        const scrollTo = Math.max(0, absoluteTop - offset)

        window.scrollTo({
          top: scrollTo,
          behavior: 'smooth'
        })

        // Aguardar o scroll terminar
        setTimeout(() => {
          setHighlightedElement(element)
          // Calcular posição do tooltip após scroll
          const pos = calculateTooltipPosition(element, step.position)
          setTooltipPosition(pos)
        }, 600)
      }

      // Aguardar 300ms para animações de accordion/renderização
      setTimeout(scrollAndHighlight, 300)
    }

    return () => {
      setHighlightedElement(null)
    }
  }, [currentStep, isActive])

  // Recalcular posição do tooltip em scroll e resize
  useEffect(() => {
    if (!isActive || !highlightedElement) return

    const step = tourSteps[currentStep]
    
    const updatePosition = () => {
      const pos = calculateTooltipPosition(highlightedElement, step.position)
      setTooltipPosition(pos)
    }

    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)

    return () => {
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    }
  }, [isActive, highlightedElement, currentStep])

  if (!isActive) return null

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      onComplete()
    }
  }

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSkip = () => {
    onSkip()
  }

  const step = tourSteps[currentStep]

  return (
    <>
      {/* Overlay escuro com recorte no elemento destacado usando clip-path */}
      {highlightedElement && (() => {
        const rect = highlightedElement.getBoundingClientRect()
        const padding = 8
        
        return (
          <div
            className="fixed inset-0 z-[9998] pointer-events-none"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              clipPath: `polygon(
                0% 0%,
                0% 100%,
                ${rect.left - padding}px 100%,
                ${rect.left - padding}px ${rect.top - padding}px,
                ${rect.right + padding}px ${rect.top - padding}px,
                ${rect.right + padding}px ${rect.bottom + padding}px,
                ${rect.left - padding}px ${rect.bottom + padding}px,
                ${rect.left - padding}px 100%,
                100% 100%,
                100% 0%
              )`
            }}
          />
        )
      })()}

      {/* Highlight do elemento atual */}
      {highlightedElement && (
        <div
          className="fixed z-[9999] pointer-events-none rounded-xl"
          style={{
            top: `${highlightedElement.getBoundingClientRect().top - 8}px`,
            left: `${highlightedElement.getBoundingClientRect().left - 8}px`,
            width: `${highlightedElement.getBoundingClientRect().width + 16}px`,
            height: `${highlightedElement.getBoundingClientRect().height + 16}px`,
            border: '3px solid #8b5cf6',
            boxShadow: '0 0 0 4px rgba(139, 92, 246, 0.3), 0 0 40px 10px rgba(139, 92, 246, 0.5)',
            animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            transition: 'all 0.3s ease-out'
          }}
        />
      )}

      {/* Tooltip do tour */}
      {highlightedElement && (
        <div
          className="fixed z-[10000] bg-white rounded-2xl shadow-2xl p-6 max-w-md w-[90vw] md:w-full"
          style={{
            top: `${tooltipPosition.top}px`,
            left: `${tooltipPosition.left}px`
          }}
        >
          {/* Barra lateral roxa */}
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b from-purple-500 to-purple-600 rounded-l-2xl" />

          {/* Header */}
          <div className="flex items-start justify-between mb-4 pl-4">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-2">{step.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{step.description}</p>
            </div>
            <button
              onClick={handleSkip}
              className="ml-3 p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Progresso */}
          <div className="mb-4 pl-4">
            <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
              <span>
                Passo {currentStep + 1} de {tourSteps.length}
              </span>
              <span>{Math.round(((currentStep + 1) / tourSteps.length) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentStep + 1) / tourSteps.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Botões */}
          <div className="flex items-center justify-between pl-4">
            <button
              onClick={handlePrev}
              disabled={currentStep === 0}
              className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
                currentStep === 0
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Anterior
            </button>

            <button
              onClick={handleNext}
              className="flex items-center px-6 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
            >
              {currentStep === tourSteps.length - 1 ? 'Concluir' : 'Próximo'}
              <ArrowRight className="w-4 h-4 ml-2" />
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default EstoqueTour
