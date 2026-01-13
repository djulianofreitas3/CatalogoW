
import React, { useState, useEffect } from 'react'
import LoginPage from './components/LoginPage'
import DashboardMetre from './components/DashboardMetre'
import DashboardPro from './components/DashboardPro'
import CatalogoDigital from './components/CatalogoDigital'
import { useProdutos } from './hooks/useProdutos'
import { useRevendas } from './hooks/useRevendas'
import { Toaster } from 'react-hot-toast'

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [isRevendaMode, setIsRevendaMode] = useState(false)
  const [revendaId, setRevendaId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [isPublicCatalog, setIsPublicCatalog] = useState(false)

  // Hooks para dados públicos
  const { revendas, getRevendaById } = useRevendas()
  const [publicRevenda, setPublicRevenda] = useState(null)
  const [publicProdutos, setPublicProdutos] = useState([])

  // Detectar se é um acesso direto à revenda
  const getRevendaIdFromUrl = () => {
    const path = window.location.pathname
    const match = path.match(/\/revenda\/([a-f0-9]{24})/)
    return match ? match[1] : null
  }

  // Detectar se é um acesso público ao catálogo (incluindo produto específico)
  const getPublicCatalogIdFromUrl = () => {
    const path = window.location.pathname
    console.log('🔍 Verificando URL para catálogo público:', path)
    // Aceitar tanto /catalogo/{id} quanto /catalogo/{id}/produto/{produtoId}
    const match = path.match(/\/catalogo\/([a-f0-9]{24})/)
    if (match) {
      console.log('✅ ID do catálogo encontrado:', match[1])
      return match[1]
    }
    console.log('❌ Nenhum ID de catálogo encontrado na URL')
    return null
  }

  const { produtos: hookProdutos } = useProdutos({ 
    revendaId: isPublicCatalog ? getPublicCatalogIdFromUrl() : null 
  })

  useEffect(() => {
    const publicCatalogId = getPublicCatalogIdFromUrl()
    const urlRevendaId = getRevendaIdFromUrl()
    
    console.log('🚀 Inicializando App...')
    console.log('📍 URL atual:', window.location.pathname)
    console.log('📂 Public Catalog ID:', publicCatalogId)
    console.log('🏢 URL Revenda ID:', urlRevendaId)
    
    // PRIORIDADE MÁXIMA: Se é catálogo público, configurar IMEDIATAMENTE
    if (publicCatalogId) {
      console.log('🎯 MODO CATÁLOGO PÚBLICO ATIVADO para ID:', publicCatalogId)
      
      // Configurar estado imediatamente
      setIsPublicCatalog(true)
      setRevendaId(publicCatalogId)
      setIsLoggedIn(false)
      setIsRevendaMode(false)
      
      // Carregar dados da revenda pública
      const loadPublicData = async () => {
        try {
          console.log('📡 Carregando dados da revenda:', publicCatalogId)
          const revenda = await getRevendaById(publicCatalogId)
          console.log('📦 Revenda carregada:', revenda)
          
          if (revenda) {
            // Verificar se o catálogo é público
            if (revenda.configuracoes?.catalogo_publico) {
              setPublicRevenda(revenda)
              console.log('✅ Catálogo público configurado com sucesso')
            } else {
              console.log('🚫 Catálogo não é público, mas permitindo acesso')
              setPublicRevenda(revenda) // Permitir acesso mesmo se não configurado como público
            }
          } else {
            console.log('❌ Revenda não encontrada')
            // Não redirecionar automaticamente, deixar o usuário ver o erro
          }
        } catch (error) {
          console.error('💥 Erro ao carregar catálogo público:', error)
          // Não redirecionar automaticamente, deixar o usuário ver o erro
        } finally {
          setLoading(false)
        }
      }
      
      loadPublicData()
      return // CRÍTICO: Sair aqui para evitar conflitos com lógica de dashboard
    }
    
    // APENAS se NÃO for catálogo público, executar lógica de dashboard
    console.log('🏠 Executando lógica de dashboard...')
    
    // Verificar se há uma sessão ativa (modo dashboard)
    const savedSession = localStorage.getItem('dashboard_session')
    
    if (urlRevendaId) {
      // Se há um ID de revenda na URL, configurar modo revenda
      console.log('🏢 Configurando modo revenda para ID:', urlRevendaId)
      setRevendaId(urlRevendaId)
      setIsRevendaMode(true)
      
      // Verificar se já está logado para esta revenda
      if (savedSession) {
        const session = JSON.parse(savedSession)
        if (session.isRevenda && session.revendaId === urlRevendaId) {
          setIsLoggedIn(true)
          console.log('🔐 Sessão de revenda restaurada')
        }
      }
    } else if (savedSession) {
      // Se não há ID na URL mas há sessão salva
      const session = JSON.parse(savedSession)
      setIsLoggedIn(true)
      setIsRevendaMode(session.isRevenda)
      setRevendaId(session.revendaId)
      console.log('🔐 Sessão geral restaurada')
    }
    
    setLoading(false)
  }, [getRevendaById])

  // Atualizar produtos públicos quando hookProdutos mudar
  useEffect(() => {
    if (isPublicCatalog && hookProdutos) {
      console.log('📦 Atualizando produtos públicos:', hookProdutos.length)
      setPublicProdutos(hookProdutos)
    }
  }, [isPublicCatalog, hookProdutos])

  const handleLogin = (isRevenda: boolean = false, revenda_id?: string) => {
    setIsLoggedIn(true)
    setIsRevendaMode(isRevenda)
    setRevendaId(revenda_id || null)
    
    // Salvar sessão
    const session = {
      isRevenda,
      revendaId: revenda_id || null,
      timestamp: Date.now()
    }
    localStorage.setItem('dashboard_session', JSON.stringify(session))
  }

  const handleLogout = () => {
    const currentRevendaId = revendaId
    const wasRevendaMode = isRevendaMode
    
    setIsLoggedIn(false)
    setIsRevendaMode(false)
    setRevendaId(null)
    localStorage.removeItem('dashboard_session')
    
    // Se estava em modo revenda, manter a URL para mostrar o login correto
    if (wasRevendaMode && currentRevendaId) {
      // Manter URL /revenda/{id} para mostrar login da revenda
      console.log('🔓 Logout de revenda, mantendo URL para login correto')
    } else {
      // Limpar URL apenas se era Dashboard Mestre
      window.history.pushState({}, '', '/')
    }
  }

  // Função para voltar ao dashboard (apenas para catálogo público)
  const handleBackToDashboard = () => {
    console.log('🔙 Voltando ao dashboard...')
    // Limpar estado de catálogo público
    setIsPublicCatalog(false)
    setPublicRevenda(null)
    setPublicProdutos([])
    setRevendaId(null)
    
    // Navegar para a home
    window.history.pushState({}, '', '/')
    
    // Verificar se há sessão salva para restaurar
    const savedSession = localStorage.getItem('dashboard_session')
    if (savedSession) {
      const session = JSON.parse(savedSession)
      setIsLoggedIn(true)
      setIsRevendaMode(session.isRevenda)
      setRevendaId(session.revendaId)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    )
  }

  // PRIORIDADE MÁXIMA: Se é um catálogo público, mostrar APENAS o catálogo
  if (isPublicCatalog) {
    console.log('🎨 Renderizando catálogo público')
    console.log('🏢 Public Revenda:', publicRevenda?.nome)
    console.log('📦 Public Produtos:', publicProdutos.length)
    
    if (!publicRevenda) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-100 flex items-center justify-center">
              <span className="text-3xl">❌</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Catálogo não encontrado</h2>
            <p className="text-gray-600 mb-6">Este catálogo pode não estar disponível ou foi removido.</p>
            <button
              onClick={handleBackToDashboard}
              className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Voltar ao Dashboard
            </button>
          </div>
        </div>
      )
    }

    return (
      <div className="App">
        <CatalogoDigital 
          revenda={publicRevenda}
          produtos={publicProdutos}
          onBack={handleBackToDashboard}
        />
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
      </div>
    )
  }

  // Se não está logado, mostrar login
  if (!isLoggedIn) {
    return (
      <div className="App">
        <LoginPage onLogin={handleLogin} />
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
      </div>
    )
  }

  // Se está logado e está em modo revenda, mostrar Dashboard Pro
  if (isLoggedIn && isRevendaMode && revendaId) {
    return (
      <div className="App">
        <DashboardPro revendaId={revendaId} onLogout={handleLogout} />
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
      </div>
    )
  }

  // Caso padrão: Dashboard Mestre
  return (
    <div className="App">
      <DashboardMetre onLogout={handleLogout} />
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
    </div>
  )
}

export default App
