import { useState, useEffect, useCallback } from 'react'
import { lumi } from '../lib/lumi'
import toast from 'react-hot-toast'

interface Colecao {
  _id: string
  nome: string
  icone: string
  revenda_id: string
  ordem: number
  ativo: boolean
  creator: string
  createdAt: string
  updatedAt: string
}

interface UseColecoes {
  revendaId?: string
}

export const useColecoes = (options: UseColecoes = {}) => {
  const [colecoes, setColecoes] = useState<Colecao[]>([])
  const [loading, setLoading] = useState(false)

  const fetchColecoes = useCallback(async () => {
    setLoading(true)
    try {
      let query: any = {
        sort: { ordem: 1 }
      }

      if (options.revendaId) {
        query.filter = { revenda_id: options.revendaId, ativo: true }
      }

      const { list } = await lumi.entities.colecoes.list(query)
      setColecoes(list || [])
    } catch (error) {
      console.error('❌ Erro ao buscar coleções:', error)
      toast.error('Erro ao carregar coleções')
      setColecoes([])
    } finally {
      setLoading(false)
    }
  }, [options.revendaId])

  const createColecao = async (data: Omit<Colecao, '_id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const now = new Date().toISOString()
      const newColecao = await lumi.entities.colecoes.create({
        ...data,
        createdAt: now,
        updatedAt: now
      })
      
      setColecoes(prev => [...prev, newColecao].sort((a, b) => a.ordem - b.ordem))
      toast.success('Coleção criada com sucesso!')
      return newColecao
    } catch (error) {
      console.error('❌ Erro ao criar coleção:', error)
      toast.error('Erro ao criar coleção')
      throw error
    }
  }

  const updateColecao = async (id: string, updates: Partial<Colecao>) => {
    try {
      const updatedColecao = await lumi.entities.colecoes.update(id, {
        ...updates,
        updatedAt: new Date().toISOString()
      })
      
      setColecoes(prev => prev.map(c => c._id === id ? updatedColecao : c).sort((a, b) => a.ordem - b.ordem))
      toast.success('Coleção atualizada com sucesso!')
      return updatedColecao
    } catch (error) {
      console.error('❌ Erro ao atualizar coleção:', error)
      toast.error('Erro ao atualizar coleção')
      throw error
    }
  }

  const deleteColecao = async (id: string) => {
    try {
      await lumi.entities.colecoes.delete(id)
      setColecoes(prev => prev.filter(c => c._id !== id))
      toast.success('Coleção removida com sucesso!')
    } catch (error) {
      console.error('❌ Erro ao remover coleção:', error)
      toast.error('Erro ao remover coleção')
      throw error
    }
  }

  useEffect(() => {
    fetchColecoes()
  }, [fetchColecoes])

  return {
    colecoes,
    loading,
    fetchColecoes,
    createColecao,
    updateColecao,
    deleteColecao
  }
}
