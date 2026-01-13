
import React, { useState } from 'react'
import {X, Store, Mail, Lock, Phone, MapPin, Link, Copy, Eye, EyeOff, ExternalLink} from 'lucide-react'
import toast from 'react-hot-toast'

interface Revenda {
  _id: string
  nome: string
  email: string
  senha: string
  telefone?: string
  endereco?: string
  status: 'ativa' | 'inativa' | 'suspensa'
  owner_id: string
  configuracoes?: {
    logo?: string
    cores?: {
      primaria?: string
      secundaria?: string
    }
    catalogo_publico?: boolean
  }
  createdAt: string
  updatedAt: string
}

interface RevendaInfoModalProps {
  revenda: Revenda
  onClose: () => void
  onAccessDashboard?: () => void
}

const RevendaInfoModal: React.FC<RevendaInfoModalProps> = ({ 
  revenda, 
  onClose, 
  onAccessDashboard 
}) => {
  // Proteção contra revenda undefined
  if (!revenda) {
    return null
  }

  const [showPassword, setShowPassword] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)

  // Gerar link de acesso (simulado - você pode ajustar conforme sua estrutura)
  const accessLink = `${window.location.origin}/revenda/${revenda._id}`

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(type)
      toast.success(`${type} copiado!`)
      setTimeout(() => setCopied(null), 2000)
    } catch (error) {
      toast.error('Erro ao copiar')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ativa': return 'bg-green-100 text-green-800 border-green-200'
      case 'inativa': return 'bg-gray-100 text-gray-800 border-gray-200'
      case 'suspensa': return 'bg-red-100 text-red-800 border-red-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'ativa': return '🟢 Ativa'
      case 'inativa': return '⚪ Inativa'
      case 'suspensa': return '🔴 Suspensa'
      default: return '⚪ Indefinido'
    }
  }

  const handleAccessDashboard = () => {
    // Redirecionar para o dashboard da revenda
    window.open(`/revenda/${revenda._id}`, '_blank')
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-indigo-50 to-blue-50">
          <div className="flex items-center">
            {revenda.configuracoes?.logo ? (
              <img 
                src={revenda.configuracoes.logo} 
                alt={revenda.nome}
                className="w-12 h-12 rounded-lg object-cover mr-4"
              />
            ) : (
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mr-4">
                <Store className="w-6 h-6 text-indigo-600" />
              </div>
            )}
            <div>
              <h2 className="text-xl font-bold text-gray-900">{revenda.nome}</h2>
              <p className="text-sm text-gray-500">Informações da Revenda</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/50 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Status Atual</h3>
            <span className={`px-4 py-2 text-sm font-medium rounded-full border ${getStatusColor(revenda.status)}`}>
              {getStatusText(revenda.status)}
            </span>
          </div>

          {/* Informações Básicas */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Informações Básicas</h3>
            <div className="space-y-4">
              <div className="flex items-center">
                <Mail className="w-5 h-5 text-gray-400 mr-3" />
                <div className="flex-1">
                  <p className="text-sm text-gray-600">Email de Acesso</p>
                  <p className="font-medium text-gray-900">{revenda.email}</p>
                </div>
              </div>

              {revenda.telefone && (
                <div className="flex items-center">
                  <Phone className="w-5 h-5 text-gray-400 mr-3" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-600">Telefone</p>
                    <p className="font-medium text-gray-900">{revenda.telefone}</p>
                  </div>
                </div>
              )}

              {revenda.endereco && (
                <div className="flex items-center">
                  <MapPin className="w-5 h-5 text-gray-400 mr-3" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-600">Endereço</p>
                    <p className="font-medium text-gray-900">{revenda.endereco}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center">
                <Store className="w-5 h-5 text-gray-400 mr-3" />
                <div className="flex-1">
                  <p className="text-sm text-gray-600">Criada em</p>
                  <p className="font-medium text-gray-900">
                    {new Date(revenda.createdAt).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Credenciais de Acesso */}
          <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Lock className="w-5 h-5 text-blue-600 mr-2" />
              Credenciais de Acesso
            </h3>
            <div className="space-y-4">
<div>
	  <label className="block text-sm font-medium text-gray-700 mb-2">
	    Email de Login
	  </label>
	
	  <div className="flex items-center gap-2">
	    {/* Input */}
	    <div className="flex-1 min-w-0">
	      <input
	        type="text"
	        value={revenda.email}
	        readOnly
	        className="w-full h-10 px-3 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm"
	      />
	    </div>
	
	    {/* Botão copiar */}
	    <button
	      onClick={() => copyToClipboard(revenda.email, 'Email')}
	      className="
	        h-10 w-10
	        flex items-center justify-center
	        bg-blue-100 text-blue-700
	        rounded-lg
	        hover:bg-blue-200
	        transition-colors
	      "
	      title="Copiar email"
	    >
	      {copied === 'Email' ? '✓' : <Copy className="w-4 h-4" />}
	    </button>
	  </div>
	</div>

<div>
	  <label className="block text-sm font-medium text-gray-700 mb-2">
	    Senha de Acesso
	  </label>
	
	  <div className="flex items-center gap-2">
	    {/* Input controlado */}
	    <div className="flex-1 min-w-0">
	      <input
	        type={showPassword ? "text" : "password"}
	        value={revenda.senha}
	        readOnly
	        className="
	          w-full
	          h-10
	          px-3
	          bg-white
	          border border-gray-300
	          rounded-lg
	          text-gray-900
	          text-sm
	        "
	      />
	    </div>
	
	    {/* Botão mostrar senha */}
	    <button
	      onClick={() => setShowPassword(!showPassword)}
	      className="
	        h-10 w-10
	        flex items-center justify-center
	        bg-gray-100 text-gray-700
	        rounded-lg
	        hover:bg-gray-200
	        transition-colors
	      "
	      title={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
	    >
	      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
	    </button>
	
	    {/* Botão copiar */}
	    <button
	      onClick={() => copyToClipboard(revenda.senha, 'Senha')}
	      className="
	        h-10 w-10
	        flex items-center justify-center
	        bg-blue-100 text-blue-700
	        rounded-lg
	        hover:bg-blue-200
	        transition-colors
	      "
	      title="Copiar senha"
	    >
	      {copied === 'Senha' ? '✓' : <Copy className="w-4 h-4" />}
	    </button>
	  </div>
	</div>
            </div>
          </div>

          {/* Link de Acesso */}
          <div className="bg-green-50 rounded-xl p-6 border border-green-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Link className="w-5 h-5 text-green-600 mr-2" />
              Link de Acesso da Revenda
            </h3>
            <p className="text-sm text-gray-600 mb-3">
              Compartilhe este link com o dono da revenda para que ele possa acessar seu dashboard:
            </p>
<div className="flex flex-col sm:flex-row sm:items-center gap-2">
	              {/* Input */}
	              <div className="flex-1 min-w-0">
	                <input
	                  type="text"
	                  value={accessLink}
	                  readOnly
	                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm truncate"
	                />
	              </div>
	
	              {/* Botões (no mobile ficam lado a lado ocupando metade/metade) */}
	              <div className="flex gap-2 sm:flex-none">
	                <button
	                  onClick={() => copyToClipboard(accessLink, 'Link')}
	                  className="flex-1 sm:flex-none px-3 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors inline-flex items-center justify-center gap-2"
	                  title="Copiar link"
	                >
	                  {copied === 'Link' ? (
	                    <span className="font-semibold">✓</span>
	                  ) : (
	                    <>
	                      <Copy className="w-4 h-4" />
	                      <span className="sm:hidden text-sm font-medium">Copiar</span>
	                    </>
	                  )}
	                </button>
	
	                <button
	                  onClick={() => window.open(accessLink, '_blank')}
	                  className="flex-1 sm:flex-none px-3 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors inline-flex items-center justify-center gap-2"
	                  title="Abrir / compartilhar"
	                >
	                  <ExternalLink className="w-4 h-4" />
	                  <span className="sm:hidden text-sm font-medium">Abrir</span>
	                </button>
	              </div>
	            </div>
          </div>

          {/* Configurações */}
          {revenda.configuracoes && (
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Configurações</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Catálogo Público</span>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    revenda.configuracoes.catalogo_publico 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {revenda.configuracoes.catalogo_publico ? 'Sim' : 'Não'}
                  </span>
                </div>
                {revenda.configuracoes.cores && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Cores do Sistema</span>
                    <div className="flex space-x-2">
                      <div 
                        className="w-6 h-6 rounded border"
                        style={{ backgroundColor: revenda.configuracoes.cores.primaria }}
                        title="Cor Primária"
                      ></div>
                      <div 
                        className="w-6 h-6 rounded border"
                        style={{ backgroundColor: revenda.configuracoes.cores.secundaria }}
                        title="Cor Secundária"
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex space-x-3 pt-4 border-t">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Fechar
            </button>
            <button
              onClick={handleAccessDashboard}
              className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center"
            >
              <Store className="w-5 h-5 mr-2" />
              Acessar Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RevendaInfoModal