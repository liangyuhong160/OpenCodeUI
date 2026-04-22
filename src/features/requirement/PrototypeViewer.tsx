import { memo, useEffect, useRef, useState } from 'react'
import { Check, Copy, Monitor, RotateCw, Smartphone } from 'lucide-react'
import type { Requirement } from '../../contexts/requirement'
import { generateRequirementPrototypeHTML } from './renderers/prototype'

interface PrototypeViewerProps {
  requirement: Requirement
}

export const PrototypeViewer = memo(function PrototypeViewer({ requirement }: PrototypeViewerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const [device, setDevice] = useState<'mobile' | 'desktop'>('desktop')
  const [copied, setCopied] = useState(false)
  const html = generateRequirementPrototypeHTML(requirement)

  useEffect(() => {
    if (iframeRef.current) {
      iframeRef.current.srcdoc = html
    }
  }, [html])

  const handleRefresh = () => {
    if (iframeRef.current) {
      iframeRef.current.srcdoc = html
    }
  }

  const handleCopyHTML = async () => {
    try {
      await navigator.clipboard.writeText(html)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard errors.
    }
  }

  return (
    <div className="flex h-full flex-col bg-gray-50">
      <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-lg bg-gray-100 p-0.5">
            <button
              onClick={() => setDevice('mobile')}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs transition-all ${
                device === 'mobile' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              手机
            </button>
            <button
              onClick={() => setDevice('desktop')}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs transition-all ${
                device === 'desktop' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              桌面
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyHTML}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? '已复制' : '复制 HTML'}
          </button>
          <button
            onClick={handleRefresh}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
          >
            <RotateCw className="h-3.5 w-3.5" />
            刷新
          </button>
        </div>
      </div>

      <div className="flex flex-1 items-start justify-center overflow-auto bg-gradient-to-b from-gray-100 to-gray-200 p-8">
        {device === 'mobile' ? (
          <div className="relative h-[812px] w-[375px]">
            <div className="absolute inset-0 rounded-[3rem] bg-gray-900 p-[12px] shadow-2xl">
              <div className="relative h-full w-full overflow-hidden rounded-[2.25rem] bg-white">
                <div className="absolute left-1/2 top-0 z-10 h-7 w-32 -translate-x-1/2 rounded-b-2xl bg-gray-900" />
                <iframe ref={iframeRef} className="h-full w-full border-0" sandbox="allow-same-origin" title="Prototype Preview" />
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full w-full overflow-hidden rounded-xl bg-white shadow-lg">
            <iframe ref={iframeRef} className="h-full w-full border-0" sandbox="allow-same-origin" title="Prototype Preview" />
          </div>
        )}
      </div>
    </div>
  )
})
