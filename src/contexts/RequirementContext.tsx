import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { getSDKClient, unwrap } from '../api/sdk'
import { formatPathForApi } from '../utils/directoryUtils'
import type { FileContent } from '../api/types'
import {
  createDefaultRequirement,
  getRequirementFileStem,
  normalizeRequirementDocument,
  serializeRequirementDocument,
  type RequirementDocument,
} from '../features/requirement/protocol'

export type Requirement = RequirementDocument

export const DEFAULT_REQUIREMENT: Requirement = createDefaultRequirement()

interface RequirementContextValue {
  requirement: Requirement
  jsonContent: string
  isOpen: boolean
  isDirty: boolean
  currentFile: string | null
  isGenerating: boolean

  setJsonContent: (content: string) => void
  setRequirementDocument: (document: Requirement) => void

  open: () => void
  close: () => void
  toggle: () => void

  save: () => void
  saveToFile: (sessionId: string, directory?: string) => Promise<boolean>
  load: (filePath: string) => void
  loadFromFile: (filePath: string, directory?: string) => Promise<boolean>
  newFile: () => void

  markClean: () => void

  sendToAI: (sessionId: string, action: 'analyze' | 'generate_prd' | 'generate_prototype', directory?: string) => Promise<void>
}

const RequirementContext = createContext<RequirementContextValue | null>(null)

const STORAGE_KEY = 'requirement-json'
const CURRENT_FILE_KEY = 'requirement-current-file'

function buildAIPrompt(requirement: Requirement, jsonContent: string, action: 'analyze' | 'generate_prd' | 'generate_prototype') {
  const fileStem = getRequirementFileStem(requirement)

  switch (action) {
    case 'analyze':
      return `请分析以下新协议需求 JSON，并仅返回完整的、更新后的 JSON。\n\n\`\`\`json\n${jsonContent}\n\`\`\`\n\n要求：\n1. 必须保持新协议结构。\n2. 只输出 JSON，不要输出额外解释。\n3. 不要改成旧的 page_info / elements 协议。`
    case 'generate_prd':
      return `请基于以下新协议需求 JSON 生成结构化 PRD 文档，保存到 output/prd/${fileStem}.md。\n\n\`\`\`json\n${jsonContent}\n\`\`\`\n\n要求：\n1. 按项目、全局背景、页面、区块、字段、规则、流程组织内容。\n2. 输出完整 PRD 内容。`
    case 'generate_prototype':
      return `请基于以下新协议需求 JSON 生成单文件 HTML 原型，保存到 output/prototype/${fileStem}.html。\n\n\`\`\`json\n${jsonContent}\n\`\`\`\n\n要求：\n1. 按 pages -> sections -> fields -> actions 生成原型。\n2. 不要依赖旧的 elements 树结构。\n3. 输出完整可运行的 HTML。`
  }
}

