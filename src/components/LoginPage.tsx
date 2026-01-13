
import React, { useState } from 'react'
import {Crown, Mail, Lock, Eye, EyeOff, Store} from 'lucide-react'
import toast from 'react-hot-toast'
import { useRevendas } from '../hooks/useRevendas'
import { lumi } from '../lib/lumi'

interface LoginPageProps {
  onLogin: (isRevenda?: boolean, revendaId?: string) => void
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const { revendas } = useRevendas()

  // Detectar se é acesso à revenda específica
  const getRevendaIdFromUrl = () => {
    const path = window.location.pathname
    const match = path.match(/\/revenda\/([a-f0-9]{24})/)
    return match ? match[1] : null
  }

  const revendaId = getRevendaIdFromUrl()
  const isRevendaAccess = !!revendaId

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email || !password) {
      toast.error('Preencha todos os campos')
      return
    }

    setLoading(true)

    try {
      if (isRevendaAccess) {
        // Validação para acesso específico da revenda
        const revenda = revendas.find(r => r._id === revendaId)
        
        if (!revenda) {
          throw new Error('Revenda não encontrada')
        }

        // Verificar se as credenciais correspondem à revenda
        if (email === revenda.email && password === revenda.senha) {
          // Autenticar no Lumi para permitir upload de arquivos (AGUARDAR conclusão)
          try {
            console.log('🔐 Iniciando autenticação Lumi Auth...')
            await lumi.auth.signIn()
            console.log('✅ Autenticado no Lumi Auth para upload de arquivos')
            console.log('🔑 Token:', lumi.auth.accessToken)
            console.log('👤 Usuário:', lumi.auth.user)
          } catch (authError) {
            console.error('❌ Falha na autenticação Lumi (upload NÃO funcionará):', authError)
            toast.error('Erro na autenticação. Upload de imagens pode não funcionar.')
          }
          
          toast.success(`Bem-vindo(a) à ${revenda.nome}!`)
          // Aguardar um pouco para garantir que a autenticação foi processada
          await new Promise(resolve => setTimeout(resolve, 500))
          onLogin(true, revendaId)
        } else {
          throw new Error('Email ou senha incorretos para esta revenda')
        }
      } else {
        // Autenticação para Dashboard Mestre
        if (email === 'admin@dashboard.com' && password === 'admin123') {
          // Autenticar no Lumi para permitir upload de arquivos (AGUARDAR conclusão)
          try {
            console.log('🔐 Iniciando autenticação Lumi Auth...')
            await lumi.auth.signIn()
            console.log('✅ Autenticado no Lumi Auth para upload de arquivos')
            console.log('🔑 Token:', lumi.auth.accessToken)
            console.log('👤 Usuário:', lumi.auth.user)
          } catch (authError) {
            console.error('❌ Falha na autenticação Lumi (upload NÃO funcionará):', authError)
            toast.error('Erro na autenticação. Upload de imagens pode não funcionar.')
          }
          
          toast.success('Login realizado com sucesso!')
          // Aguardar um pouco para garantir que a autenticação foi processada
          await new Promise(resolve => setTimeout(resolve, 500))
          onLogin(false)
        } else {
          throw new Error('Credenciais de administrador inválidas')
        }
      }
    } catch (error: any) {
      console.error('Erro no login:', error)
      toast.error(error.message || 'Erro ao fazer login. Verifique suas credenciais.')
    } finally {
      setLoading(false)
    }
  }

  // Buscar informações da revenda para exibir
  const revendaInfo = isRevendaAccess ? revendas.find(r => r._id === revendaId) : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          {isRevendaAccess ? (
            <>
              <div className="mx-auto w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                <Store className="w-8 h-8 text-indigo-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {revendaInfo?.nome || 'Acesso à Revenda'}
              </h1>
              <p className="text-gray-600">
                Entre com suas credenciais para acessar o dashboard
              </p>
              <div className="mt-3 text-sm text-indigo-600 bg-indigo-50 rounded-lg p-3">
                <p className="font-bold text-center mb-2">Acesso Restrito</p>
                {revendaInfo && (
                  <div className="text-center space-y-1">
                    <p><strong>Email:</strong> {revendaInfo.email}</p>
                    <p><strong>Senha:</strong> {revendaInfo.senha}</p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="mx-auto w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                <Crown className="w-8 h-8 text-indigo-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Metre</h1>
              <p className="text-gray-600">
                Catálogo Digital Gestão de Revendas
              </p>
              <div className="mt-3 text-sm text-indigo-600 bg-indigo-50 rounded-lg p-3">
                <p><strong>Email:</strong> admin@dashboard.com</p>
                <p><strong>Senha:</strong> admin123</p>
              </div>
            </>
          )}
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  placeholder=""
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-3 px-4 rounded-lg hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Entrando...
                </div>
              ) : (
                isRevendaAccess ? 'Acessar Painel' : 'Entrar no Sistema'
              )}
            </button>
          </form>

          {/* Footer */}
          {!isRevendaAccess && (
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500">
                Sistema seguro de gestão de revendas
              </p>
            </div>
          )}
        </div>

        {/* Additional Info for Revenda Access */}
        {isRevendaAccess && (
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <Store className="w-5 h-5 text-blue-400" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800">
                  Acesso Individual
                </h3>
                <div className="mt-2 text-sm text-blue-700">
                  <p>
                    Este link é exclusivo seu, após o login, você terá acesso ao dashboard de gestão de produtos e catálogo digital.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default LoginPage
