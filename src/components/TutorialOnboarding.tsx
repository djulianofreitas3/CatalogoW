import React, { useEffect, useMemo, useState } from 'react'
import {X, ArrowRight} from 'lucide-react'

interface TutorialStep {
  targetId: string
  title: string
  description: string
  position?: 'top' | 'bottom' | 'left' | 'right'
}

interface TutorialOnboardingProps {
  revendaId: string
  onComplete: () => void
  onRequestOpenSidebar?: () => void // ✅ abre sidebar no mobile
  onRequestCreateProduct?: () => void // ✅ abre modal de criação com tour
}

const TutorialOnboarding: React.FC<TutorialOnboardingProps> = ({ revendaId, onComplete, onRequestOpenSidebar, onRequestCreateProduct }) => {
  const [showWelcome, setShowWelcome] = useState(true)
  const [currentStep, setCurrentStep] = useState(0)
  const [isActive, setIsActive] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  // força re-render p/ atualizar spotlight ao scroll/resize
  const [, forceUpdate] = useState(0)

  // ✅ controla quando o alvo do passo já está pronto (evita precisar tocar/rolar)
  const [targetReady, setTargetReady] = useState(false)

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const tutorialKey = `tutorial_completed_${revendaId}`

  useEffect(() => {
    const completed = localStorage.getItem(tutorialKey)
    setIsActive(!completed)
  }, [tutorialKey])

  // ✅ ORDEM CORRETA (5 passos) + IDs conforme seu DashboardPro
  const steps: TutorialStep[] = useMemo(
    () => [
      {
        targetId: 'btn-novo-produto',
        title: 'Criar Seu Primeiro Produto',
        description:
          'Comece clicando aqui para adicionar seu primeiro produto ao catálogo. Você poderá adicionar nome, descrição, preço, fotos e muito mais! Vamos abrir o formulário com um guia passo a passo.',
        position: 'right',
      },
      {
        targetId: 'tutorial-personalizar',
        title: 'Personalizar Catálogo',
        description:
          'Aqui você pode personalizar as cores, tema, logo e layout do seu catálogo para ficar com a cara do seu negócio!',
        position: 'right',
      },
      {
        targetId: 'btn-gerenciar-colecoes',
        title: 'Gerenciar Coleções',
        description:
          'Organize seus produtos em coleções para deixar seu catálogo mais bonito e fácil de navegar para o cliente.',
        position: 'right',
      },
      {
        targetId: 'tutorial-copiar-link',
        title: 'Copiar Link do Catálogo',
        description:
          'Depois de criar seus produtos, copie o link público do seu catálogo e compartilhe no WhatsApp, Instagram e onde quiser!',
        position: 'right',
      },
      {
        targetId: 'btn-estoque',
        title: 'Controle de Estoque',
        description:
          'Acompanhe e atualize o estoque dos seus produtos. Assim você evita vender algo que já acabou.',
        position: 'right',
      },
    ],
    []
  )

  const handleStartTutorial = () => {
    setShowWelcome(false)
    setCurrentStep(0)
    setTargetReady(false)

    // ✅ abre sidebar no mobile imediatamente
    if (isMobile) onRequestOpenSidebar?.()

    // ✅ força recalcular layout (iPhone às vezes precisa)
    setTimeout(() => forceUpdate(v => v + 1), 50)
  }

  const handleNextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(s => s + 1)
      setTargetReady(false)
    } else {
      handleCompleteTutorial()
    }
  }

  const handleSkipTutorial = () => {
    localStorage.setItem(tutorialKey, 'true')
    setIsActive(false)
    onComplete()
  }

  const handleCompleteTutorial = () => {
    localStorage.setItem(tutorialKey, 'true')
    setIsActive(false)
    onComplete()
  }

  // ✅ espera o alvo existir e ter rect válido (sem precisar tocar/rolar)
  const waitForTargetReady = (targetId: string) => {
    let tries = 0
    const maxTries = 25 // ~2.5s

    const tick = () => {
      tries++

      const el = document.getElementById(targetId)
      if (!el) {
        if (tries < maxTries) return setTimeout(tick, 100)
        setTargetReady(false)
        return
      }

      const rect = el.getBoundingClientRect()
      const hasLayout = rect.width > 0 && rect.height > 0 && (rect.top !== 0 || rect.left !== 0)

      if (hasLayout) {
        setTargetReady(true)
        forceUpdate(v => v + 1)
        return
      }

      if (tries < maxTries) setTimeout(tick, 100)
      else setTargetReady(false)
    }

    tick()
  }

  // ✅ quando muda o passo: abre sidebar no mobile + scrolla pro centro + espera alvo ficar pronto
  useEffect(() => {
    if (showWelcome || !isActive) return

    const targetId = steps[currentStep]?.targetId
    if (!targetId) return

    if (isMobile) onRequestOpenSidebar?.()

    // 1) scroll pro centro (ajuda o Safari a recalcular layout)
    const el = document.getElementById(targetId)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }

    // 2) espera o layout estabilizar (sidebar anima / fontes carregam)
    setTimeout(() => {
      waitForTargetReady(targetId)
    }, isMobile ? 250 : 80)

    // 3) reforço extra (Safari às vezes precisa de um "segundo passe")
    const t2 = setTimeout(() => {
      forceUpdate(v => v + 1)
    }, isMobile ? 650 : 250)

    return () => clearTimeout(t2)
  }, [currentStep, showWelcome, isActive, isMobile, steps, onRequestOpenSidebar])

  // ✅ Atualiza spotlight quando scroll/resize (mantém alinhado)
  useEffect(() => {
    if (showWelcome || !isActive) return

    const update = () => forceUpdate(v => v + 1)
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)

    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [showWelcome, isActive])

  const getSpotlightStyle = (targetId: string) => {
    const element = document.getElementById(targetId)
    if (!element) return null

    const rect = element.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return null

    return {
      top: rect.top - 8,
      left: rect.left - 8,
      width: rect.width + 16,
      height: rect.height + 16,
    }
  }

  const getTooltipStyle = (targetId: string, position: string = 'right') => {
    // ✅ MOBILE: tooltip fixo embaixo
    if (isMobile) {
      return {
        left: '50%',
        bottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)',
        transform: 'translateX(-50%)',
        width: 'calc(100% - 24px)',
        maxWidth: '520px',
      }
    }

    const element = document.getElementById(targetId)
    if (!element) return { left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }

    const rect = element.getBoundingClientRect()
    const style: any = {}

    switch (position) {
      case 'right':
        style.top = rect.top + rect.height / 2
        style.left = rect.right + 24
        style.transform = 'translateY(-50%)'
        break
      case 'left':
        style.top = rect.top + rect.height / 2
        style.right = window.innerWidth - rect.left + 24
        style.transform = 'translateY(-50%)'
        break
      case 'top':
        style.bottom = window.innerHeight - rect.top + 24
        style.left = rect.left + rect.width / 2
        style.transform = 'translateX(-50%)'
        break
      case 'bottom':
        style.top = rect.bottom + 24
        style.left = rect.left + rect.width / 2
        style.transform = 'translateX(-50%)'
        break
    }

    return style
  }

  if (!isActive) return null

  const step = steps[currentStep]
  const spotlight = targetReady ? getSpotlightStyle(step.targetId) : null

  return (
    <>
      {/* ✅ Boas-vindas */}
      {showWelcome && (
        <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center">
          <div className="w-full h-[100svh] overflow-y-auto px-4 py-10 flex items-center justify-center">
            <div className="text-center w-full max-w-md sm:max-w-xl">
              <h1 className="font-extrabold text-white leading-tight tracking-tight text-3xl sm:text-4xl md:text-5xl">
                Seja Bem-vindo ao seu
                <span className="block">Catálogo Digital! 🎉</span>
              </h1>

              <p className="mt-4 text-gray-300 text-sm sm:text-base md:text-lg leading-relaxed">
                Vamos te guiar em um tour rapidinho para você aprender as principais funções.
              </p>

              <button
                onClick={handleStartTutorial}
                className="mt-8 w-full sm:w-auto inline-flex items-center justify-center px-6 py-4 bg-white text-black font-semibold text-base sm:text-lg rounded-xl hover:bg-gray-100 transition-all active:scale-95 shadow-xl"
              >
                Começar Tutorial
                <ArrowRight className="w-5 h-5 ml-3" />
              </button>

              <button
                onClick={handleSkipTutorial}
                className="block mt-5 mx-auto text-gray-400 hover:text-white transition-colors underline text-sm"
              >
                Pular tutorial (já sei usar)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tutorial passo a passo */}
      {!showWelcome && (
        <div className="fixed inset-0 z-[100]">
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/70" onClick={isMobile ? undefined : handleNextStep} />

          {/* Spotlight (só renderiza quando o alvo estiver pronto) */}
          {spotlight && (
            <div
              className="absolute rounded-xl transition-all duration-300 pointer-events-none"
              style={{
                ...spotlight,
                boxShadow: '0 0 0 9999px rgba(0,0,0,.7), 0 0 60px rgba(99,102,241,.8)',
                border: '3px solid rgba(99,102,241,.85)',
                zIndex: 101,
              }}
            />
          )}

          {/* Tooltip */}
          <div
            className={`
              absolute bg-white rounded-2xl shadow-2xl z-[102] animate-fadeIn
              ${isMobile ? 'p-4' : 'p-6 max-w-sm'}
            `}
            style={getTooltipStyle(step.targetId, step.position || 'right')}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className="text-xs sm:text-sm font-semibold text-indigo-600 mb-1">
                  Passo {currentStep + 1} de {steps.length}
                </div>
                <h3 className={`font-bold text-gray-900 ${isMobile ? 'text-base' : 'text-xl'}`}>{step.title}</h3>
              </div>

              <button onClick={handleSkipTutorial} className="p-1 hover:bg-gray-100 rounded-lg transition-colors ml-2">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <p className={`text-gray-600 ${isMobile ? 'text-sm' : 'text-base'} mb-4 leading-relaxed`}>
              {step.description}
            </p>

            {/* Loading suave enquanto o alvo estabiliza (evita "sumir" no início) */}
            {!targetReady && (
              <div className="mb-4 text-xs text-gray-500 flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
                Preparando destaque…
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex space-x-1">
                {steps.map((_, index) => (
                  <div
                    key={index}
                    className={`h-2 w-2 rounded-full transition-colors ${
                      index === currentStep ? 'bg-indigo-600' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>

              {/* Botão especial para o último passo (Criar Produto) */}
              {currentStep === steps.length - 1 && onRequestCreateProduct ? (
                <button
                  onClick={() => {
                    // CRÍTICO: Fechar o tutorial principal antes de abrir o modal com tour
                    handleCompleteTutorial()
                    // Pequeno delay para garantir que o tutorial feche antes do modal abrir
                    setTimeout(() => {
                      onRequestCreateProduct()
                    }, 100)
                  }}
                  className="flex items-center px-3 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all active:scale-95 shadow-lg text-sm"
                >
                  🚀 Criar Produto
                  <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              ) : (
                <button
                  onClick={handleNextStep}
                  className="flex items-center px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-all active:scale-95"
                >
                  Próximo
                  <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default TutorialOnboarding
