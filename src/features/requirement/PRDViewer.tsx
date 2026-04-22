import { memo, useState } from 'react'
import { Check, Copy, Download } from 'lucide-react'
import { MarkdownRenderer } from 'D:/repo/lyh/prdtest/OpenCodeUI/src/components'
import type { Requirement } from '../../contexts/requirement'
import { generateRequirementPRDMarkdown } from './renderers/prd'

interface PRDViewerProps {
  requirement: Requirement
}

export const PRDViewer = memo(function PRDViewer({ requirement }: PRDViewerProps) {
  const [copied, setCopied] = useState(false)
  const markdown = generateRequirementPRDMarkdown(requirement)
  const exportName = `${requirement.pages[0]?.name || requirement.project.name || 'PRD'}.md`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard errors.
    }
  }

  const handleExport = () => {
    const blob = new Blob([markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = exportName
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-border-200 bg-bg-200/50 px-4 py-2">
        <span className="text-xs text-text-300">PRD 预览</span>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 rounded px-2 py-1 text-xs text-text-200 transition-colors hover:bg-bg-300 hover:text-text-100"
            title="复制 Markdown"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? '已复制' : '复制'}
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-1 rounded px-2 py-1 text-xs text-text-200 transition-colors hover:bg-bg-300 hover:text-text-100"
            title="导出 Markdown 文件"
          >
            <Download className="h-3.5 w-3.5" />
            导出
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-4xl">
          <MarkdownRenderer content={markdown} />
        </div>
      </div>
    </div>
  )
})
