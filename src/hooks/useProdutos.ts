
import { useState, useEffect, useCallback } from 'react'
import { lumi } from '../lib/lumi'
import toast from 'react-hot-toast'

interface Produto {
  _id: string
  nome: string
  descricao?: string
  preco: number
  categoria: string
  imagens?: string[]
  estoque?: number
  disponivel?: boolean
  revenda_id: string
  tags?: string[]
  destaque?: boolean
  createdAt: string
  updatedAt: string
}

interface UseProdutosOptions {
  revendaId?: string // Opcional - se não fornecido, busca todos os produtos
}

export const useProdutos = (options: UseProdutosOptions = {}) => {
  const [produtos, setProdutos] = useState<Produto[]>([])
  const [loading, setLoading] = useState(false)

  const fetchProdutos = useCallback(async () => {
    setLoading(true)
    try {
      let query: any = {
        sort: { createdAt: -1 }
      }

      // Se revendaId foi fornecido, filtrar por ele SEMPRE
      if (options.revendaId) {
        query.filter = { revenda_id: options.revendaId }
        console.log('🔍 Buscando produtos APENAS para revenda:', options.revendaId)
      } else {
        console.log('🔍 Buscando TODOS os produtos (Dashboard Metre)')
      }

      const { list } = await lumi.entities.produtos.list(query)
      
      console.log('📦 Total produtos encontrados no banco:', list?.length || 0)
      
      // Se temos revendaId, garantir que TODOS os produtos retornados são da revenda
      if (options.revendaId && list) {
        const produtosFiltrados = list.filter(p => p.revenda_id === options.revendaId)
        console.log('✅ Produtos da revenda específica:', produtosFiltrados.length)
        console.log('🎯 IDs dos produtos:', produtosFiltrados.map(p => `${p.nome} (${p._id.slice(-4)})`))
        setProdutos(produtosFiltrados)
      } else {
        setProdutos(list || [])
      }
    } catch (error) {
      console.error('❌ Erro ao buscar produtos:', error)
      toast.error('Erro ao carregar produtos')
      setProdutos([]) // Garantir array vazio em caso de erro
    } finally {
      setLoading(false)
    }
  }, [options.revendaId])

  const createProduto = async (data: Omit<Produto, '_id' | 'createdAt' | 'updatedAt'>) => {
    try {
      console.log('➕ Criando produto para revenda:', data.revenda_id)
      
      const now = new Date().toISOString()
      const newProduto = await lumi.entities.produtos.create({
        ...data,
        createdAt: now,
        updatedAt: now
      })
      
      console.log('✅ Produto criado:', newProduto)
      
      // Só adicionar à lista local se não estamos filtrando por revenda 
      // ou se o produto pertence à revenda atual
      if (!options.revendaId || newProduto.revenda_id === options.revendaId) {
        setProdutos(prev => [newProduto, ...prev])
      }
      
      toast.success('Produto criado com sucesso!')
      return newProduto
    } catch (error) {
      console.error('❌ Erro ao criar produto:', error)
      toast.error('Erro ao criar produto')
      throw error
    }
  }

  const updateProduto = async (id: string, updates: Partial<Produto>) => {
    try {
      const updatedProduto = await lumi.entities.produtos.update(id, {
        ...updates,
        updatedAt: new Date().toISOString()
      })
      
      // Só atualizar na lista local se o produto está na lista atual
      setProdutos(prev => prev.map(p => p._id === id ? updatedProduto : p))
      toast.success('Produto atualizado com sucesso!')
      return updatedProduto
    } catch (error) {
      console.error('❌ Erro ao atualizar produto:', error)
      toast.error('Erro ao atualizar produto')
      throw error
    }
  }

  const deleteProduto = async (id: string) => {
    try {
      await lumi.entities.produtos.delete(id)
      setProdutos(prev => prev.filter(p => p._id !== id))
      toast.success('Produto removido com sucesso!')
    } catch (error) {
      console.error('❌ Erro ao remover produto:', error)
      toast.error('Erro ao remover produto')
      throw error
    }
  }

  const getProdutoById = async (id: string): Promise<Produto | null> => {
    try {
      const produto = await lumi.entities.produtos.get(id)
      return produto
    } catch (error) {
      console.error('❌ Erro ao buscar produto:', error)
      return null
    }
  }

  useEffect(() => {
    fetchProdutos()
  }, [fetchProdutos])

  return {
    produtos,
    loading,
    fetchProdutos,
    createProduto,
    updateProduto,
    deleteProduto,
    getProdutoById
  }
}
