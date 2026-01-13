import React, { useRef, useState, useEffect } from 'react'
import {Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, AlignJustify, List, ListOrdered, Type, Palette, ChevronDown, RotateCw, Maximize2, Circle} from 'lucide-react'

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange, placeholder }) => {
  const editorRef = useRef<HTMLDivElement>(null)
  const [showFontMenu, setShowFontMenu] = useState(false)
  const [showSizeMenu, setShowSizeMenu] = useState(false)
  const [showColorMenu, setShowColorMenu] = useState(false)
  const [showTransformMenu, setShowTransformMenu] = useState(false)
  const [showEffectsMenu, setShowEffectsMenu] = useState(false)
  const [showSpacingMenu, setShowSpacingMenu] = useState(false)
  const [backgroundActive, setBackgroundActive] = useState(false)
  const [bulletListActive, setBulletListActive] = useState(false)
  const [orderedListActive, setOrderedListActive] = useState(false)
  const isInitialMount = useRef(true)

  // Definir conteúdo inicial apenas uma vez
  useEffect(() => {
    if (isInitialMount.current && editorRef.current && value) {
      editorRef.current.innerHTML = value
      isInitialMount.current = false
    }
  }, [])

  const fonts = ['Arial', 'Times New Roman', 'Courier New', 'Georgia', 'Verdana', 'Comic Sans MS', 'Impact', 'Trebuchet MS', 'Palatino', 'Garamond']
  const sizes = ['10px', '12px', '14px', '16px', '18px', '20px', '24px', '28px', '32px', '36px', '48px', '60px']
  const colors = ['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080', '#008000', '#000080', '#808080', '#FFFFFF']

  const execCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value)
    editorRef.current?.focus()
    updateContent()
  }

  const insertList = (listType: 'ul' | 'ol') => {
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return

    const range = selection.getRangeAt(0)
    
    // Criar a lista
    const list = document.createElement(listType)
    
    // Se tiver texto selecionado
    if (!selection.isCollapsed) {
      const selectedContent = range.extractContents()
      const textContent = selectedContent.textContent || ''
      
      // Dividir por linhas
      const lines = textContent.split('\n').filter(line => line.trim())
      
      if (lines.length === 0) {
        lines.push('')
      }
      
      // Criar um item para cada linha
      lines.forEach(line => {
        const li = document.createElement('li')
        li.textContent = line.trim() || '\u00A0' // Non-breaking space se vazio
        list.appendChild(li)
      })
    } else {
      // Se não tiver seleção, criar lista com um item vazio
      const li = document.createElement('li')
      li.innerHTML = '\u00A0'
      list.appendChild(li)
    }
    
    // Inserir a lista
    range.insertNode(list)
    
    // Colocar cursor no primeiro item
    const firstLi = list.querySelector('li')
    if (firstLi) {
      const newRange = document.createRange()
      const sel = window.getSelection()
      newRange.setStart(firstLi, 0)
      newRange.collapse(true)
      sel?.removeAllRanges()
      sel?.addRange(newRange)
    }
    
    // Atualizar estado visual
    if (listType === 'ul') {
      setBulletListActive(true)
      setOrderedListActive(false)
    } else {
      setOrderedListActive(true)
      setBulletListActive(false)
    }
    
    editorRef.current?.focus()
    updateContent()
  }

  const updateContent = () => {
    if (editorRef.current) {
      const content = editorRef.current.innerHTML
      onChange(content)
    }
  }

  const applyStyle = (property: string, value: string) => {
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0)
      const span = document.createElement('span')
      span.style.cssText = `${property}: ${value}`
      
      try {
        range.surroundContents(span)
        updateContent()
      } catch (e) {
        console.error('Error applying style:', e)
      }
    }
    editorRef.current?.focus()
  }

  const setFont = (font: string) => {
    execCommand('fontName', font)
    setShowFontMenu(false)
  }

  const setSize = (size: string) => {
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
      const range = selection.getRangeAt(0)
      const selectedContent = range.extractContents()
      
      // Remove tamanhos anteriores
      const walker = document.createTreeWalker(
        selectedContent,
        NodeFilter.SHOW_ELEMENT,
        null
      )
      
      let node
      while (node = walker.nextNode()) {
        if (node instanceof HTMLElement && node.style.fontSize) {
          node.style.fontSize = ''
        }
      }
      
      const span = document.createElement('span')
      span.style.fontSize = size
      span.appendChild(selectedContent)
      range.insertNode(span)
      
      updateContent()
    }
    editorRef.current?.focus()
    setShowSizeMenu(false)
  }

  const setColor = (color: string) => {
    execCommand('foreColor', color)
    setShowColorMenu(false)
  }

  const setTextTransform = (transform: string) => {
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
      const range = selection.getRangeAt(0)
      const selectedContent = range.extractContents()
      
      // Remove text-transform anterior
      const walker = document.createTreeWalker(
        selectedContent,
        NodeFilter.SHOW_ELEMENT,
        null
      )
      
      let node
      while (node = walker.nextNode()) {
        if (node instanceof HTMLElement && node.style.textTransform) {
          node.style.textTransform = ''
        }
      }
      
      const span = document.createElement('span')
      span.style.textTransform = transform
      span.appendChild(selectedContent)
      range.insertNode(span)
      
      updateContent()
    }
    editorRef.current?.focus()
    setShowTransformMenu(false)
  }

  const setTextShadow = (shadow: string) => {
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
      const range = selection.getRangeAt(0)
      const selectedContent = range.extractContents()
      
      // Remove sombras anteriores
      const walker = document.createTreeWalker(
        selectedContent,
        NodeFilter.SHOW_ELEMENT,
        null
      )
      
      let node
      while (node = walker.nextNode()) {
        if (node instanceof HTMLElement && node.style.textShadow) {
          node.style.textShadow = ''
        }
      }
      
      if (shadow !== 'none') {
        const span = document.createElement('span')
        span.style.textShadow = shadow
        span.appendChild(selectedContent)
        range.insertNode(span)
      } else {
        range.insertNode(selectedContent)
      }
      
      updateContent()
    }
    editorRef.current?.focus()
    setShowEffectsMenu(false)
  }

  const setLineHeight = (height: string) => {
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
      const range = selection.getRangeAt(0)
      const selectedContent = range.extractContents()
      
      // Remove line-height anterior
      const walker = document.createTreeWalker(
        selectedContent,
        NodeFilter.SHOW_ELEMENT,
        null
      )
      
      let node
      while (node = walker.nextNode()) {
        if (node instanceof HTMLElement && node.style.lineHeight) {
          node.style.lineHeight = ''
        }
      }
      
      const span = document.createElement('span')
      span.style.lineHeight = height
      span.style.display = 'inline-block'
      span.appendChild(selectedContent)
      range.insertNode(span)
      
      updateContent()
    }
    editorRef.current?.focus()
    setShowSpacingMenu(false)
  }

  const setLetterSpacing = (spacing: string) => {
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
      const range = selection.getRangeAt(0)
      const selectedContent = range.extractContents()
      
      // Remove letter-spacing anterior
      const walker = document.createTreeWalker(
        selectedContent,
        NodeFilter.SHOW_ELEMENT,
        null
      )
      
      let node
      while (node = walker.nextNode()) {
        if (node instanceof HTMLElement && node.style.letterSpacing) {
          node.style.letterSpacing = ''
        }
      }
      
      const span = document.createElement('span')
      span.style.letterSpacing = spacing
      span.appendChild(selectedContent)
      range.insertNode(span)
      
      updateContent()
    }
    editorRef.current?.focus()
    setShowSpacingMenu(false)
  }

  const setOpacity = (opacity: string) => {
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0)
      const selectedContent = range.extractContents()
      
      // Remove opacidade existente
      const walker = document.createTreeWalker(
        selectedContent,
        NodeFilter.SHOW_ELEMENT,
        null
      )
      
      let node
      while (node = walker.nextNode()) {
        if (node instanceof HTMLElement) {
          node.style.opacity = opacity
        }
      }
      
      const span = document.createElement('span')
      span.style.opacity = opacity
      span.appendChild(selectedContent)
      range.insertNode(span)
      
      updateContent()
    }
    editorRef.current?.focus()
  }

  const setRotation = (rotation: string) => {
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
      const range = selection.getRangeAt(0)
      const selectedContent = range.extractContents()
      
      // Remove rotação anterior
      const walker = document.createTreeWalker(
        selectedContent,
        NodeFilter.SHOW_ELEMENT,
        null
      )
      
      let node
      while (node = walker.nextNode()) {
        if (node instanceof HTMLElement && node.style.transform) {
          node.style.transform = ''
        }
      }
      
      const span = document.createElement('span')
      span.style.transform = `rotate(${rotation}deg)`
      span.style.display = 'inline-block'
      span.appendChild(selectedContent)
      range.insertNode(span)
      
      updateContent()
    }
    editorRef.current?.focus()
  }

  const setBackground = (color: string) => {
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
      const range = selection.getRangeAt(0)
      const selectedContent = range.extractContents()
      
      // Verifica se já tem fundo para remover
      let hasBackground = false
      const walker = document.createTreeWalker(
        selectedContent.cloneNode(true) as Node,
        NodeFilter.SHOW_ELEMENT,
        null
      )
      
      let node
      while (node = walker.nextNode()) {
        if (node instanceof HTMLElement && node.style.backgroundColor) {
          hasBackground = true
          break
        }
      }
      
      // Remove fundos anteriores
      const cleanWalker = document.createTreeWalker(
        selectedContent,
        NodeFilter.SHOW_ELEMENT,
        null
      )
      
      while (node = cleanWalker.nextNode()) {
        if (node instanceof HTMLElement && node.style.backgroundColor) {
          node.style.backgroundColor = ''
        }
      }
      
      // Se já tinha fundo, apenas remove (toggle off)
      // Se não tinha, aplica o novo fundo
      if (!hasBackground) {
        const span = document.createElement('span')
        span.style.backgroundColor = color
        span.appendChild(selectedContent)
        range.insertNode(span)
        setBackgroundActive(true)
      } else {
        range.insertNode(selectedContent)
        setBackgroundActive(false)
      }
      
      updateContent()
    }
    editorRef.current?.focus()
  }

  const setBorder = (border: string) => {
    const selection = window.getSelection()
    if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
      const range = selection.getRangeAt(0)
      const selectedContent = range.extractContents()
      
      // Remove bordas e padding anteriores
      const walker = document.createTreeWalker(
        selectedContent,
        NodeFilter.SHOW_ELEMENT,
        null
      )
      
      let node
      while (node = walker.nextNode()) {
        if (node instanceof HTMLElement) {
          if (node.style.border) node.style.border = ''
          if (node.style.padding) node.style.padding = ''
        }
      }
      
      if (border !== 'none') {
        const span = document.createElement('span')
        span.style.border = border
        span.style.padding = '2px 4px'
        span.style.display = 'inline-block'
        span.appendChild(selectedContent)
        range.insertNode(span)
      } else {
        range.insertNode(selectedContent)
      }
      
      updateContent()
    }
    editorRef.current?.focus()
  }

  return (
    <div className="border-2 border-gray-300 rounded-xl overflow-hidden bg-white">
      {/* Toolbar */}
      <div className="bg-gray-50 border-b-2 border-gray-300 p-3">
        <div className="flex flex-wrap gap-2">
          {/* Grupo 1: Fonte e Tamanho */}
          <div className="flex items-center gap-1 border-r-2 border-gray-300 pr-2">
            {/* Fonte */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowFontMenu(!showFontMenu)}
                className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 flex items-center text-sm"
              >
                <Type className="w-4 h-4 mr-1" />
                Fonte
                <ChevronDown className="w-3 h-3 ml-1" />
              </button>
              {showFontMenu && (
                <div className="absolute top-full mt-1 bg-white border-2 border-gray-300 rounded-lg shadow-xl z-50 w-48 max-h-60 overflow-y-auto">
                  {fonts.map((font) => (
                    <button
                      key={font}
                      type="button"
                      onClick={() => setFont(font)}
                      className="w-full px-4 py-2 text-left hover:bg-indigo-50 text-sm"
                      style={{ fontFamily: font }}
                    >
                      {font}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Tamanho */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowSizeMenu(!showSizeMenu)}
                className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 flex items-center text-sm"
              >
                Tamanho
                <ChevronDown className="w-3 h-3 ml-1" />
              </button>
              {showSizeMenu && (
                <div className="absolute top-full mt-1 bg-white border-2 border-gray-300 rounded-lg shadow-xl z-50 w-32 max-h-60 overflow-y-auto">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSize(size)}
                      className="w-full px-4 py-2 text-left hover:bg-indigo-50 text-sm"
                    >
                      {size}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Cor */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowColorMenu(!showColorMenu)}
                className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-100"
                title="Cor do texto"
              >
                <Palette className="w-4 h-4" />
              </button>
              {showColorMenu && (
                <div className="absolute top-full mt-1 bg-white border-2 border-gray-300 rounded-lg shadow-xl z-50 p-3 grid grid-cols-6 gap-2">
                  {colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setColor(color)}
                      className="w-8 h-8 rounded-lg border-2 border-gray-300 hover:scale-110 transition-transform"
                      style={{ backgroundColor: color }}
                      title={color}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Grupo 2: Formatação Básica */}
          <div className="flex items-center gap-1 border-r-2 border-gray-300 pr-2">
            <button
              type="button"
              onClick={() => execCommand('bold')}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-indigo-50"
              title="Negrito"
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => execCommand('italic')}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-indigo-50"
              title="Itálico"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => execCommand('underline')}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-indigo-50"
              title="Sublinhado"
            >
              <Underline className="w-4 h-4" />
            </button>
          </div>

          {/* Grupo 3: Alinhamento */}
          <div className="flex items-center gap-1 border-r-2 border-gray-300 pr-2">
            <button
              type="button"
              onClick={() => execCommand('justifyLeft')}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-indigo-50"
              title="Alinhar à esquerda"
            >
              <AlignLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => execCommand('justifyCenter')}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-indigo-50"
              title="Centralizar"
            >
              <AlignCenter className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => execCommand('justifyRight')}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-indigo-50"
              title="Alinhar à direita"
            >
              <AlignRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => execCommand('justifyFull')}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-indigo-50"
              title="Justificar"
            >
              <AlignJustify className="w-4 h-4" />
            </button>
          </div>

          {/* Grupo 4: Listas */}
          <div className="flex items-center gap-1 border-r-2 border-gray-300 pr-2">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                insertList('ul')
              }}
              className={`p-2 border border-gray-300 rounded-lg transition-colors ${
                bulletListActive 
                  ? 'bg-indigo-200 hover:bg-indigo-300' 
                  : 'bg-white hover:bg-indigo-50'
              }`}
              title="Lista com marcadores"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                insertList('ol')
              }}
              className={`p-2 border border-gray-300 rounded-lg transition-colors ${
                orderedListActive 
                  ? 'bg-indigo-200 hover:bg-indigo-300' 
                  : 'bg-white hover:bg-indigo-50'
              }`}
              title="Lista numerada"
            >
              <ListOrdered className="w-4 h-4" />
            </button>
          </div>

          {/* Grupo 5: Transformações */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowTransformMenu(!showTransformMenu)}
              className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 flex items-center text-xs"
            >
              Aa
              <ChevronDown className="w-3 h-3 ml-1" />
            </button>
            {showTransformMenu && (
              <div className="absolute top-full mt-1 bg-white border-2 border-gray-300 rounded-lg shadow-xl z-50 w-40">
                <button
                  type="button"
                  onClick={() => setTextTransform('uppercase')}
                  className="w-full px-4 py-2 text-left hover:bg-indigo-50 text-sm"
                >
                  MAIÚSCULAS
                </button>
                <button
                  type="button"
                  onClick={() => setTextTransform('lowercase')}
                  className="w-full px-4 py-2 text-left hover:bg-indigo-50 text-sm"
                >
                  minúsculas
                </button>
                <button
                  type="button"
                  onClick={() => setTextTransform('capitalize')}
                  className="w-full px-4 py-2 text-left hover:bg-indigo-50 text-sm"
                >
                  Capitalizar
                </button>
              </div>
            )}
          </div>

          {/* Grupo 6: Espaçamento */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSpacingMenu(!showSpacingMenu)}
              className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 flex items-center text-xs"
            >
              <Maximize2 className="w-3 h-3 mr-1" />
              Espaço
              <ChevronDown className="w-3 h-3 ml-1" />
            </button>
            {showSpacingMenu && (
              <div className="absolute top-full mt-1 bg-white border-2 border-gray-300 rounded-lg shadow-xl z-50 w-56">
                <div className="p-3 border-b border-gray-200">
                  <p className="text-xs font-semibold text-gray-600 mb-2">Altura da Linha</p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setLineHeight('1')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">1.0</button>
                    <button type="button" onClick={() => setLineHeight('1.5')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">1.5</button>
                    <button type="button" onClick={() => setLineHeight('2')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">2.0</button>
                    <button type="button" onClick={() => setLineHeight('2.5')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">2.5</button>
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-xs font-semibold text-gray-600 mb-2">Espaço entre Letras</p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setLetterSpacing('normal')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">Normal</button>
                    <button type="button" onClick={() => setLetterSpacing('2px')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">2px</button>
                    <button type="button" onClick={() => setLetterSpacing('4px')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">4px</button>
                    <button type="button" onClick={() => setLetterSpacing('6px')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">6px</button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Grupo 7: Efeitos */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowEffectsMenu(!showEffectsMenu)}
              className="px-3 py-1.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 flex items-center text-xs"
            >
              <Circle className="w-3 h-3 mr-1" />
              Efeitos
              <ChevronDown className="w-3 h-3 ml-1" />
            </button>
            {showEffectsMenu && (
              <div className="absolute top-full mt-1 bg-white border-2 border-gray-300 rounded-lg shadow-xl z-50 w-64">
                <div className="p-3 border-b border-gray-200">
                  <p className="text-xs font-semibold text-gray-600 mb-2">Sombra</p>
                  <div className="flex gap-2 flex-wrap">
                    <button type="button" onClick={() => setTextShadow('none')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">Sem</button>
                    <button type="button" onClick={() => setTextShadow('2px 2px 4px rgba(0,0,0,0.3)')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">Leve</button>
                    <button type="button" onClick={() => setTextShadow('3px 3px 8px rgba(0,0,0,0.5)')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">Média</button>
                    <button type="button" onClick={() => setTextShadow('4px 4px 12px rgba(0,0,0,0.7)')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">Forte</button>
                  </div>
                </div>
                <div className="p-3 border-b border-gray-200">
                  <p className="text-xs font-semibold text-gray-600 mb-2">Borda</p>
                  <div className="flex gap-2 flex-wrap">
                    <button type="button" onClick={() => setBorder('none')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">Sem</button>
                    <button type="button" onClick={() => setBorder('1px solid #000')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">Fina</button>
                    <button type="button" onClick={() => setBorder('2px solid #000')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">Média</button>
                    <button type="button" onClick={() => setBorder('3px solid #000')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">Grossa</button>
                  </div>
                </div>
                <div className="p-3 border-b border-gray-200">
                  <p className="text-xs font-semibold text-gray-600 mb-2">Opacidade</p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setOpacity('0.3')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">30%</button>
                    <button type="button" onClick={() => setOpacity('0.5')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">50%</button>
                    <button type="button" onClick={() => setOpacity('0.7')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">70%</button>
                    <button type="button" onClick={() => setOpacity('1')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">100%</button>
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-xs font-semibold text-gray-600 mb-2">Rotação</p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setRotation('0')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">0°</button>
                    <button type="button" onClick={() => setRotation('5')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">5°</button>
                    <button type="button" onClick={() => setRotation('10')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">10°</button>
                    <button type="button" onClick={() => setRotation('-5')} className="px-2 py-1 bg-gray-100 rounded text-xs hover:bg-indigo-100">-5°</button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Botão Cor de Fundo */}
          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault()
                setBackground('#FFFF00')
              }}
              className={`px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium transition-colors ${
                backgroundActive 
                  ? 'bg-yellow-200 hover:bg-yellow-300' 
                  : 'bg-white hover:bg-gray-100'
              }`}
              title="Cor de fundo (marca-texto)"
            >
              Fundo
            </button>
          </div>
        </div>
      </div>

      {/* Editor Area */}
      <div
        ref={editorRef}
        contentEditable
        onInput={updateContent}
        onClick={(e) => {
          e.stopPropagation()
          editorRef.current?.focus()
        }}
        className="min-h-[200px] p-4 focus:outline-none cursor-text"
        style={{ wordWrap: 'break-word', whiteSpace: 'pre-wrap' }}
        suppressContentEditableWarning
      />
    </div>
  )
}

export default RichTextEditor
