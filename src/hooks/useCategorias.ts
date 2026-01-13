
import { useState, useEffect, useCallback } from 'react'
import { lumi } from '../lib/lumi'
import toast from 'react-hot-toast'

interface Categoria {
  _id: string
  nome: string
  emoji?: string
  revenda_id: string
  layout_tipo: string
  ordem?: number
  createdAt: string
  updatedAt: string
}

interface UseCategoriasOptions {
  revendaId?: string
  layoutTipo?: string
}

export const useCategorias = (options: UseCategoriasOptions = {}) => {
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [loading, setLoading] = useState(false)

  const fetchCategorias = useCallback(async () => {
    setLoading(true)
    try {
      let query: any = {
        sort: { ordem: 1, nome: 1 }
      }

      if (options.revendaId) {
        query.filter = { revenda_id: options.revendaId }
        
        // Filtrar por tipo de layout se especificado
        if (options.layoutTipo) {
          query.filter.layout_tipo = options.layoutTipo
        }
      }

      const { list } = await lumi.entities.categorias.list(query)
      setCategorias(list || [])
    } catch (error) {
      console.error('❌ Erro ao buscar categorias:', error)
      setCategorias([])
    } finally {
      setLoading(false)
    }
  }, [options.revendaId, options.layoutTipo])

  const createCategoria = async (data: Omit<Categoria, '_id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const now = new Date().toISOString()
      const novaCategoria = await lumi.entities.categorias.create({
        ...data,
        createdAt: now,
        updatedAt: now
      })
      
      setCategorias(prev => [...prev, novaCategoria].sort((a, b) => (a.ordem || 0) - (b.ordem || 0)))
      toast.success('Categoria criada com sucesso!')
      return novaCategoria
    } catch (error) {
      console.error('❌ Erro ao criar categoria:', error)
      toast.error('Erro ao criar categoria')
      throw error
    }
  }

  const updateCategoria = async (id: string, updates: Partial<Categoria>) => {
    try {
      const updatedCategoria = await lumi.entities.categorias.update(id, {
        ...updates,
        updatedAt: new Date().toISOString()
      })
      
      setCategorias(prev => prev.map(c => c._id === id ? updatedCategoria : c))
      toast.success('Categoria atualizada com sucesso!')
      return updatedCategoria
    } catch (error) {
      console.error('❌ Erro ao atualizar categoria:', error)
      toast.error('Erro ao atualizar categoria')
      throw error
    }
  }

  const deleteCategoria = async (id: string) => {
    try {
      await lumi.entities.categorias.delete(id)
      setCategorias(prev => prev.filter(c => c._id !== id))
      toast.success('Categoria removida com sucesso!')
    } catch (error) {
      console.error('❌ Erro ao remover categoria:', error)
      toast.error('Erro ao remover categoria')
      throw error
    }
  }

  useEffect(() => {
    fetchCategorias()
  }, [fetchCategorias])

  return {
    categorias,
    loading,
    fetchCategorias,
    createCategoria,
    updateCategoria,
    deleteCategoria
  }
}
