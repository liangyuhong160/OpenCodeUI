import { memo, useCallback, useEffect, useState } from 'react'
import Editor from '@monaco-editor/react'
import {
  AlertCircle,
  Check,
  Code,
  Copy,
  Download,
  Eye,
  FileJson,
  FilePlus,
  FileText,
  Layout,
  Loader2,
  Maximize2,
  PanelRightClose,
  RefreshCw,
  Save,
  Sparkles,
} from 'lucide-react'
import { getSDKClient } from '../../api/sdk'
import { useRequirement } from '../../contexts/requirement'
import { messageStore } from '../../store'
import { paneLayoutStore } from '../../store/paneLayoutStore'
import {
  extractRequirementJsonFromText,
  getRequirementDisplayTitle,
  getRequirementFileStem,
  normalizeRequirementDocument,
  serializeRequirementDocument,
  validateRequirementDocument,
} from './protocol'
import { PRDViewer } from './PRDViewer'
import { PrototypeViewer } from './PrototypeViewer'
import { VisualEditor } from './VisualEditor'

interface RequirementPanelProps {
  className?: string
}

export const RequirementPanel = memo(function RequirementPanel({ className = '' }: RequirementPanelProps) {
  const {
    requirement,
    jsonContent,
    isOpen,
    isDirty,
    isGenerating,
    setJsonContent,
    setRequirementDocument,
    open,
    toggle,
    save,
    saveToFile,
    newFile,
    sendToAI,
  } = useRequirement()

  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [jsonValid, setJsonValid] = useState(true)
  const [jsonErrors, setJsonErrors] = useState<string[]>([])
  const [notification, setNotification] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)
  const [editMode, setEditMode] = useState<'visual' | 'json' | 'prd' | 'prototype'>('visual')
  useEffect(() => {
    const unsubscribe = paneLayoutStore.subscribe(() => {
      setCurrentSessionId(paneLayoutStore.getSnapshot().focusedSessionId)
    })

    setCurrentSessionId(paneLayoutStore.getSnapshot().focusedSessionId)
    return () => {
      unsubscribe()
    }
  }, [])

  useEffect(() => {
    try {
      const parsed = normalizeRequirementDocument(JSON.parse(jsonContent))
      const validation = validateRequirementDocument(parsed)
      setJsonValid(validation.valid)
      setJsonErrors(validation.errors)
    } catch {
      setJsonValid(false)
      setJsonErrors(['JSON 结构不合法或不符合新协议'])
    }
  }, [jsonContent])

  useEffect(() => {
    if (!notification) return undefined
    const timer = setTimeout(() => setNotification(null), 3000)
    return () => clearTimeout(timer)
  }, [notification])

  const showNotification = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message })
  }, [])

  const syncJSONFromMessages = useCallback(() => {
    if (!currentSessionId) return false

    const messages = messageStore.getVisibleMessages(currentSessionId)
    const assistantMessages = messages.filter((message) => message.info.role === 'assistant')

    for (let index = assistantMessages.length - 1; index >= 0; index -= 1) {
      const message = assistantMessages[index]
      const text = message.parts
        .filter((part: any) => part.type === 'text')
        .map((part: any) => part.text)
        .join('\n')

      const jsonSnippet = extractRequirementJsonFromText(text)
      if (!jsonSnippet) continue

      try {
        const normalized = normalizeRequirementDocument(JSON.parse(jsonSnippet))
        const serialized = serializeRequirementDocument(normalized)
        if (serialized !== jsonContent) {
          setRequirementDocument(normalized)
          return true
        }
      } catch {
        // Ignore invalid assistant content and keep searching older replies.
      }
    }

    return false
  }, [currentSessionId, jsonContent, setRequirementDocument])

  useEffect(() => {
    if (!currentSessionId) return undefined

    const handleStoreChange = () => {
      setTimeout(() => {
        syncJSONFromMessages()
      }, 100)
    }

    const unsubscribe = messageStore.subscribe(handleStoreChange)
    return () => {
      unsubscribe()
    }
  }, [currentSessionId, syncJSONFromMessages])

  const handleEditorChange = useCallback(
    (value: string | undefined) => {
      if (value === undefined) return
      setJsonContent(value)
    },
    [setJsonContent],
  )

  const handleSave = useCallback(() => {
    if (!jsonValid) {
      showNotification('error', 'JSON 校验未通过，无法保存')
      return
    }
    save()
    showNotification('success', '已保存到本地存储')
  }, [jsonValid, save, showNotification])

  const handleSaveToFile = useCallback(async () => {
    if (!currentSessionId) {
      showNotification('info', '请先选择一个会话')
      return
    }
    if (!jsonValid) {
      showNotification('error', 'JSON 校验未通过，无法保存到文件')
      return
    }
    const success = await saveToFile(currentSessionId)
    showNotification(success ? 'success' : 'error', success ? '已发送保存请求' : '保存失败')
  }, [currentSessionId, jsonValid, saveToFile, showNotification])

  const handleStartAnalysis = useCallback(async () => {
    if (!currentSessionId) {
      showNotification('info', '请先选择一个会话')
      return
    }

    const sdk = getSDKClient()
    await sdk.session.prompt({
      sessionID: currentSessionId,
      parts: [
        {
          type: 'text',
          text:
            '请作为需求梳理助手，和我一起梳理页面需求。最终请输出符合新协议的完整 JSON，并放在 ```json 代码块中。不要使用旧的 page_info / elements 协议。',
        },
      ],
    })

    showNotification('info', '已开始需求梳理，请继续在左侧聊天')
  }, [currentSessionId, showNotification])

  const handleSyncJSON = useCallback(() => {
    const success = syncJSONFromMessages()
    showNotification(success ? 'success' : 'info', success ? '已同步最新 JSON' : '未找到可同步的新协议 JSON')
  }, [showNotification, syncJSONFromMessages])

  const handleGeneratePRD = useCallback(async () => {
    if (!currentSessionId) {
      showNotification('info', '请先选择一个会话')
      return
    }
    if (!jsonValid) {
      showNotification('error', 'JSON 校验未通过，无法生成 PRD')
      return
    }
    await sendToAI(currentSessionId, 'generate_prd')
    showNotification('info', '已发送 PRD 生成请求')
  }, [currentSessionId, jsonValid, sendToAI, showNotification])

  const handleGeneratePrototype = useCallback(async () => {
    if (!currentSessionId) {
      showNotification('info', '请先选择一个会话')
      return
    }
    if (!jsonValid) {
      showNotification('error', 'JSON 校验未通过，无法生成 HTML 原型')
      return
    }
    await sendToAI(currentSessionId, 'generate_prototype')
    showNotification('info', '已发送 HTML 原型生成请求')
  }, [currentSessionId, jsonValid, sendToAI, showNotification])

  const handleExport = useCallback(() => {
    const blob = new Blob([jsonContent], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${getRequirementFileStem(requirement)}.json`
    a.click()
    URL.revokeObjectURL(url)
    showNotification('success', '已导出 JSON 文件')
  }, [jsonContent, requirement, showNotification])

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(jsonContent)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    showNotification('success', '已复制 JSON')
  }, [jsonContent, showNotification])

  const handleReset = useCallback(() => {
    if (confirm('确定要重置为默认模板吗？当前未保存修改将丢失。')) {
      newFile()
      showNotification('success', '已重置为默认模板')
    }
  }, [newFile, showNotification])

  if (!isOpen) {
    return (
      <button
        onClick={open}
        className={`fixed right-0 top-1/2 z-30 -translate-y-1/2 rounded-l-lg bg-accent-main-100 p-2.5 text-white shadow-lg transition-all hover:bg-accent-main-200 ${className}`}
        title="打开需求编辑器"
      >
        <FileJson className="h-5 w-5" />
      </button>
    )
  }

  return (
    <>
      <div className={`z-30 flex h-full w-[780px] shrink-0 flex-col border-l border-border-200 bg-bg-100 ${className}`}>
        <div className="flex items-center justify-between border-b border-border-200 bg-bg-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <FileJson className="h-5 w-5 text-accent-main-100" />
            <h2 className="font-semibold text-text-100">需求编辑器</h2>
            {isDirty ? <span className="h-2 w-2 rounded-full bg-amber-500" title="有未保存的修改" /> : null}
            {!jsonValid ? (
              <span className="text-red-500" title={jsonErrors.join('；')}>
                <AlertCircle className="h-4 w-4" />
              </span>
            ) : null}
            {isGenerating ? <Loader2 className="h-4 w-4 animate-spin text-blue-500" /> : null}
          </div>

          <div className="flex items-center gap-1">
            <div className="mr-2 flex items-center rounded bg-bg-300 p-0.5">
              <button
                onClick={() => setEditMode('visual')}
                className={`flex items-center gap-1 rounded px-2 py-1 text-xs transition-colors ${
                  editMode === 'visual' ? 'bg-accent-main-100 text-white' : 'text-text-300 hover:text-text-100'
                }`}
              >
                <Layout className="h-3.5 w-3.5" />
                表单
              </button>
              <button
                onClick={() => setEditMode('json')}
                className={`flex items-center gap-1 rounded px-2 py-1 text-xs transition-colors ${
                  editMode === 'json' ? 'bg-accent-main-100 text-white' : 'text-text-300 hover:text-text-100'
                }`}
              >
                <Code className="h-3.5 w-3.5" />
                JSON
              </button>
              <button
                onClick={() => setEditMode('prd')}
                className={`flex items-center gap-1 rounded px-2 py-1 text-xs transition-colors ${
                  editMode === 'prd' ? 'bg-accent-main-100 text-white' : 'text-text-300 hover:text-text-100'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                PRD
              </button>
              <button
                onClick={() => setEditMode('prototype')}
                className={`flex items-center gap-1 rounded px-2 py-1 text-xs transition-colors ${
                  editMode === 'prototype' ? 'bg-accent-main-100 text-white' : 'text-text-300 hover:text-text-100'
                }`}
              >
                <Maximize2 className="h-3.5 w-3.5" />
                原型
              </button>
            </div>

            <button onClick={toggle} className="rounded p-1.5 transition-colors hover:bg-bg-300" title="折叠面板">
              <PanelRightClose className="h-5 w-5 text-text-300" />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0">
          {editMode === 'visual' ? (
            <VisualEditor requirement={requirement} onChange={setRequirementDocument} />
          ) : editMode === 'prototype' ? (
            <PrototypeViewer requirement={requirement} />
          ) : editMode === 'prd' ? (
            <PRDViewer requirement={requirement} />
          ) : (
            <div className="flex h-full flex-col">
              {!jsonValid && jsonErrors.length > 0 ? (
                <div className="border-b border-red-200 bg-red-50 px-4 py-2 text-xs text-red-600">
                  {jsonErrors.join('；')}
                </div>
              ) : null}
              <Editor
                height="100%"
                defaultLanguage="json"
                value={jsonContent}
                onChange={handleEditorChange}
                theme="vs-dark"
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  wordWrap: 'on',
                  automaticLayout: true,
                  tabSize: 2,
                  folding: true,
                  formatOnPaste: true,
                  formatOnType: true,
                }}
              />
            </div>
          )}
        </div>

        <div className="space-y-2 border-t border-border-200 bg-bg-200 p-3">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleStartAnalysis}
              disabled={isGenerating || !currentSessionId}
              className="flex items-center gap-1.5 rounded bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400"
            >
              <Sparkles className="h-3.5 w-3.5" />
              开始梳理
            </button>
            <button
              onClick={handleSyncJSON}
              disabled={!currentSessionId}
              className="flex items-center gap-1.5 rounded bg-cyan-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-cyan-700 disabled:cursor-not-allowed disabled:bg-cyan-400"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              同步 JSON
            </button>
            <button
              onClick={handleGeneratePRD}
              disabled={isGenerating || !currentSessionId || !jsonValid}
              className="flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
            >
              <FileText className="h-3.5 w-3.5" />
              生成 PRD
            </button>
            <button
              onClick={handleGeneratePrototype}
              disabled={isGenerating || !currentSessionId || !jsonValid}
              className="flex items-center gap-1.5 rounded bg-green-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-green-400"
            >
              <Eye className="h-3.5 w-3.5" />
              生成 HTML
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleSave}
              disabled={!jsonValid}
              className="flex items-center gap-1.5 rounded bg-accent-main-100 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-accent-main-200 disabled:cursor-not-allowed disabled:bg-accent-main-300"
            >
              <Save className="h-3.5 w-3.5" />
              保存本地
            </button>
            <button
              onClick={handleSaveToFile}
              disabled={!currentSessionId || !jsonValid}
              className="flex items-center gap-1.5 rounded bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
            >
              <FilePlus className="h-3.5 w-3.5" />
              保存文件
            </button>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded border border-border-200 bg-bg-300 px-3 py-1.5 text-xs font-medium text-text-100 transition-colors hover:bg-bg-400"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? '已复制' : '复制'}
            </button>
            <button
              onClick={handleExport}
              disabled={!jsonValid}
              className="flex items-center gap-1.5 rounded border border-border-200 bg-bg-300 px-3 py-1.5 text-xs font-medium text-text-100 transition-colors hover:bg-bg-400 disabled:cursor-not-allowed disabled:text-text-300"
            >
              <Download className="h-3.5 w-3.5" />
              导出
            </button>
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 rounded border border-border-200 bg-bg-300 px-3 py-1.5 text-xs font-medium text-text-200 transition-colors hover:bg-bg-400"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              重置
            </button>
          </div>
        </div>

        <div className="border-t border-border-200 bg-bg-200/50 p-3">
          <div className="flex items-center justify-between text-xs">
            <div className="text-text-300">
              <span className="font-medium text-text-100">{getRequirementDisplayTitle(requirement)}</span>
              <span className="mx-1 text-border-200">|</span>
              <span className="text-text-200">{requirement.pages.length} 个页面</span>
            </div>
            {!currentSessionId ? <span className="text-amber-500">需选择会话</span> : null}
          </div>
        </div>
      </div>

      {notification ? (
        <div
          className={`fixed right-4 top-4 z-50 flex items-center gap-2 rounded-lg px-4 py-3 text-white shadow-lg ${
            notification.type === 'success'
              ? 'bg-green-600'
              : notification.type === 'error'
                ? 'bg-red-600'
                : 'bg-blue-600'
          }`}
        >
          {notification.type === 'success' ? <Check className="h-4 w-4" /> : null}
          {notification.type === 'error' ? <AlertCircle className="h-4 w-4" /> : null}
          {notification.type === 'info' ? <Sparkles className="h-4 w-4" /> : null}
          {notification.message}
        </div>
      ) : null}
    </>
  )
})