export function RequirementProvider({ children }: { children: ReactNode }) {
  const [requirement, setRequirementState] = useState<Requirement>(DEFAULT_REQUIREMENT)
  const [jsonContent, setJsonContentState] = useState(serializeRequirementDocument(DEFAULT_REQUIREMENT))
  const [isOpen, setIsOpen] = useState(true)
  const [isDirty, setIsDirty] = useState(false)
  const [currentFile, setCurrentFile] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    const savedFile = localStorage.getItem(CURRENT_FILE_KEY)

    if (!saved) return

    try {
      const parsed = normalizeRequirementDocument(JSON.parse(saved))
      const serialized = serializeRequirementDocument(parsed)
      setRequirementState(parsed)
      setJsonContentState(serialized)
      setCurrentFile(savedFile)
    } catch {
      // Ignore invalid cached content.
    }
  }, [])

  const setRequirementDocument = useCallback((document: Requirement) => {
    const normalized = normalizeRequirementDocument(document)
    setRequirementState(normalized)
    setJsonContentState(serializeRequirementDocument(normalized))
    setIsDirty(true)
  }, [])

  const setJsonContent = useCallback((content: string) => {
    setJsonContentState(content)
    setIsDirty(true)

    try {
      const normalized = normalizeRequirementDocument(JSON.parse(content))
      setRequirementState(normalized)
    } catch {
      // Keep the last valid requirement state while JSON is invalid.
    }
  }, [])

  const open = useCallback(() => setIsOpen(true), [])
  const close = useCallback(() => setIsOpen(false), [])
  const toggle = useCallback(() => setIsOpen((prev) => !prev), [])

  const save = useCallback(() => {
    localStorage.setItem(STORAGE_KEY, jsonContent)
    if (currentFile) {
      localStorage.setItem(CURRENT_FILE_KEY, currentFile)
    }
    setIsDirty(false)
  }, [currentFile, jsonContent])

  const saveToFile = useCallback(
    async (sessionId: string, directory?: string): Promise<boolean> => {
      try {
        const fileStem = getRequirementFileStem(requirement)
        const targetPath = `data/pages/${fileStem}.json`
        const sdk = getSDKClient()

        await sdk.session.prompt({
          sessionID: sessionId,
          directory: formatPathForApi(directory),
          parts: [
            {
              type: 'text',
              text: `请创建或更新文件 ${targetPath}，内容如下：\n\n\`\`\`json\n${jsonContent}\n\`\`\``,
            },
          ],
        })

        setCurrentFile(targetPath)
        localStorage.setItem(STORAGE_KEY, jsonContent)
        localStorage.setItem(CURRENT_FILE_KEY, targetPath)
        setIsDirty(false)
        return true
      } catch (error) {
        console.error('Failed to save requirement to file:', error)
        return false
      }
    },
    [jsonContent, requirement],
  )

  const load = useCallback((filePath: string) => {
    setCurrentFile(filePath)
    localStorage.setItem(CURRENT_FILE_KEY, filePath)
  }, [])

  const loadFromFile = useCallback(async (filePath: string, directory?: string): Promise<boolean> => {
    try {
      const sdk = getSDKClient()
      const result = await sdk.file.read({
        path: filePath,
        directory: formatPathForApi(directory),
      })
      const fileContent = unwrap(result) as FileContent

      if (fileContent.type !== 'text' || !fileContent.content) return false

      const normalized = normalizeRequirementDocument(JSON.parse(fileContent.content))
      const serialized = serializeRequirementDocument(normalized)

      setRequirementState(normalized)
      setJsonContentState(serialized)
      setCurrentFile(filePath)
      localStorage.setItem(STORAGE_KEY, serialized)
      localStorage.setItem(CURRENT_FILE_KEY, filePath)
      setIsDirty(false)
      return true
    } catch (error) {
      console.error('Failed to load requirement from file:', error)
      return false
    }
  }, [])

  const newFile = useCallback(() => {
    const fresh = createDefaultRequirement()
    const serialized = serializeRequirementDocument(fresh)
    setRequirementState(fresh)
    setJsonContentState(serialized)
    setCurrentFile(null)
    setIsDirty(false)
    localStorage.setItem(STORAGE_KEY, serialized)
    localStorage.removeItem(CURRENT_FILE_KEY)
  }, [])

  const markClean = useCallback(() => setIsDirty(false), [])

  const sendToAI = useCallback(
    async (
      sessionId: string,
      action: 'analyze' | 'generate_prd' | 'generate_prototype',
      directory?: string,
    ) => {
      setIsGenerating(true)

      try {
        const sdk = getSDKClient()
        await sdk.session.prompt({
          sessionID: sessionId,
          directory: formatPathForApi(directory),
          parts: [{ type: 'text', text: buildAIPrompt(requirement, jsonContent, action) }],
        })
      } catch (error) {
        console.error('Failed to send requirement prompt to AI:', error)
      } finally {
        setIsGenerating(false)
      }
    },
    [jsonContent, requirement],
  )

  const value: RequirementContextValue = {
    requirement,
    jsonContent,
    isOpen,
    isDirty,
    currentFile,
    isGenerating,
    setJsonContent,
    setRequirementDocument,
    open,
    close,
    toggle,
    save,
    saveToFile,
    load,
    loadFromFile,
    newFile,
    markClean,
    sendToAI,
  }

  return <RequirementContext.Provider value={value}>{children}</RequirementContext.Provider>
}

export function useRequirement() {
  const context = useContext(RequirementContext)
  if (!context) {
    throw new Error('useRequirement must be used within RequirementProvider')
  }
  return context
}
