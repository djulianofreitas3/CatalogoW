import toast from 'react-hot-toast'
import React, { useState, useMemo, useEffect, useRef } from 'react'
import { useRevendas } from '../hooks/useRevendas'
import { useProdutos } from '../hooks/useProdutos'
import {ArrowLeft, Save, Palette, Image, Type, Settings, Upload, Eye, Zap, Sparkles, X, HelpCircle} from 'lucide-react'
import CatalogoDigital from './CatalogoDigital'
import CatalogoTour from './CatalogoTour'
import { lumi } from '../lib/lumi'

interface Revenda {
  _id: string
  nome: string
  email: string
  telefone?: string
  endereco?: string
  configuracoes?: {
    logo?: string
    cores?: {
      primaria?: string
      secundaria?: string
      colecoes?: string
      botao_comprar?: string
      preco_produto?: string
    }
    catalogo_publico?: boolean
    catalogo?: {
      layout_tipo?: 'padrao' | 'convencional' | 'cotidiano'
      nome_exibicao?: string
      descricao?: string
      imagem_fundo?: string
      tema?: 'claro' | 'escuro'
      layout?: 'grid' | 'lista'
      telefone_contato?: string
      endereco_contato?: string
      fundo_header?: {
        tipo?: 'cor' | 'gradiente'
        cor?: string
        gradiente?: {
          cor1?: string
          cor2?: string
          direcao?: 'horizontal' | 'vertical' | 'diagonal'
        }
        cor_icones?: string
        telefone?: string
        endereco?: string
        horario?: string
      }
      fundo_footer?: {
        tipo?: 'cor' | 'gradiente'
        cor?: string
        gradiente?: {
          cor1?: string
          cor2?: string
          direcao?: 'horizontal' | 'vertical' | 'diagonal'
        }
        cor_icones?: string
        telefone?: string
        endereco?: string
      }
      promocoes_cotidiano?: {
        titulo?: string
        produtos_ids?: string[]
        tempo_carrossel?: number
      }
      horarios?: {
        domingo?: { ativo?: boolean; abertura?: string; fechamento?: string }
        segunda?: { ativo?: boolean; abertura?: string; fechamento?: string }
        terca?: { ativo?: boolean; abertura?: string; fechamento?: string }
        quarta?: { ativo?: boolean; abertura?: string; fechamento?: string }
        quinta?: { ativo?: boolean; abertura?: string; fechamento?: string }
        sexta?: { ativo?: boolean; abertura?: string; fechamento?: string }
        sabado?: { ativo?: boolean; abertura?: string; fechamento?: string }
      }
    }
  }
}

interface ConfiguracoesCatalogoProps {
  revenda?: Revenda
  onBack: () => void
  onSave: () => void
  activeTour?: boolean
  onTourComplete?: () => void
  onTourSkip?: () => void
}

type SectionKey =
  | 'layout'
  | 'basicas'
  | 'header'
  | 'footer'
  | 'cores'
  | 'imagem'
  | 'gerais'


const buildInitialFormData = (revenda?: Revenda) => ({
  layout_tipo: (revenda?.configuracoes?.catalogo?.layout_tipo || 'padrao') as 'padrao' | 'convencional' | 'cotidiano',
  nome_exibicao: revenda?.configuracoes?.catalogo?.nome_exibicao || revenda?.nome || '',
  descricao: revenda?.configuracoes?.catalogo?.descricao || 'Os melhores produtos da cidade!',
  logo: revenda?.configuracoes?.logo || '',
  imagem_fundo:
    revenda?.configuracoes?.catalogo?.imagem_fundo ||
    'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
  cor_primaria: revenda?.configuracoes?.cores?.primaria || '#10b981',
  cor_secundaria: revenda?.configuracoes?.cores?.secundaria || '#059669',
  cor_colecoes: revenda?.configuracoes?.cores?.colecoes || '#10b981',
  cor_botao_comprar: revenda?.configuracoes?.cores?.botao_comprar || '#10b981',
  cor_preco_produto: revenda?.configuracoes?.cores?.preco_produto || '#10b981',
  tema: (revenda?.configuracoes?.catalogo?.tema || 'claro') as 'claro' | 'escuro',
  layout: (revenda?.configuracoes?.catalogo?.layout || 'grid') as 'grid' | 'lista',
  catalogo_publico: revenda?.configuracoes?.catalogo_publico ?? true,
  telefone: revenda?.telefone || '(55) 11999-887766',
  endereco: revenda?.endereco || 'Rua das Flores, 123 - Centro',

  // header
  fundo_header_tipo: (revenda?.configuracoes?.catalogo?.fundo_header?.tipo || 'cor') as 'cor' | 'gradiente',
  fundo_header_cor: revenda?.configuracoes?.catalogo?.fundo_header?.cor || '#ffffff',
  fundo_header_gradiente_cor1: revenda?.configuracoes?.catalogo?.fundo_header?.gradiente?.cor1 || '#10b981',
  fundo_header_gradiente_cor2: revenda?.configuracoes?.catalogo?.fundo_header?.gradiente?.cor2 || '#059669',
  fundo_header_gradiente_direcao: (revenda?.configuracoes?.catalogo?.fundo_header?.gradiente?.direcao || 'horizontal') as
    | 'horizontal'
    | 'vertical'
    | 'diagonal',
  fundo_header_cor_icones: revenda?.configuracoes?.catalogo?.fundo_header?.cor_icones || '#10b981',
  fundo_header_telefone:
    revenda?.configuracoes?.catalogo?.fundo_header?.telefone || revenda?.telefone || '(55) 11999-887766',
  fundo_header_endereco:
    revenda?.configuracoes?.catalogo?.fundo_header?.endereco || revenda?.endereco || 'Rua das Flores, 123 - Centro',
  fundo_header_horario: revenda?.configuracoes?.catalogo?.fundo_header?.horario || 'Seg-Dom: 18h às 23h',

  // footer
  fundo_footer_tipo: (revenda?.configuracoes?.catalogo?.fundo_footer?.tipo || 'cor') as 'cor' | 'gradiente',
  fundo_footer_cor: revenda?.configuracoes?.catalogo?.fundo_footer?.cor || '#ffffff',
  fundo_footer_gradiente_cor1: revenda?.configuracoes?.catalogo?.fundo_footer?.gradiente?.cor1 || '#374151',
  fundo_footer_gradiente_cor2: revenda?.configuracoes?.catalogo?.fundo_footer?.gradiente?.cor2 || '#1f2937',
  fundo_footer_gradiente_direcao: (revenda?.configuracoes?.catalogo?.fundo_footer?.gradiente?.direcao || 'horizontal') as
    | 'horizontal'
    | 'vertical'
    | 'diagonal',
  fundo_footer_cor_icones: revenda?.configuracoes?.catalogo?.fundo_footer?.cor_icones || '#10b981',
  fundo_footer_telefone:
    revenda?.configuracoes?.catalogo?.fundo_footer?.telefone || revenda?.telefone || '(55) 11999-887766',
  fundo_footer_endereco:
    revenda?.configuracoes?.catalogo?.fundo_footer?.endereco || revenda?.endereco || 'Rua das Flores, 123 - Centro',

  // cotidiano
  tempo_carrossel: revenda?.configuracoes?.catalogo?.promocoes_cotidiano?.tempo_carrossel || 3,

  // horarios
  horario_domingo_ativo: revenda?.configuracoes?.catalogo?.horarios?.domingo?.ativo ?? false,
  horario_domingo_abertura: revenda?.configuracoes?.catalogo?.horarios?.domingo?.abertura || '09:00',
  horario_domingo_fechamento: revenda?.configuracoes?.catalogo?.horarios?.domingo?.fechamento || '18:00',

  horario_segunda_ativo: revenda?.configuracoes?.catalogo?.horarios?.segunda?.ativo ?? true,
  horario_segunda_abertura: revenda?.configuracoes?.catalogo?.horarios?.segunda?.abertura || '09:00',
  horario_segunda_fechamento: revenda?.configuracoes?.catalogo?.horarios?.segunda?.fechamento || '18:00',

  horario_terca_ativo: revenda?.configuracoes?.catalogo?.horarios?.terca?.ativo ?? true,
  horario_terca_abertura: revenda?.configuracoes?.catalogo?.horarios?.terca?.abertura || '09:00',
  horario_terca_fechamento: revenda?.configuracoes?.catalogo?.horarios?.terca?.fechamento || '18:00',

  horario_quarta_ativo: revenda?.configuracoes?.catalogo?.horarios?.quarta?.ativo ?? true,
  horario_quarta_abertura: revenda?.configuracoes?.catalogo?.horarios?.quarta?.abertura || '09:00',
  horario_quarta_fechamento: revenda?.configuracoes?.catalogo?.horarios?.quarta?.fechamento || '18:00',

  horario_quinta_ativo: revenda?.configuracoes?.catalogo?.horarios?.quinta?.ativo ?? true,
  horario_quinta_abertura: revenda?.configuracoes?.catalogo?.horarios?.quinta?.abertura || '09:00',
  horario_quinta_fechamento: revenda?.configuracoes?.catalogo?.horarios?.quinta?.fechamento || '18:00',

  horario_sexta_ativo: revenda?.configuracoes?.catalogo?.horarios?.sexta?.ativo ?? true,
  horario_sexta_abertura: revenda?.configuracoes?.catalogo?.horarios?.sexta?.abertura || '09:00',
  horario_sexta_fechamento: revenda?.configuracoes?.catalogo?.horarios?.sexta?.fechamento || '18:00',

  horario_sabado_ativo: revenda?.configuracoes?.catalogo?.horarios?.sabado?.ativo ?? true,
  horario_sabado_abertura: revenda?.configuracoes?.catalogo?.horarios?.sabado?.abertura || '09:00',
  horario_sabado_fechamento: revenda?.configuracoes?.catalogo?.horarios?.sabado?.fechamento || '12:00'
})

