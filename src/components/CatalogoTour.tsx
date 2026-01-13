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

interface CatalogoTourProps {
  isActive: boolean
  onComplete: () => void
  onSkip: () => void
  onRequestOpenSection?: (section: string) => void
}

const CatalogoTour: React.FC<CatalogoTourProps> = ({ isActive, onComplete, onSkip, onRequestOpenSection }) => {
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
      targetId: 'tour-catalogo-layout',
      title: 'Escolha do Layout',
      description: 'Comece escolhendo o estilo do seu catálogo. Você pode escolher entre Layout Padrão (moderno e versátil) ou Layout Cotidiano (descontraído para delivery).',
      action: 'click',
      position: 'bottom',
      sectionName: 'Escolha o Layout do Catálogo',
      sectionIcon: '⚙️'
    },
    {
      targetId: 'tour-catalogo-nome',
      title: 'Nome de Exibição',
      description: 'Digite o nome principal do seu catálogo. Este será o nome que seus clientes verão.',
      action: 'fill',
      waitForAction: true,
      position: 'bottom',
      sectionName: 'Informações Básicas',
      sectionIcon: 'ℹ️'
    },
    {
      targetId: 'tour-catalogo-descricao',
      title: 'Descrição/Slogan',
      description: 'Adicione um slogan ou descrição que represente seu negócio. Ex: "Os melhores produtos feito para você!"',
      action: 'fill',
      position: 'bottom',
      sectionName: 'Informações Básicas',
      sectionIcon: 'ℹ️'
    },
    {
      targetId: 'tour-catalogo-telefone',
      title: 'Telefone de Contato',
      description: 'Informe o telefone para que seus clientes possam entrar em contato.',
      action: 'fill',
      position: 'bottom',
      sectionName: 'Informações Básicas',
      sectionIcon: 'ℹ️'
    },
    {
      targetId: 'tour-catalogo-endereco',
      title: 'Endereço',
      description: 'Adicione o endereço do seu negócio para facilitar a localização pelos clientes.',
      action: 'fill',
      position: 'bottom',
      sectionName: 'Informações Básicas',
      sectionIcon: 'ℹ️'
    },
    {
      targetId: 'tour-catalogo-logo',
      title: 'Logo do Catálogo',
      description: 'Cole a URL do seu logo ou clique em "Enviar Imagem" para fazer upload de um arquivo.',
      position: 'bottom',
      sectionName: 'Informações Básicas',
      sectionIcon: 'ℹ️'
    },
    {
      targetId: 'tour-catalogo-header-tipo',
      title: 'Tipo de Fundo do Header',
      description: 'Escolha entre cor sólida ou gradiente para o fundo do header.',
      action: 'select',
      position: 'bottom',
      sectionName: 'Fundo do Header',
      sectionIcon: '⚡'
    },
    {
      targetId: 'tour-catalogo-header-gradiente',
      title: 'Cores do Gradiente',
      description: 'Se escolheu gradiente, ajuste a cor inicial e cor final para criar o efeito desejado.',
      position: 'bottom',
      sectionName: 'Fundo do Header',
      sectionIcon: '⚡'
    },
    {
      targetId: 'tour-catalogo-header-gradiente-direcao',
      title: 'Direção do Gradiente',
      description: 'Escolha se o gradiente será horizontal, vertical ou diagonal.',
      action: 'select',
      position: 'bottom',
      sectionName: 'Fundo do Header',
      sectionIcon: '⚡'
    },
    {
      targetId: 'tour-catalogo-header-gradientes-presets',
      title: 'Gradientes Pré-definidos',
      description: 'Ou escolha um dos gradientes prontos para aplicar instantaneamente!',
      action: 'click',
      position: 'bottom',
      sectionName: 'Fundo do Header',
      sectionIcon: '⚡'
    },
    {
      targetId: 'tour-catalogo-header-icones',
      title: 'Cor dos Ícones do Header',
      description: 'Personalize a cor dos ícones que aparecem no header (telefone, localização, relógio).',
      position: 'bottom',
      sectionName: 'Fundo do Header',
      sectionIcon: '⚡'
    },
    {
      targetId: 'tour-catalogo-header-telefone',
      title: 'Telefone do Header',
      description: 'Informe o número de telefone que aparecerá no header do catálogo.',
      action: 'fill',
      position: 'bottom',
      sectionName: 'Fundo do Header',
      sectionIcon: '⚡'
    },
    {
      targetId: 'tour-catalogo-header-endereco',
      title: 'Endereço do Header',
      description: 'Informe o endereço que aparecerá no header do catálogo.',
      action: 'fill',
      position: 'bottom',
      sectionName: 'Fundo do Header',
      sectionIcon: '⚡'
    },
    {
      targetId: 'tour-catalogo-header-horario',
      title: 'Horário de Funcionamento (Exibição)',
      description: 'Digite o texto do horário que aparecerá no header. Este é apenas visual e pode ser diferente dos horários reais.',
      action: 'fill',
      position: 'bottom',
      sectionName: 'Fundo do Header',
      sectionIcon: '⚡'
    },
    {
      targetId: 'tour-catalogo-horarios-titulo',
      title: 'Horários de Funcionamento Real',
      description: 'Abaixo você pode configurar os horários reais de cada dia da semana. O sistema mostrará automaticamente "Aberto agora", "Fechará em breve" ou "Fechado" no catálogo.',
      position: 'bottom',
      sectionName: 'Fundo do Header',
      sectionIcon: '⚡'
    },
    {
      targetId: 'tour-catalogo-footer-tipo',
      title: 'Tipo de Fundo do Footer',
      description: 'Escolha entre cor sólida ou gradiente para o fundo do footer (rodapé) do seu catálogo.',
      action: 'select',
      position: 'bottom',
      sectionName: 'Fundo do Footer',
      sectionIcon: '🔽'
    },
    {
      targetId: 'tour-catalogo-footer-icones',
      title: 'Cor dos Ícones do Footer',
      description: 'Personalize a cor dos ícones de contato no footer (telefone e localização).',
      position: 'bottom',
      sectionName: 'Fundo do Footer',
      sectionIcon: '🔽'
    },
    {
      targetId: 'tour-catalogo-cor-primaria',
      title: 'Cor Primária do Tema',
      description: 'Defina a cor principal do seu catálogo. Esta cor será usada em botões, destaques e elementos importantes.',
      position: 'bottom',
      sectionName: 'Cores do Tema',
      sectionIcon: '🎨'
    },
    {
      targetId: 'tour-catalogo-cor-secundaria',
      title: 'Cor Secundária do Tema',
      description: 'Escolha uma cor secundária que combine com a primária. Ela será usada em detalhes e variações.',
      position: 'bottom',
      sectionName: 'Cores do Tema',
      sectionIcon: '🎨'
    },
    {
      targetId: 'tour-catalogo-paletas',
      title: 'Paletas Pré-definidas',
      description: 'Quer facilitar? Clique em uma dessas paletas prontas para aplicar cores harmoniosas instantaneamente!',
      action: 'click',
      position: 'top',
      sectionName: 'Cores do Tema',
      sectionIcon: '🎨'
    },
    {
      targetId: 'tour-catalogo-imagem-fundo',
      title: 'Imagem de Fundo do Banner',
      description: 'Escolha uma imagem de fundo para o banner principal do catálogo. Você pode colar uma URL ou fazer upload.',
      position: 'bottom',
      sectionName: 'Imagem de Fundo',
      sectionIcon: '🖼️'
    },
    {
      targetId: 'tour-catalogo-tema',
      title: 'Tema Claro ou Escuro',
      description: 'Escolha entre tema claro (fundo branco) ou escuro (fundo preto) para o catálogo.',
      action: 'select',
      position: 'bottom',
      sectionName: 'Configurações Gerais',
      sectionIcon: '⚙️'
    },
    {
      targetId: 'tour-catalogo-catalogo-publico',
      title: 'Catálogo Público',
      description: 'Ative esta opção para permitir que qualquer pessoa acesse seu catálogo pela internet.',
      action: 'check',
      position: 'bottom',
      sectionName: 'Configurações Gerais',
      sectionIcon: '⚙️'
    },
    {
      targetId: 'tour-catalogo-preview',
      title: 'Preview em Tempo Real',
      description: 'Aqui você vê todas as mudanças em tempo real! No mobile, use o botão "Preview" para visualizar.',
      position: 'left',
      sectionName: 'Preview do Catálogo',
      sectionIcon: '👁️'
    },
    {
      targetId: 'tour-catalogo-salvar',
      title: 'Salvar Configurações',
      description: 'Pronto! Quando terminar suas personalizações, clique aqui para salvar todas as alterações.',
      action: 'click',
      position: 'bottom',
      sectionName: 'Salvar',
      sectionIcon: '💾'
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

  // Mapear targetId para a seção que deve estar aberta
  const getSectionForTarget = (targetId: string): string | null => {
    if (targetId === 'tour-catalogo-layout') return 'layout'
    if (['tour-catalogo-nome', 'tour-catalogo-descricao', 'tour-catalogo-telefone', 'tour-catalogo-endereco', 'tour-catalogo-logo'].includes(targetId)) return 'basicas'
    if (['tour-catalogo-header-tipo', 'tour-catalogo-header-gradiente', 'tour-catalogo-header-gradiente-direcao', 'tour-catalogo-header-gradientes-presets', 'tour-catalogo-header-icones', 'tour-catalogo-header-telefone', 'tour-catalogo-header-endereco', 'tour-catalogo-header-horario', 'tour-catalogo-horarios-titulo'].includes(targetId)) return 'header'
    if (['tour-catalogo-footer-tipo', 'tour-catalogo-footer-icones'].includes(targetId)) return 'footer'
    if (['tour-catalogo-cor-primaria', 'tour-catalogo-cor-secundaria', 'tour-catalogo-paletas'].includes(targetId)) return 'cores'
    if (targetId === 'tour-catalogo-imagem-fundo') return 'imagem'
    if (['tour-catalogo-tema', 'tour-catalogo-catalogo-publico'].includes(targetId)) return 'gerais'
    return null // para preview e salvar que não estão dentro de seções
  }

  useEffect(() => {
    if (!isActive) return
    
    const targetId = steps[currentStep]?.targetId
    if (!targetId) return
    
    // Abrir a seção correspondente antes de fazer scroll
    const section = getSectionForTarget(targetId)
    if (section && onRequestOpenSection) {
      onRequestOpenSection(section)
    }
    
    // Reduzir delay para transição mais rápida (200ms é suficiente para accordion abrir)
    const scrollTimeout = setTimeout(() => {
      // Apenas 1 requestAnimationFrame é suficiente
      requestAnimationFrame(() => {
        const element = document.getElementById(targetId)
        if (element) {
          const isMobileDevice = window.innerWidth < 768
          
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
          
          if (isMobileDevice) {
            // No mobile: scroll rápido
            const rect = element.getBoundingClientRect()
            const absoluteTop = window.pageYOffset + rect.top
            const offset = 100
            const targetPosition = absoluteTop - offset
            
            window.scrollTo({
              top: Math.max(0, targetPosition),
              behavior: 'smooth'
            })
            
            // Reduzir delay de atualização para 200ms
            setTimeout(() => forceUpdate(v => v + 1), 200)
          } else {
            // Desktop: scroll suave centralizado
            element.scrollIntoView({ behavior: 'smooth', block: 'center' })
            
            // Reduzir delay de atualização para 150ms
            setTimeout(() => forceUpdate(v => v + 1), 150)
          }
        }
      })
    }, 200)
    
    // Cleanup: restaurar estilos ao trocar de passo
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
  }, [currentStep, isActive, onRequestOpenSection])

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
    // ✅ NO MOBILE: Tooltip fixo na parte superior para passos que cobrem elementos no final da página
    if (isMobile) {
      // Passos 18 (tour-catalogo-catalogo-publico) e 20 (tour-catalogo-salvar): tooltip na parte superior
      const shouldShowTop = ['tour-catalogo-catalogo-publico', 'tour-catalogo-salvar'].includes(targetId)
      
      if (shouldShowTop) {
        return {
          position: 'fixed',
          left: '50%',
          top: '16px',
          transform: 'translateX(-50%)',
          width: 'calc(100% - 32px)',
          maxWidth: '420px',
          zIndex: 10000
        }
      }
      
      return {
        position: 'fixed',
        left: '50%',
        bottom: '16px',
        transform: 'translateX(-50%)',
        width: 'calc(100% - 32px)',
        maxWidth: '420px',
        zIndex: 10000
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
          
          {/* Barra vertical roxa no lado esquerdo - acompanha a seção */}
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
              zIndex: 10001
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

export default CatalogoTour
