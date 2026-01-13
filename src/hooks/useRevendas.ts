
import { useState, useEffect, useCallback } from 'react'
import { lumi } from '../lib/lumi'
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
    catalogo?: {
      nome_exibicao?: string
      descricao?: string
      imagem_fundo?: string
      tema?: 'claro' | 'escuro'
      layout?: 'grid' | 'lista'
    }
  }
  createdAt: string
  updatedAt: string
}

export const useRevendas = () => {
  const [revendas, setRevendas] = useState<Revenda[]>([])
  const [loading, setLoading] = useState(false)

  const fetchRevendas = useCallback(async () => {
    setLoading(true)
    try {
      const { list } = await lumi.entities.revendas.list({
        sort: { createdAt: -1 }
      })
      setRevendas(list || [])
    } catch (error) {
      console.error('Erro ao buscar revendas:', error)
      toast.error('Erro ao carregar revendas')
    } finally {
      setLoading(false)
    }
  }, [])

  const createRevenda = async (data: Omit<Revenda, '_id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const now = new Date().toISOString()
      const newRevenda = await lumi.entities.revendas.create({
        ...data,
        createdAt: now,
        updatedAt: now
      })
      
      setRevendas(prev => [newRevenda, ...prev])
      toast.success('Revenda criada com sucesso!')
      return newRevenda
    } catch (error) {
      console.error('Erro ao criar revenda:', error)
      toast.error('Erro ao criar revenda')
      throw error
    }
  }

  const updateRevenda = async (id: string, updates: Partial<Revenda>) => {
    try {
      const updatedRevenda = await lumi.entities.revendas.update(id, {
        ...updates,
        updatedAt: new Date().toISOString()
      })
      
      // Atualizar estado local imediatamente
      setRevendas(prev => prev.map(r => r._id === id ? { ...r, ...updatedRevenda } : r))
      
      // Buscar dados atualizados do servidor para garantir sincronização
      setTimeout(() => {
        fetchRevendas()
      }, 100)
      
      toast.success('Revenda atualizada com sucesso!')
      return updatedRevenda
    } catch (error) {
      console.error('Erro ao atualizar revenda:', error)
      toast.error('Erro ao atualizar revenda')
      throw error
    }
  }

  const deleteRevenda = async (id: string) => {
    try {
      await lumi.entities.revendas.delete(id)
      setRevendas(prev => prev.filter(r => r._id !== id))
      toast.success('Revenda removida com sucesso!')
    } catch (error) {
      console.error('Erro ao remover revenda:', error)
      toast.error('Erro ao remover revenda')
      throw error
    }
  }

  const getRevendaById = async (id: string): Promise<Revenda | null> => {
    try {
      const revenda = await lumi.entities.revendas.get(id)
      return revenda
    } catch (error) {
      console.error('Erro ao buscar revenda:', error)
      return null
    }
  }

  useEffect(() => {
    fetchRevendas()
  }, [fetchRevendas])

  return {
    revendas,
    loading,
    fetchRevendas,
    createRevenda,
    updateRevenda,
    deleteRevenda,
    getRevendaById
  }
}