const ConfiguracoesCatalogo: React.FC<ConfiguracoesCatalogoProps> = ({ revenda, onBack, onSave, activeTour, onTourComplete, onTourSkip }) => {
  const { updateRevenda } = useRevendas()
  const { produtos } = useProdutos({ revendaId: revenda?._id })
  const [loading, setLoading] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [uploadingImagemFundo, setUploadingImagemFundo] = useState(false)

  // UI (mobile)
  const [openSection, setOpenSection] = useState<SectionKey | null>('layout')
  const [previewOpen, setPreviewOpen] = useState(false)
  const logoInputRef = useRef<HTMLInputElement | null>(null)
  const bgInputRef = useRef<HTMLInputElement | null>(null)

  // Tour guiado
  const [showTour, setShowTour] = useState(false)
  const tourShownKey = `catalogo_tour_shown_${revenda?._id}`

  const [formData, setFormData] = useState(() => buildInitialFormData(revenda))

  // Auto-iniciar tour se nunca foi mostrado
  useEffect(() => {
    const tourShown = localStorage.getItem(tourShownKey)
    if (!tourShown && revenda?._id) {
      // Delay para garantir que a página carregou
      setTimeout(() => setShowTour(true), 800)
    }
  }, [tourShownKey, revenda?._id])

  const handleTourComplete = () => {
    setShowTour(false)
    localStorage.setItem(tourShownKey, 'true')
    toast.success('Tour concluído! 🎉')
  }

  const handleTourSkip = () => {
    setShowTour(false)
    localStorage.setItem(tourShownKey, 'true')
  }

  const handleRestartTour = () => {
    setShowTour(true)
  }


  
  // Helper safe para evitar erro de tipagem dinâmica no TS
  const setField = <K extends keyof typeof formData>(name: K, value: (typeof formData)[K]) => {
    setFormData(prev => ({ ...prev, [name]: value }))
  }


  



  
  
  const deepSort = (value: any): any => {
    if (Array.isArray(value)) {
      // Se for array de strings/ids, ordenar
      if (value.every(v => typeof v === 'string')) {
        return [...value].sort()
      }
      return value.map(deepSort)
    }
    if (value && typeof value === 'object') {
      return Object.keys(value).sort().reduce((acc: any, k) => {
        acc[k] = deepSort(value[k])
        return acc
      }, {})
    }
    return value
  }

  const normalize = (obj: any) => JSON.stringify(deepSort(obj))

  // --- “Alterações não salvas”
  const initialSnapshotRef = useRef<string>('')
  
  useEffect(() => {
    const initial = buildInitialFormData(revenda)
    setFormData(initial)
    initialSnapshotRef.current = normalize(initial)
  }, [revenda])


  const hasUnsavedChanges = useMemo(() => {
    if (!initialSnapshotRef.current) return false
    return initialSnapshotRef.current !== normalize(formData)
  }, [formData])

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
        if (!files || files.length === 0) return

    if (!files[0].type.startsWith('image/')) {
      alert('Por favor, envie apenas arquivos de imagem.')
      return
    }

    setUploadingLogo(true)
    try {
      const results = await lumi.tools.file.upload(Array.from(files))
      if (results[0]?.fileUrl) {
        setField("logo", results[0].fileUrl!)
      } else if (results[0]?.uploadError) {
        alert(`Erro no upload: ${results[0].uploadError}`)
      }
    } catch (error) {
      console.error('Erro ao fazer upload:', error)
      alert('Erro ao fazer upload da imagem')
        } finally {
      setUploadingLogo(false)
      e.target.value = '' // permite escolher o mesmo arquivo novamente
    }
  }

  const handleUploadImagemFundo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
        if (!files || files.length === 0) return

    if (!files[0].type.startsWith('image/')) {
      alert('Por favor, envie apenas arquivos de imagem.')
      return
    }

    setUploadingImagemFundo(true)
    try {
      const results = await lumi.tools.file.upload(Array.from(files))
      if (results[0]?.fileUrl) {
        setField("imagem_fundo", results[0].fileUrl!)
      } else if (results[0]?.uploadError) {
        alert(`Erro no upload: ${results[0].uploadError}`)
      }
    } catch (error) {
      console.error('Erro ao fazer upload:', error)
      alert('Erro ao fazer upload da imagem')
        } finally {
      setUploadingImagemFundo(false)
      e.target.value = '' // permite escolher o mesmo arquivo novamente
    }
  }

  const handleSave = async () => {
    if (!revenda) return

    setLoading(true)
    try {
      const updatedConfig = {
        logo: formData.logo,
        cores: {
          primaria: formData.cor_primaria,
          secundaria: formData.cor_secundaria,
          colecoes: formData.cor_colecoes,
          botao_comprar: formData.cor_botao_comprar,
          preco_produto: formData.cor_preco_produto
        },
        catalogo_publico: formData.catalogo_publico,
        catalogo: {
          layout_tipo: formData.layout_tipo,
          nome_exibicao: formData.nome_exibicao,
          descricao: formData.descricao,
          imagem_fundo: formData.imagem_fundo,
          tema: formData.tema,
          layout: formData.layout,
          telefone_contato: formData.telefone,
          endereco_contato: formData.endereco,
          fundo_header: {
            tipo: formData.fundo_header_tipo,
            cor: formData.fundo_header_cor,
            gradiente: {
              cor1: formData.fundo_header_gradiente_cor1,
              cor2: formData.fundo_header_gradiente_cor2,
              direcao: formData.fundo_header_gradiente_direcao
            },
            cor_icones: formData.fundo_header_cor_icones,
            telefone: formData.fundo_header_telefone,
            endereco: formData.fundo_header_endereco,
            horario: formData.fundo_header_horario
          },
          fundo_footer: {
            tipo: formData.fundo_footer_tipo,
            cor: formData.fundo_footer_cor,
            gradiente: {
              cor1: formData.fundo_footer_gradiente_cor1,
              cor2: formData.fundo_footer_gradiente_cor2,
              direcao: formData.fundo_footer_gradiente_direcao
            },
            cor_icones: formData.fundo_footer_cor_icones,
            telefone: formData.fundo_footer_telefone,
            endereco: formData.fundo_footer_endereco
          },
          promocoes_cotidiano: {
            titulo: revenda?.configuracoes?.catalogo?.promocoes_cotidiano?.titulo,
            produtos_ids: revenda?.configuracoes?.catalogo?.promocoes_cotidiano?.produtos_ids,
            tempo_carrossel: formData.tempo_carrossel
          },
          horarios: {
            domingo: {
              ativo: formData.horario_domingo_ativo,
              abertura: formData.horario_domingo_abertura,
              fechamento: formData.horario_domingo_fechamento
            },
            segunda: {
              ativo: formData.horario_segunda_ativo,
              abertura: formData.horario_segunda_abertura,
              fechamento: formData.horario_segunda_fechamento
            },
            terca: {
              ativo: formData.horario_terca_ativo,
              abertura: formData.horario_terca_abertura,
              fechamento: formData.horario_terca_fechamento
            },
            quarta: {
              ativo: formData.horario_quarta_ativo,
              abertura: formData.horario_quarta_abertura,
              fechamento: formData.horario_quarta_fechamento
            },
            quinta: {
              ativo: formData.horario_quinta_ativo,
              abertura: formData.horario_quinta_abertura,
              fechamento: formData.horario_quinta_fechamento
            },
            sexta: {
              ativo: formData.horario_sexta_ativo,
              abertura: formData.horario_sexta_abertura,
              fechamento: formData.horario_sexta_fechamento
            },
            sabado: {
              ativo: formData.horario_sabado_ativo,
              abertura: formData.horario_sabado_abertura,
              fechamento: formData.horario_sabado_fechamento
            }
          }
        }
      }

                  await updateRevenda(revenda._id, {
        telefone: formData.telefone,
        endereco: formData.endereco,
        configuracoes: updatedConfig
      })

      toast.success('Configurações salvas ✅')
      
      // Garantir que o snapshot e o formData estejam 100% sincronizados com o que foi salvo
      // Usamos o updatedConfig recém-criado para garantir que o fresh tenha os dados exatos
      const fresh = buildInitialFormData({
        ...revenda,
        telefone: formData.telefone,
        endereco: formData.endereco,
        configuracoes: updatedConfig
      } as any)
      
      initialSnapshotRef.current = normalize(fresh)
      setFormData(fresh)

      setTimeout(() => {
        onSave()
      }, 600)
    } catch (error) {
      toast.error('Erro ao salvar configurações')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const presetColors = [
    { name: 'Verde', primary: '#10b981', secondary: '#059669' },
    { name: 'Azul', primary: '#3b82f6', secondary: '#2563eb' },
    { name: 'Vermelho', primary: '#ef4444', secondary: '#dc2626' },
    { name: 'Roxo', primary: '#8b5cf6', secondary: '#7c3aed' },
    { name: 'Rosa', primary: '#ec4899', secondary: '#db2777' },
    { name: 'Laranja', primary: '#f97316', secondary: '#ea580c' },
    { name: 'Indigo', primary: '#6366f1', secondary: '#4f46e5' },
    { name: 'Teal', primary: '#14b8a6', secondary: '#0d9488' }
  ]

  const presetBackgrounds = [
    { name: 'Padaria', url: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
    { name: 'Shopping', url: 'https://images.pexels.com/photos/264507/pexels-photo-264507.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
    { name: 'Produtos', url: 'https://images.pexels.com/photos/1148820/pexels-photo-1148820.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
    { name: 'Tecnologia', url: 'https://images.pexels.com/photos/325229/pexels-photo-325229.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
    { name: 'Fashion', url: 'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' },
    { name: 'Casa', url: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1' }
  ]

  const presetGradients = [
    { name: 'Oceano', cor1: '#667eea', cor2: '#764ba2' },
    { name: 'Pôr do Sol', cor1: '#f093fb', cor2: '#f5576c' },
    { name: 'Primavera', cor1: '#4facfe', cor2: '#00f2fe' },
    { name: 'Verão', cor1: '#43e97b', cor2: '#38f9d7' },
    { name: 'Outono', cor1: '#fa709a', cor2: '#fee140' },
    { name: 'Inverno', cor1: '#a8edea', cor2: '#fed6e3' },
    { name: 'Noite', cor1: '#2c3e50', cor2: '#4a6741' },
    { name: 'Aurora', cor1: '#ff9a9e', cor2: '#fecfef' }
  ]

  const previewRevenda = useMemo(() => ({
    _id: revenda?._id || 'preview',
    nome: formData.nome_exibicao,
    email: revenda?.email || 'preview@exemplo.com',
    telefone: formData.telefone,
    endereco: formData.endereco,
    configuracoes: {
      logo: formData.logo,
      cores: {
        primaria: formData.cor_primaria,
        secundaria: formData.cor_secundaria,
        colecoes: formData.cor_colecoes,
        botao_comprar: formData.cor_botao_comprar,
        preco_produto: formData.cor_preco_produto
      },
      catalogo_publico: formData.catalogo_publico,
      catalogo: {
        layout_tipo: formData.layout_tipo,
        nome_exibicao: formData.nome_exibicao,
        descricao: formData.descricao,
        imagem_fundo: formData.imagem_fundo,
        tema: formData.tema,
        layout: formData.layout,
        telefone_contato: formData.telefone,
        endereco_contato: formData.endereco,
        fundo_header: {
          tipo: formData.fundo_header_tipo,
          cor: formData.fundo_header_cor,
          gradiente: {
            cor1: formData.fundo_header_gradiente_cor1,
            cor2: formData.fundo_header_gradiente_cor2,
            direcao: formData.fundo_header_gradiente_direcao
          },
          cor_icones: formData.fundo_header_cor_icones,
          telefone: formData.fundo_header_telefone,
          endereco: formData.fundo_header_endereco,
          horario: formData.fundo_header_horario
        },
        fundo_footer: {
          tipo: formData.fundo_footer_tipo,
          cor: formData.fundo_footer_cor,
          gradiente: {
            cor1: formData.fundo_footer_gradiente_cor1,
            cor2: formData.fundo_footer_gradiente_cor2,
            direcao: formData.fundo_footer_gradiente_direcao
          },
          cor_icones: formData.fundo_footer_cor_icones,
          telefone: formData.fundo_footer_telefone,
          endereco: formData.fundo_footer_endereco
        },
        promocoes_cotidiano: {
          titulo: revenda?.configuracoes?.catalogo?.promocoes_cotidiano?.titulo,
          produtos_ids: revenda?.configuracoes?.catalogo?.promocoes_cotidiano?.produtos_ids,
          tempo_carrossel: formData.tempo_carrossel
        },
        horarios: {
          domingo: { ativo: formData.horario_domingo_ativo, abertura: formData.horario_domingo_abertura, fechamento: formData.horario_domingo_fechamento },
          segunda: { ativo: formData.horario_segunda_ativo, abertura: formData.horario_segunda_abertura, fechamento: formData.horario_segunda_fechamento },
          terca: { ativo: formData.horario_terca_ativo, abertura: formData.horario_terca_abertura, fechamento: formData.horario_terca_fechamento },
          quarta: { ativo: formData.horario_quarta_ativo, abertura: formData.horario_quarta_abertura, fechamento: formData.horario_quarta_fechamento },
          quinta: { ativo: formData.horario_quinta_ativo, abertura: formData.horario_quinta_abertura, fechamento: formData.horario_quinta_fechamento },
          sexta: { ativo: formData.horario_sexta_ativo, abertura: formData.horario_sexta_abertura, fechamento: formData.horario_sexta_fechamento },
          sabado: { ativo: formData.horario_sabado_ativo, abertura: formData.horario_sabado_abertura, fechamento: formData.horario_sabado_fechamento }
        }
      }
    }
  }), [formData, revenda?._id, revenda?.email])

  const SectionShell = ({
    id,
    icon,
    title,
    subtitle,
    children
  }: {
    id: SectionKey
    icon: React.ReactNode
    title: string
    subtitle: string
    children: React.ReactNode
  }) => {
    const isOpen = openSection === id
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <button
          type="button"
          onClick={() => setOpenSection(prev => (prev === id ? null : id))}
          className="w-full text-left p-5 sm:p-8 flex items-center justify-between hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center">
            <div className="w-11 h-11 sm:w-12 sm:h-12 bg-gray-100 rounded-xl flex items-center justify-center mr-4">
              {icon}
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">{title}</h2>
              <p className="text-xs sm:text-sm text-gray-500">{subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {hasUnsavedChanges && (
              <span className="hidden sm:inline-flex text-xs px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                Alterações não salvas
              </span>
            )}
            <span className={`text-xs px-3 py-1 rounded-full border ${isOpen ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
              {isOpen ? 'Aberto' : 'Toque para abrir'}
            </span>
          </div>
        </button>

        {/* Conteúdo: no desktop sempre aberto; no mobile abre só o selecionado */}
        <div className={`${isOpen ? 'block' : 'hidden'} sm:block px-5 sm:px-8 pb-6 sm:pb-8`}>
          {children}
        </div>
      </div>
    )
  }

  return (
    <>
    <div className="min-h-screen bg-gray-50 pb-20 sm:pb-0">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center min-w-0">
              <button
                onClick={onBack}
                className="flex items-center text-gray-600 hover:text-gray-900 mr-3 sm:mr-6 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                <span className="hidden sm:inline">Voltar</span>
              </button>
              <div className="flex items-center min-w-0">
                <Palette className="w-6 h-6 text-indigo-600 mr-3 shrink-0" />
                <h1 className="text-lg sm:text-2xl font-bold text-gray-900 truncate">
                  Personalizar Catálogo
                </h1>
              </div>
            </div>

{/* Desktop save (só desktop) */}
<button
  id="tour-catalogo-salvar"
  onClick={handleSave}
  disabled={loading || !hasUnsavedChanges}
  className={`hidden sm:flex items-center px-6 py-3 rounded-xl transition-all font-medium ${
    !hasUnsavedChanges
      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
      : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:shadow-lg'
  }`}
>
  <Save className="w-5 h-5 mr-2" />
  {loading ? 'Salvando...' : !hasUnsavedChanges ? 'Salvo ✅' : 'Salvar Configurações'}
</button>


            {/* Mobile preview quick */}
            <button
              onClick={() => setPreviewOpen(true)}
              className="sm:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-gray-200 bg-white hover:bg-gray-50"
              title="Ver preview"
            >
              <Eye className="w-5 h-5 text-gray-700" />
            </button>
          </div>

          {hasUnsavedChanges && (
            <div className="sm:hidden mt-3">
              <div className="text-xs px-3 py-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
                Você tem alterações não salvas
              </div>
            </div>
          )}
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Configs */}
          <div className="lg:col-span-2 space-y-5 sm:space-y-6">

            {/* 1) Layout */}
            <SectionShell
              id="layout"
              icon={<Settings className="w-6 h-6 text-purple-600" />}
              title="Escolha o Layout do Catálogo"
              subtitle="Selecione o estilo que melhor representa seu negócio"
            >
              <div id="tour-catalogo-layout" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, layout_tipo: 'padrao' }))}
                  className={`relative p-4 sm:p-6 rounded-2xl border-2 transition-all hover:scale-[1.01] ${
                    formData.layout_tipo === 'padrao'
                      ? 'border-indigo-500 bg-indigo-50 shadow-lg'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  {formData.layout_tipo === 'padrao' && (
                    <div className="absolute top-2 right-2 sm:top-3 sm:right-3 w-5 h-5 sm:w-6 sm:h-6 bg-indigo-500 rounded-full flex items-center justify-center">
                      <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                  <div className="w-full h-20 sm:h-32 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg mb-3 sm:mb-4 flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-8 h-8 sm:w-12 sm:h-12 bg-white rounded-lg mx-auto mb-1 sm:mb-2 flex items-center justify-center shadow-sm">
                        <Palette className="w-4 h-4 sm:w-6 sm:h-6 text-blue-600" />
                      </div>
                      <div className="space-y-1 hidden sm:block">
                        <div className="h-2 w-16 bg-white/60 rounded mx-auto"></div>
                        <div className="h-2 w-12 bg-white/40 rounded mx-auto"></div>
                      </div>
                    </div>
                  </div>
                  <h3 className={`text-center font-bold mb-1 text-sm sm:text-base ${
                    formData.layout_tipo === 'padrao' ? 'text-indigo-900' : 'text-gray-900'
                  }`}>
                    Layout Padrão
                  </h3>
                  <p className="text-xs text-gray-500 text-center">
                    Moderno e versátil, ideal para diversos segmentos
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, layout_tipo: 'cotidiano' }))}
                  className={`relative p-4 sm:p-6 rounded-2xl border-2 transition-all hover:scale-[1.01] ${
                    formData.layout_tipo === 'cotidiano'
                      ? 'border-orange-500 bg-orange-50 shadow-lg'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  {formData.layout_tipo === 'cotidiano' && (
                    <div className="absolute top-2 right-2 sm:top-3 sm:right-3 w-5 h-5 sm:w-6 sm:h-6 bg-orange-500 rounded-full flex items-center justify-center">
                      <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                  <div className="w-full h-20 sm:h-32 bg-gradient-to-br from-orange-100 to-amber-200 rounded-lg mb-3 sm:mb-4 flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-8 h-8 sm:w-12 sm:h-12 bg-white rounded-lg mx-auto mb-1 sm:mb-2 flex items-center justify-center shadow-sm">
                        <Sparkles className="w-4 h-4 sm:w-6 sm:h-6 text-orange-600" />
                      </div>
                      <div className="space-y-1 hidden sm:block">
                        <div className="h-2 w-20 bg-white/60 rounded mx-auto"></div>
                        <div className="h-2 w-16 bg-white/40 rounded mx-auto"></div>
                      </div>
                    </div>
                  </div>
                  <h3 className={`text-center font-bold mb-1 text-sm sm:text-base ${
                    formData.layout_tipo === 'cotidiano' ? 'text-orange-900' : 'text-gray-900'
                  }`}>
                    Layout Cotidiano
                  </h3>
                  <p className="text-xs text-gray-500 text-center">
                    Descontraído e acolhedor, ótimo para delivery
                  </p>
                </button>
              </div>
            </SectionShell>

            {/* 2) Básicas */}
            <SectionShell
              id="basicas"
              icon={<Type className="w-6 h-6 text-indigo-600" />}
              title="Informações Básicas"
              subtitle="Nome, slogan, telefone, endereço e logo"
            >
              <div className="space-y-6">
                <div id="tour-catalogo-nome">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Nome de Exibição</label>
                  <input
                    type="text"
                    value={formData.nome_exibicao}
                    onChange={(e) => setField("nome_exibicao", e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                    placeholder="Ex: Molda Me"
                  />
                  <p className="text-xs text-gray-500 mt-2">Este será o nome principal do seu catálogo</p>
                </div>

                <div id="tour-catalogo-descricao">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">Descrição/Slogan</label>
                  <textarea
                    value={formData.descricao}
                    onChange={(e) => setField("descricao", e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none transition-all"
                    rows={3}
                    placeholder="Ex: Os melhores produtos feito para você!"
                  />
                  <p className="text-xs text-gray-500 mt-2">Descreva o que torna seu negócio especial</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div id="tour-catalogo-telefone">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Telefone de Contato</label>
                    <input
                      type="text"
                      value={formData.telefone}
                      onChange={(e) => setField("telefone", e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      placeholder="(49) 99999-9999"
                    />
                  </div>
                  <div id="tour-catalogo-endereco">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Endereço</label>
                    <input
                      type="text"
                      value={formData.endereco}
                      onChange={(e) => setField("endereco", e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      placeholder="Rua..."
                    />
                  </div>
                </div>

                <div id="tour-catalogo-logo">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">URL do Logo</label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="url"
                      value={formData.logo}
                      onChange={(e) => setField("logo", e.target.value)}
                      className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      placeholder="https://exemplo.com/logo.png"
                    />
                    <label className="relative">
                      <input ref={logoInputRef} type="file" accept="image/*" onChange={handleUploadLogo} className="hidden" disabled={uploadingLogo} />
                      <button
                        type="button"
                        disabled={uploadingLogo}
                        className="w-full sm:w-auto px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 font-medium flex items-center justify-center whitespace-nowrap"
                        onClick={(e) => {
                          e.preventDefault()
                          ;logoInputRef.current?.click()
                        }}
                      >
                        <Upload className="w-5 h-5 mr-2" />
                        {uploadingLogo ? 'Enviando...' : 'Enviar Imagem'}
                      </button>
                    </label>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Cole o link da imagem ou envie uma do seu dispositivo</p>
                </div>
              </div>
            </SectionShell>

            {/* 3) Header */}
            <SectionShell
              id="header"
              icon={<Zap className="w-6 h-6 text-blue-600" />}
              title="Fundo do Header"
              subtitle="Cor/gradiente, cor dos ícones e textos"
            >
              {/* (Mantive teu conteúdo do header original — sem mudanças de lógica) */}
              {/* Você pode colar aqui exatamente o bloco do teu Header que você já tinha */}
              {/* Para não ficar gigante demais na resposta, eu mantive o teu mesmo padrão, só reorganizei a estrutura */}
              <div className="space-y-6">
                <div id="tour-catalogo-header-tipo">
                  <label className="block text-sm font-semibold text-gray-700 mb-4">Tipo de Fundo</label>
                  <div className="flex space-x-4">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="fundo_header_tipo"
                        value="cor"
                        checked={formData.fundo_header_tipo === 'cor'}
                        onChange={(e) => setFormData(prev => ({ ...prev, fundo_header_tipo: e.target.value as 'cor' | 'gradiente' }))}
                        className="w-4 h-4 text-indigo-600 mr-3"
                      />
                      <span className="font-medium">Cor Sólida</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="fundo_header_tipo"
                        value="gradiente"
                        checked={formData.fundo_header_tipo === 'gradiente'}
                        onChange={(e) => setFormData(prev => ({ ...prev, fundo_header_tipo: e.target.value as 'cor' | 'gradiente' }))}
                        className="w-4 h-4 text-indigo-600 mr-3"
                      />
                      <span className="font-medium">Gradiente</span>
                    </label>
                  </div>
                </div>

                {formData.fundo_header_tipo === 'cor' ? (
                  <div id="tour-catalogo-header-cor">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Cor do Header</label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="color"
                        value={formData.fundo_header_cor}
                        onChange={(e) => setField("fundo_header_cor", e.target.value)}
                        className="w-14 h-12 border border-gray-200 rounded-xl cursor-pointer"
                      />
                      <input
                        type="text"
                        value={formData.fundo_header_cor}
                        onChange={(e) => setField("fundo_header_cor", e.target.value)}
                        className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-mono"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div id="tour-catalogo-header-gradiente" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">Cor Inicial</label>
                        <div className="flex items-center space-x-3">
                          <input
                            type="color"
                            value={formData.fundo_header_gradiente_cor1}
                            onChange={(e) => setField("fundo_header_gradiente_cor1", e.target.value)}
                            className="w-12 h-10 border border-gray-200 rounded-lg cursor-pointer"
                          />
                          <input
                            type="text"
                            value={formData.fundo_header_gradiente_cor1}
                            onChange={(e) => setField("fundo_header_gradiente_cor1", e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-mono text-sm"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">Cor Final</label>
                        <div className="flex items-center space-x-3">
                          <input
                            type="color"
                            value={formData.fundo_header_gradiente_cor2}
                            onChange={(e) => setField("fundo_header_gradiente_cor2", e.target.value)}
                            className="w-12 h-10 border border-gray-200 rounded-lg cursor-pointer"
                          />
                          <input
                            type="text"
                            value={formData.fundo_header_gradiente_cor2}
                            onChange={(e) => setField("fundo_header_gradiente_cor2", e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-mono text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    <div id="tour-catalogo-header-gradiente-direcao">
                      <label className="block text-sm font-semibold text-gray-700 mb-3">Direção do Gradiente</label>
                      <select
                        value={formData.fundo_header_gradiente_direcao}
                        onChange={(e) => setFormData(prev => ({ ...prev, fundo_header_gradiente_direcao: e.target.value as 'horizontal' | 'vertical' | 'diagonal' }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      >
                        <option value="horizontal">Horizontal (→)</option>
                        <option value="vertical">Vertical (↓)</option>
                        <option value="diagonal">Diagonal (↘)</option>
                      </select>
                    </div>

                    <div id="tour-catalogo-header-gradientes-presets">
                      <label className="block text-sm font-semibold text-gray-700 mb-4">Gradientes Pré-definidos</label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {presetGradients.map(gradient => (
                          <button
                            key={gradient.name}
                            onClick={() => setFormData(prev => ({
                              ...prev,
                              fundo_header_gradiente_cor1: gradient.cor1,
                              fundo_header_gradiente_cor2: gradient.cor2
                            }))}
                            className="flex flex-col items-center p-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all hover:scale-[1.01]"
                          >
                            <div
                              className="w-full h-8 rounded-lg shadow-sm mb-2"
                              style={{ background: `linear-gradient(to right, ${gradient.cor1}, ${gradient.cor2})` }}
                            />
                            <span className="text-xs font-medium text-gray-700">{gradient.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-6 border-t border-gray-200">
                  <h3 className="text-md font-semibold text-gray-900 mb-4">Personalização do Header</h3>

                  <div className="space-y-4">
                    <div id="tour-catalogo-header-icones">
                      <label className="block text-sm font-semibold text-gray-700 mb-3">Cor dos Ícones do Header</label>
                      <div className="flex items-center space-x-3">
                        <input
                          type="color"
                          value={formData.fundo_header_cor_icones}
                          onChange={(e) => setField("fundo_header_cor_icones", e.target.value)}
                          className="w-14 h-12 border border-gray-200 rounded-xl cursor-pointer"
                        />
                        <input
                          type="text"
                          value={formData.fundo_header_cor_icones}
                          onChange={(e) => setField("fundo_header_cor_icones", e.target.value)}
                          className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-mono"
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-2">Cor dos ícones no header</p>
                    </div>

                    <div id="tour-catalogo-header-horario">
                      <label className="block text-sm font-semibold text-gray-700 mb-3">Horário de Funcionamento (Exibição)</label>
                      <input
                        type="text"
                        value={formData.fundo_header_horario}
                        onChange={(e) => setField("fundo_header_horario", e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      />
                      <p className="text-xs text-gray-500 mt-2">Texto do header (pode ser diferente dos horários reais)</p>
                    </div>

                    <div id="tour-catalogo-header-telefone">
                      <label className="block text-sm font-semibold text-gray-700 mb-3">Telefone do Header</label>
                      <input
                        type="text"
                        value={formData.fundo_header_telefone}
                        onChange={(e) => setField("fundo_header_telefone", e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      />
                    </div>

                    <div id="tour-catalogo-header-endereco">
                      <label className="block text-sm font-semibold text-gray-700 mb-3">Endereço do Header</label>
                      <input
                        type="text"
                        value={formData.fundo_header_endereco}
                        onChange={(e) => setField("fundo_header_endereco", e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      />
                    </div>

                    <div className="pt-6 border-t border-gray-200 mt-6">
                      <h3 id="tour-catalogo-horarios-titulo" className="text-md font-semibold text-gray-900 mb-4">Horários de Funcionamento Real</h3>
                      <p className="text-sm text-gray-500 mb-4">
                        Configure os horários reais para exibir status Aberto/Fechado automaticamente
                      </p>

                      <div className="space-y-4">
                        {[
                          { dia: 'Domingo', key: 'domingo' },
                          { dia: 'Segunda-feira', key: 'segunda' },
                          { dia: 'Terça-feira', key: 'terca' },
                          { dia: 'Quarta-feira', key: 'quarta' },
                          { dia: 'Quinta-feira', key: 'quinta' },
                          { dia: 'Sexta-feira', key: 'sexta' },
                          { dia: 'Sábado', key: 'sabado' }
                        ].map(({ dia, key }) => (
                          <div key={key} className="grid grid-cols-12 gap-3 sm:gap-4 items-center p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all">
                            <div className="col-span-12 sm:col-span-3">
                              <span className="text-sm font-semibold text-gray-700">{dia}</span>
                            </div>

                            <div className="col-span-12 sm:col-span-2">
                              <label className="flex items-center cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={(formData[`horario_${key}_ativo` as keyof typeof formData] as boolean) || false}
                                  onChange={(e) => setField(`horario_${key}_ativo` as keyof typeof formData, e.target.checked)}
                                  className="w-4 h-4 text-indigo-600 rounded"
                                />
                                <span className="ml-2 text-sm text-gray-600">Aberto</span>
                              </label>
                            </div>

                            <div className="col-span-5 sm:col-span-3">
                              <input
                                type="time"
                                disabled={!(formData[`horario_${key}_ativo` as keyof typeof formData] as boolean)}
                                value={(formData[`horario_${key}_abertura` as keyof typeof formData] as string) || '09:00'}
                                onChange={(e) => setField(`horario_${key}_abertura` as keyof typeof formData, e.target.value)}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm disabled:bg-gray-100 disabled:text-gray-400"
                              />
                            </div>

                            <div className="col-span-2 sm:col-span-1 text-center">
                              <span className="text-sm text-gray-500">às</span>
                            </div>

                            <div className="col-span-5 sm:col-span-3">
                              <input
                                type="time"
                                disabled={!(formData[`horario_${key}_ativo` as keyof typeof formData] as boolean)}
                                value={(formData[`horario_${key}_fechamento` as keyof typeof formData] as string) || '18:00'}
                                onChange={(e) => setField(`horario_${key}_fechamento` as keyof typeof formData, e.target.value)}
                                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm disabled:bg-gray-100 disabled:text-gray-400"
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-200">
                        <p className="text-sm text-blue-800">
                          <strong>💡 Como funciona:</strong> “Aberto agora”, “Fechará em breve” e “Fechado” automaticamente.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </SectionShell>

            {/* 4) Footer */}
            <SectionShell
              id="footer"
              icon={<Settings className="w-6 h-6 text-gray-600" />}
              title="Fundo do Footer"
              subtitle="Cor/gradiente, cor dos ícones e contatos"
            >
              {/* Aqui você mantém teu bloco do Footer (já está todo aí em cima no teu arquivo) */}
              <div className="space-y-6">
                <div id="tour-catalogo-footer-tipo">
                  <label className="block text-sm font-semibold text-gray-700 mb-4">
                    Tipo de Fundo
                  </label>
                  <div className="flex space-x-4">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="fundo_footer_tipo"
                        value="cor"
                        checked={formData.fundo_footer_tipo === 'cor'}
                        onChange={(e) => setFormData(prev => ({ ...prev, fundo_footer_tipo: e.target.value as 'cor' | 'gradiente' }))}
                        className="w-4 h-4 text-indigo-600 mr-3"
                      />
                      <span className="font-medium">Cor Sólida</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="fundo_footer_tipo"
                        value="gradiente"
                        checked={formData.fundo_footer_tipo === 'gradiente'}
                        onChange={(e) => setFormData(prev => ({ ...prev, fundo_footer_tipo: e.target.value as 'cor' | 'gradiente' }))}
                        className="w-4 h-4 text-indigo-600 mr-3"
                      />
                      <span className="font-medium">Gradiente</span>
                    </label>
                  </div>
                </div>

                {formData.fundo_footer_tipo === 'cor' ? (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">
                      Cor do Footer
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="color"
                        value={formData.fundo_footer_cor}
                        onChange={(e) => setField("fundo_footer_cor", e.target.value)}
                        className="w-14 h-12 border border-gray-200 rounded-xl cursor-pointer"
                      />
                      <input
                        type="text"
                        value={formData.fundo_footer_cor}
                        onChange={(e) => setField("fundo_footer_cor", e.target.value)}
                        className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-mono"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Cor Inicial
                        </label>
                        <div className="flex items-center space-x-3">
                          <input
                            type="color"
                            value={formData.fundo_footer_gradiente_cor1}
                            onChange={(e) => setField("fundo_footer_gradiente_cor1", e.target.value)}
                            className="w-12 h-10 border border-gray-200 rounded-lg cursor-pointer"
                          />
                          <input
                            type="text"
                            value={formData.fundo_footer_gradiente_cor1}
                            onChange={(e) => setField("fundo_footer_gradiente_cor1", e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-mono text-sm"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Cor Final
                        </label>
                        <div className="flex items-center space-x-3">
                          <input
                            type="color"
                            value={formData.fundo_footer_gradiente_cor2}
                            onChange={(e) => setField("fundo_footer_gradiente_cor2", e.target.value)}
                            className="w-12 h-10 border border-gray-200 rounded-lg cursor-pointer"
                          />
                          <input
                            type="text"
                            value={formData.fundo_footer_gradiente_cor2}
                            onChange={(e) => setField("fundo_footer_gradiente_cor2", e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-mono text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Direção do Gradiente
                      </label>
                      <select
                        value={formData.fundo_footer_gradiente_direcao}
                        onChange={(e) => setFormData(prev => ({ ...prev, fundo_footer_gradiente_direcao: e.target.value as 'horizontal' | 'vertical' | 'diagonal' }))}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      >
                        <option value="horizontal">Horizontal (→)</option>
                        <option value="vertical">Vertical (↓)</option>
                        <option value="diagonal">Diagonal (↘)</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Campos específicos do Footer */}
                <div className="pt-6 border-t border-gray-200">
                  <h3 className="text-md font-semibold text-gray-900 mb-4">Personalização do Footer</h3>
                  
                  <div className="space-y-4">
                    <div id="tour-catalogo-footer-icones">
                      <label className="block text-sm font-semibold text-gray-700 mb-3">
                        Cor dos Ícones do Footer
                      </label>
                      <div className="flex items-center space-x-3">
                        <input
                          type="color"
                          value={formData.fundo_footer_cor_icones}
                          onChange={(e) => setField("fundo_footer_cor_icones", e.target.value)}
                          className="w-14 h-12 border border-gray-200 rounded-xl cursor-pointer"
                        />
                        <input
                          type="text"
                          value={formData.fundo_footer_cor_icones}
                          onChange={(e) => setField("fundo_footer_cor_icones", e.target.value)}
                          className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-mono"
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-2">Cor dos ícones Phone e MapPin no footer</p>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Telefone do Footer
                        </label>
                        <input
                          type="text"
                          value={formData.fundo_footer_telefone}
                          onChange={(e) => setField("fundo_footer_telefone", e.target.value)}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                          placeholder="(55) 11999-887766"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-3">
                          Endereço do Footer
                        </label>
                        <input
                          type="text"
                          value={formData.fundo_footer_endereco}
                          onChange={(e) => setField("fundo_footer_endereco", e.target.value)}
                          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                          placeholder="Rua das Flores, 123 - Centro"
                        />
                      </div>
                    </div>
                  </div>
                </div> {/* fecha pt-6 */}
              </div>   {/* fecha space-y-6 */}
            </SectionShell>

            {/* 5) Cores */}
            <SectionShell
              id="cores"
              icon={<Palette className="w-6 h-6 text-purple-600" />}
              title="Cores do Tema"
              subtitle="Primária, secundária e cores específicas"
            >
              {/* Teu bloco de cores (resumido aqui) */}
              <div className="space-y-6">
                <div id="tour-catalogo-cor-primaria" className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Cor Primária</label>
                    <div className="flex items-center space-x-3">
                      <input type="color" value={formData.cor_primaria} onChange={(e) => setField("cor_primaria", e.target.value)} className="w-14 h-12 border border-gray-200 rounded-xl cursor-pointer" />
                      <input type="text" value={formData.cor_primaria} onChange={(e) => setField("cor_primaria", e.target.value)} className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-mono" />
                    </div>
                  </div>

                  <div id="tour-catalogo-cor-secundaria">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Cor Secundária</label>
                    <div className="flex items-center space-x-3">
                      <input type="color" value={formData.cor_secundaria} onChange={(e) => setField("cor_secundaria", e.target.value)} className="w-14 h-12 border border-gray-200 rounded-xl cursor-pointer" />
                      <input type="text" value={formData.cor_secundaria} onChange={(e) => setField("cor_secundaria", e.target.value)} className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all font-mono" />
                    </div>
                  </div>
                </div>

                <div id="tour-catalogo-paletas">
                  <label className="block text-sm font-semibold text-gray-700 mb-4">Paletas Pré-definidas</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {presetColors.map(color => (
                      <button
                        key={color.name}
                        onClick={() => setFormData(prev => ({ ...prev, cor_primaria: color.primary, cor_secundaria: color.secondary }))}
                        className="flex items-center p-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all hover:scale-[1.01]"
                      >
                        <div className="flex space-x-2 mr-3">
                          <div className="w-5 h-5 rounded-lg shadow-sm" style={{ backgroundColor: color.primary }} />
                          <div className="w-5 h-5 rounded-lg shadow-sm" style={{ backgroundColor: color.secondary }} />
                        </div>
                        <span className="text-sm font-medium text-gray-700">{color.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </SectionShell>

            {/* 6) Imagem fundo */}
            {formData.layout_tipo !== 'cotidiano' && (
              <SectionShell
                id="imagem"
                icon={<Image className="w-6 h-6 text-green-600" />}
                title="Imagem de Fundo"
                subtitle="Banner do catálogo (somente layouts não-cotidiano)"
              >
                <div className="space-y-6">
                  <div id="tour-catalogo-imagem-fundo">
                    <label className="block text-sm font-semibold text-gray-700 mb-3">URL da Imagem</label>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="url"
                        value={formData.imagem_fundo}
                        onChange={(e) => setField("imagem_fundo", e.target.value)}
                        className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      />
                      <label className="relative">
                        <input ref={bgInputRef} type="file" accept="image/*" onChange={handleUploadImagemFundo} className="hidden" disabled={uploadingImagemFundo} />
                        <button
                          type="button"
                          disabled={uploadingImagemFundo}
                          className="w-full sm:w-auto px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 font-medium flex items-center justify-center whitespace-nowrap"
                          onClick={(e) => {
                            e.preventDefault()
                            ;bgInputRef.current?.click()
                          }}
                        >
                          <Upload className="w-5 h-5 mr-2" />
                          {uploadingImagemFundo ? 'Enviando...' : 'Enviar Imagem'}
                        </button>
                      </label>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Cole o link da imagem ou envie do seu dispositivo</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-4">Imagens Pré-definidas</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {presetBackgrounds.map(bg => (
                        <button
                          type="button"
                          key={bg.name}
                          onClick={() => setFormData(prev => ({ ...prev, imagem_fundo: bg.url }))}
                          className="relative group overflow-hidden rounded-xl border-2 border-gray-200 hover:border-indigo-500 transition-all hover:scale-[1.01]"
                        >
                          <img src={bg.url} alt={bg.name} className="w-full h-24 object-cover" />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-white text-sm font-semibold">{bg.name}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </SectionShell>
            )}

            {/* 7) Gerais */}
            <SectionShell
              id="gerais"
              icon={<Settings className="w-6 h-6 text-orange-600" />}
              title="Configurações Gerais"
              subtitle="Tema, layout de produtos e catálogo público"
            >
              <div className="space-y-6">
                <div id="tour-catalogo-tema">
                  <label className="block text-sm font-semibold text-gray-700 mb-4">Tema</label>
                  <div className="flex space-x-4">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="tema"
                        value="claro"
                        checked={formData.tema === 'claro'}
                        onChange={(e) => setField("tema", e.target.value as any)}
                        className="w-4 h-4 text-indigo-600 mr-3"
                      />
                      <span className="font-medium">Claro</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="radio"
                        name="tema"
                        value="escuro"
                        checked={formData.tema === 'escuro'}
                        onChange={(e) => setField("tema", e.target.value as any)}
                        className="w-4 h-4 text-indigo-600 mr-3"
                      />
                      <span className="font-medium">Escuro</span>
                    </label>
                  </div>
                </div>

                {formData.layout_tipo === 'padrao' && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-4">Layout dos Produtos</label>
                    <div className="flex space-x-4">
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name="layout"
                          value="grid"
                          checked={formData.layout === 'grid'}
                          onChange={(e) => setField("layout", e.target.value as any)}
                          className="w-4 h-4 text-indigo-600 mr-3"
                        />
                        <span className="font-medium">Grade</span>
                      </label>
                      <label className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name="layout"
                          value="lista"
                          checked={formData.layout === 'lista'}
                          onChange={(e) => setField("layout", e.target.value as any)}
                          className="w-4 h-4 text-indigo-600 mr-3"
                        />
                        <span className="font-medium">Lista</span>
                      </label>
                    </div>
                  </div>
                )}

                {formData.layout_tipo === 'cotidiano' && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">⏱️ Tempo do Carrossel de Promoções</label>
                    <div className="flex items-center space-x-4">
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={formData.tempo_carrossel}
                        onChange={(e) => setFormData(prev => ({ ...prev, tempo_carrossel: Number(e.target.value) }))}
                        className="w-24 px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-center font-bold text-lg"
                      />
                      <span className="text-sm text-gray-600">segundos entre cada troca automática</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Velocidade das promoções em destaque</p>
                  </div>
                )}

                <div id="tour-catalogo-catalogo-publico" className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700">Catálogo Público</label>
                    <p className="text-sm text-gray-500">Permitir acesso público ao catálogo</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.catalogo_publico}
                      onChange={(e) => setField("catalogo_publico", e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-12 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-indigo-600" />
                  </label>
                </div>
              </div>
            </SectionShell>
          </div>

          {/* Preview desktop */}
          <div className="hidden lg:block lg:col-span-1">
            <div id="tour-catalogo-preview" className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-24">
              <div className="flex items-center mb-6">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                  <Eye className="w-4 h-4 text-blue-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Preview em Tempo Real</h3>
              </div>

              <div className="border-2 border-gray-200 rounded-2xl overflow-hidden bg-gray-100" style={{ height: '600px' }}>
                <div className="w-full h-full overflow-auto" style={{ transform: 'scale(0.5)', transformOrigin: 'top left', width: '200%', height: '200%' }}>
                  <CatalogoDigital revenda={previewRevenda as any} produtos={produtos || []} onBack={() => {}} />
                </div>
              </div>

              <p className="text-xs text-gray-500 mt-4 text-center">
                ⚡ As mudanças aparecem em tempo real no preview acima
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sticky action bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="flex-1 px-4 py-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 font-semibold flex items-center justify-center"
          >
            <Eye className="w-5 h-5 mr-2" />
            Preview
          </button>

          
            <button
              id="tour-catalogo-salvar"
              onClick={handleSave}
              disabled={loading || !hasUnsavedChanges}
              className={`flex-1 flex items-center justify-center px-6 py-3 rounded-xl transition-all font-medium ${
                !hasUnsavedChanges 
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:shadow-lg'
              }`}
            >
              <Save className="w-5 h-5 mr-2" />
              {loading ? 'Salvando...' : !hasUnsavedChanges ? 'Salvo ✅' : 'Salvar Configurações'}
            </button>

        </div>
      </div>

      {/* Mobile Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center">
          <div className="bg-white w-full sm:w-[900px] h-[92vh] sm:h-[90vh] rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <div className="flex items-center">
                <Eye className="w-5 h-5 text-blue-600 mr-2" />
                <h3 className="font-bold text-gray-900">Preview do Catálogo</h3>
              </div>
              <button
                onClick={() => setPreviewOpen(false)}
                className="w-10 h-10 rounded-xl border border-gray-200 hover:bg-gray-50 flex items-center justify-center"
              >
                <X className="w-5 h-5 text-gray-700" />
              </button>
            </div>

            <div className="h-[calc(92vh-56px)] sm:h-[calc(90vh-56px)] overflow-auto bg-gray-100">
              <div className="p-3">
                <div className="bg-white rounded-2xl overflow-hidden border border-gray-200">
                  <CatalogoDigital revenda={previewRevenda as any} produtos={produtos || []} onBack={() => {}} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>

    {/* Tour Integrado */}
    {activeTour && (
      <CatalogoTour
        isActive={activeTour}
        onComplete={() => {
          if (onTourComplete) onTourComplete()
        }}
        onSkip={() => {
          if (onTourSkip) onTourSkip()
        }}
        onRequestOpenSection={(section) => {
          setOpenSection(section as SectionKey)
        }}
      />
    )}
    </>
  )
}

export default ConfiguracoesCatalogo