import { memo, useState } from 'react'
import { ChevronDown, ChevronRight, Plus, Trash2 } from 'lucide-react'
import type { Requirement } from '../../contexts/requirement'
import {
  createRequirementId,
  resolveComponentFromSemanticRole,
  updateRequirementDocument,
  type RequirementActionType,
  type RequirementFieldComponent,
  type RequirementPageAction,
  type RequirementPageFieldInstance,
  type RequirementPageRule,
  type RequirementPageSection,
  type RequirementPageState,
  type RequirementPageType,
  type RequirementSectionType,
  type RequirementFieldSemanticRole,
  type RequirementTerminologyItem,
  type RequirementTargetUser,
  type RequirementValidationRule,
} from './protocol'

interface VisualEditorProps {
  requirement: Requirement
  onChange: (requirement: Requirement) => void
}

const PAGE_TYPES: RequirementPageType[] = ['form', 'list', 'detail', 'dashboard', 'custom']
const SECTION_TYPES: RequirementSectionType[] = ['formSection', 'listSection', 'tableSection', 'cardSection', 'customSection']
const ACTION_TYPES: RequirementActionType[] = ['submit', 'cancel', 'save', 'delete', 'custom']
const PLATFORM_OPTIONS = ['web', 'h5', '小程序', 'app'] as const
const SEMANTIC_ROLE_LABELS: Record<RequirementFieldSemanticRole, string> = {
  genericInput: '通用输入',
  longText: '长文本',
  enumChoice: '枚举选项',
  singleChoice: '单选项',
  multiChoice: '多选项',
  booleanState: '布尔开关',
  dateValue: '日期',
  dateRangeValue: '日期范围',
  numericValue: '数值',
  displayText: '展示文本',
  visualMedia: '视觉媒体',
  moneyValue: '金额价格',
  actionTrigger: '操作动作',
}
const COMPONENT_LABELS: Record<RequirementFieldComponent, string> = {
  input: 'input',
  textarea: 'textarea',
  select: 'select',
  radio: 'radio',
  checkbox: 'checkbox',
  switch: 'switch',
  date: 'date',
  daterange: 'daterange',
  number: 'number',
  text: 'text',
  image: 'image',
  price: 'price',
  button: 'button',
  custom: 'custom',
}

const NAV_ITEMS = [
  { key: 'project', label: '项目信息' },
  { key: 'global', label: '全局说明' },
  { key: 'fields', label: '共享字段' },
  { key: 'pages', label: '页面结构' },
  { key: 'flows', label: '页面流程' },
] as const

function SectionShell({
  title,
  children,
  defaultOpen = true,
}: {
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="overflow-hidden rounded-xl border border-border-200 bg-bg-300/40">
      <button
        className="flex w-full items-center justify-between bg-bg-300 px-4 py-3 text-left"
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="text-sm font-medium text-text-100">{title}</span>
        {open ? <ChevronDown className="h-4 w-4 text-text-300" /> : <ChevronRight className="h-4 w-4 text-text-300" />}
      </button>
      {open ? <div className="space-y-4 p-4">{children}</div> : null}
    </div>
  )
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="mb-1.5 block text-xs font-medium text-text-200">{children}</label>
}

function TextInput({
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
}) {
  return (
    <input
      type={type}
      value={value || ''}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="w-full rounded-lg border border-border-200 bg-bg-300 px-3 py-2 text-sm text-text-100 focus:border-accent-main-100 focus:outline-none"
    />
  )
}

function TextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
}) {
  return (
    <textarea
      rows={rows}
      value={value || ''}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="w-full resize-y rounded-lg border border-border-200 bg-bg-300 px-3 py-2 text-sm text-text-100 focus:border-accent-main-100 focus:outline-none"
    />
  )
}

function SelectInput<T extends string>({
  value,
  onChange,
  options,
}: {
  value?: T
  onChange: (value: T) => void
  options: readonly T[]
}) {
  return (
    <select
      value={value || options[0]}
      onChange={(event) => onChange(event.target.value as T)}
      className="w-full rounded-lg border border-border-200 bg-bg-300 px-3 py-2 text-sm text-text-100 focus:border-accent-main-100 focus:outline-none"
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  )
}

function ToggleInput({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
}) {
  return (
    <label className="flex items-center gap-2 rounded-lg border border-border-200 bg-bg-300 px-3 py-2 text-sm text-text-100">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  )
}

function StringListEditor({
  title,
  items,
  placeholder,
  onChange,
}: {
  title: string
  items: string[]
  placeholder: string
  onChange: (items: string[]) => void
}) {
  const updateItem = (index: number, value: string) => {
    const next = [...items]
    next[index] = value
    onChange(next)
  }

  const removeItem = (index: number) => {
    onChange(items.filter((_, itemIndex) => itemIndex !== index))
  }

  return (
    <div className="space-y-2">
      <FieldLabel>{title}</FieldLabel>
      {items.map((item, index) => (
        <div key={`${title}-${index}`} className="flex items-center gap-2">
          <TextInput value={item} onChange={(value) => updateItem(index, value)} placeholder={placeholder} />
          <button
            onClick={() => removeItem(index)}
            className="rounded-lg p-2 text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
            title="删除"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        onClick={() => onChange([...items, ''])}
        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-accent-main-100 transition-colors hover:bg-accent-main-100/10"
      >
        <Plus className="h-4 w-4" />
        添加
      </button>
    </div>
  )
}

function MultiSelectPills({
  title,
  options,
  selected,
  onChange,
}: {
  title: string
  options: readonly string[]
  selected: string[]
  onChange: (items: string[]) => void
}) {
  const toggle = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((item) => item !== value))
      return
    }
    onChange([...selected, value])
  }

  return (
    <div className="space-y-2">
      <FieldLabel>{title}</FieldLabel>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = selected.includes(option)
          return (
            <button
              key={option}
              type="button"
              onClick={() => toggle(option)}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                active
                  ? 'border-accent-main-100 bg-accent-main-100/10 text-accent-main-100'
                  : 'border-border-200 bg-bg-300 text-text-200 hover:bg-bg-400 hover:text-text-100'
              }`}
            >
              {option}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function TerminologyEditor({
  items,
  onChange,
}: {
  items: RequirementTerminologyItem[]
  onChange: (items: RequirementTerminologyItem[]) => void
}) {
  const updateItem = (index: number, key: keyof RequirementTerminologyItem, value: string) => {
    const next = [...items]
    next[index] = { ...next[index], [key]: value }
    onChange(next)
  }

  return (
    <div className="space-y-2">
      <FieldLabel>术语说明</FieldLabel>
      {items.map((item, index) => (
        <div key={`${item.term}-${index}`} className="rounded-lg border border-border-200 bg-bg-300 p-3">
          <div className="mb-2 grid gap-2 md:grid-cols-2">
            <TextInput value={item.term} onChange={(value) => updateItem(index, 'term', value)} placeholder="术语" />
            <TextInput
              value={item.definition}
              onChange={(value) => updateItem(index, 'definition', value)}
              placeholder="术语定义"
            />
          </div>
          <button
            onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
            className="text-xs text-red-400 transition-colors hover:text-red-300"
          >
            删除术语
          </button>
        </div>
      ))}
      <button
        onClick={() => onChange([...items, { term: '', definition: '' }])}
        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-accent-main-100 transition-colors hover:bg-accent-main-100/10"
      >
        <Plus className="h-4 w-4" />
        添加术语
      </button>
    </div>
  )
}

function TargetUsersEditor({
  items,
  onChange,
}: {
  items: RequirementTargetUser[]
  onChange: (items: RequirementTargetUser[]) => void
}) {
  const updateItem = (index: number, key: keyof RequirementTargetUser, value: string) => {
    const next = [...items]
    next[index] = { ...next[index], [key]: value }
    onChange(next)
  }

  return (
    <div className="space-y-2">
      <FieldLabel>目标用户</FieldLabel>
      {items.map((item, index) => (
        <div key={item.id} className="rounded-lg border border-border-200 bg-bg-300 p-3">
          <div className="grid gap-2 md:grid-cols-2">
            <TextInput value={item.name} onChange={(value) => updateItem(index, 'name', value)} placeholder="角色名称" />
            <TextInput value={item.id} onChange={(value) => updateItem(index, 'id', value)} placeholder="角色 ID" />
          </div>
          <button
            onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
            className="mt-2 text-xs text-red-400 transition-colors hover:text-red-300"
          >
            删除角色
          </button>
        </div>
      ))}
      <button
        onClick={() => onChange([...items, { id: createRequirementId('user'), name: '' }])}
        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-accent-main-100 transition-colors hover:bg-accent-main-100/10"
      >
        <Plus className="h-4 w-4" />
        添加角色
      </button>
    </div>
  )
}

function ValidationRulesEditor({
  items,
  onChange,
}: {
  items: RequirementValidationRule[]
  onChange: (items: RequirementValidationRule[]) => void
}) {
  const updateItem = (index: number, key: keyof RequirementValidationRule, value: string) => {
    const next = [...items]
    next[index] = {
      ...next[index],
      [key]: key === 'value' ? value : value,
    }
    onChange(next)
  }

  return (
    <div className="space-y-2">
      <FieldLabel>校验规则</FieldLabel>
      {items.map((item, index) => (
        <div key={`${item.type}-${index}`} className="rounded-lg border border-border-200 bg-bg-300 p-3">
          <div className="grid gap-2 md:grid-cols-3">
            <TextInput value={item.type} onChange={(value) => updateItem(index, 'type', value)} placeholder="规则类型" />
            <TextInput value={String(item.value ?? '')} onChange={(value) => updateItem(index, 'value', value)} placeholder="规则值" />
            <TextInput
              value={item.message}
              onChange={(value) => updateItem(index, 'message', value)}
              placeholder="失败提示"
            />
          </div>
          <button
            onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
            className="mt-2 text-xs text-red-400 transition-colors hover:text-red-300"
          >
            删除规则
          </button>
        </div>
      ))}
      <button
        onClick={() => onChange([...items, { type: '', value: '', message: '' }])}
        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-accent-main-100 transition-colors hover:bg-accent-main-100/10"
      >
        <Plus className="h-4 w-4" />
        添加规则
      </button>
    </div>
  )
}

function OptionItemsEditor({
  items,
  onChange,
}: {
  items: { label: string; value: string }[]
  onChange: (items: { label: string; value: string }[]) => void
}) {
  const updateItem = (index: number, key: 'label' | 'value', value: string) => {
    const next = [...items]
    next[index] = { ...next[index], [key]: value }
    onChange(next)
  }

  return (
    <div className="space-y-2">
      <FieldLabel>选项</FieldLabel>
      {items.map((item, index) => (
        <div key={`${item.value}-${index}`} className="grid gap-2 rounded-lg border border-border-200 bg-bg-300 p-3 md:grid-cols-[1fr_1fr_auto]">
          <TextInput value={item.label} onChange={(value) => updateItem(index, 'label', value)} placeholder="展示文案" />
          <TextInput value={item.value} onChange={(value) => updateItem(index, 'value', value)} placeholder="稳定值" />
          <button
            onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
            className="rounded-lg p-2 text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
            title="删除选项"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        onClick={() => onChange([...items, { label: '', value: '' }])}
        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-accent-main-100 transition-colors hover:bg-accent-main-100/10"
      >
        <Plus className="h-4 w-4" />
        添加选项
      </button>
    </div>
  )
}

function SimpleActionsEditor({
  title,
  items,
  onChange,
}: {
  title: string
  items: RequirementPageAction[]
  onChange: (items: RequirementPageAction[]) => void
}) {
  const updateItem = (index: number, key: keyof RequirementPageAction, value: string) => {
    const next = [...items]
    next[index] = {
      ...next[index],
      [key]: value,
    }
    onChange(next)
  }

  return (
    <div className="space-y-2">
      <FieldLabel>{title}</FieldLabel>
      {items.map((item, index) => (
        <div key={item.id} className="rounded-lg border border-border-200 bg-bg-300 p-3">
          <div className="grid gap-2 md:grid-cols-2">
            <TextInput value={item.name} onChange={(value) => updateItem(index, 'name', value)} placeholder="动作名称" />
            <SelectInput value={item.type} onChange={(value) => updateItem(index, 'type', value)} options={ACTION_TYPES} />
          </div>
          <div className="mt-2">
            <TextArea value={item.description} onChange={(value) => updateItem(index, 'description', value)} placeholder="动作说明" />
          </div>
          <div className="mt-2">
            <StringListEditor
              title="动作约束"
              items={item.constraints || []}
              placeholder="例如：所有必填字段通过校验"
              onChange={(constraints) => {
                const next = [...items]
                next[index] = { ...next[index], constraints }
                onChange(next)
              }}
            />
          </div>
          <button
            onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
            className="mt-2 text-xs text-red-400 transition-colors hover:text-red-300"
          >
            删除动作
          </button>
        </div>
      ))}
      <button
        onClick={() =>
          onChange([
            ...items,
            {
              id: createRequirementId('action'),
              name: '',
              type: 'custom',
              description: '',
              constraints: [],
            },
          ])
        }
        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-accent-main-100 transition-colors hover:bg-accent-main-100/10"
      >
        <Plus className="h-4 w-4" />
        添加动作
      </button>
    </div>
  )
}

function SimpleStatesEditor({
  items,
  onChange,
}: {
  items: RequirementPageState[]
  onChange: (items: RequirementPageState[]) => void
}) {
  const updateItem = (index: number, key: keyof RequirementPageState, value: string) => {
    const next = [...items]
    next[index] = { ...next[index], [key]: value }
    onChange(next)
  }

  return (
    <div className="space-y-2">
      <FieldLabel>页面状态</FieldLabel>
      {items.map((item, index) => (
        <div key={item.id} className="rounded-lg border border-border-200 bg-bg-300 p-3">
          <div className="grid gap-2 md:grid-cols-2">
            <TextInput value={item.name} onChange={(value) => updateItem(index, 'name', value)} placeholder="状态名称" />
            <TextInput
              value={item.description}
              onChange={(value) => updateItem(index, 'description', value)}
              placeholder="状态说明"
            />
          </div>
          <button
            onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
            className="mt-2 text-xs text-red-400 transition-colors hover:text-red-300"
          >
            删除状态
          </button>
        </div>
      ))}
      <button
        onClick={() =>
          onChange([...items, { id: createRequirementId('state'), name: '', description: '' }])
        }
        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-accent-main-100 transition-colors hover:bg-accent-main-100/10"
      >
        <Plus className="h-4 w-4" />
        添加状态
      </button>
    </div>
  )
}

function SimpleRulesEditor({
  items,
  onChange,
}: {
  items: RequirementPageRule[]
  onChange: (items: RequirementPageRule[]) => void
}) {
  const updateItem = (index: number, key: keyof RequirementPageRule, value: string) => {
    const next = [...items]
    next[index] = { ...next[index], [key]: value }
    onChange(next)
  }

  return (
    <div className="space-y-2">
      <FieldLabel>页面规则</FieldLabel>
      {items.map((item, index) => (
        <div key={item.id} className="rounded-lg border border-border-200 bg-bg-300 p-3">
          <div className="grid gap-2 md:grid-cols-2">
            <TextInput value={item.name} onChange={(value) => updateItem(index, 'name', value)} placeholder="规则名称" />
            <TextInput value={item.scope} onChange={(value) => updateItem(index, 'scope', value)} placeholder="作用范围" />
            <TextInput value={item.when} onChange={(value) => updateItem(index, 'when', value)} placeholder="触发时机" />
            <TextInput value={item.then} onChange={(value) => updateItem(index, 'then', value)} placeholder="执行动作" />
            <TextInput
              value={item.priority}
              onChange={(value) => updateItem(index, 'priority', value)}
              placeholder="优先级"
            />
          </div>
          <div className="mt-2">
            <TextArea value={item.description} onChange={(value) => updateItem(index, 'description', value)} placeholder="规则说明" />
          </div>
          <button
            onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
            className="mt-2 text-xs text-red-400 transition-colors hover:text-red-300"
          >
            删除规则
          </button>
        </div>
      ))}
      <button
        onClick={() =>
          onChange([
            ...items,
            {
              id: createRequirementId('rule'),
              name: '',
              scope: 'page',
              when: '',
              then: '',
              description: '',
              priority: 'medium',
            },
          ])
        }
        className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-accent-main-100 transition-colors hover:bg-accent-main-100/10"
      >
        <Plus className="h-4 w-4" />
        添加规则
      </button>
    </div>
  )
}

function VisualEditorContent({ requirement, onChange }: VisualEditorProps) {
  const [activeTab, setActiveTab] = useState<(typeof NAV_ITEMS)[number]['key']>('project')

  const updateDocument = (updater: Parameters<typeof updateRequirementDocument>[1]) => {
    onChange(updateRequirementDocument(requirement, updater))
  }

  const renderProject = () => (
    <div className="space-y-4">
      <SectionShell title="文档与项目">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <FieldLabel>文档标题</FieldLabel>
            <TextInput value={requirement.meta.title} onChange={(value) => updateDocument((draft) => { draft.meta.title = value })} />
          </div>
          <div>
            <FieldLabel>文档状态</FieldLabel>
            <TextInput value={requirement.meta.status} onChange={(value) => updateDocument((draft) => { draft.meta.status = value })} />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <FieldLabel>项目名称</FieldLabel>
            <TextInput value={requirement.project.name} onChange={(value) => updateDocument((draft) => { draft.project.name = value })} />
          </div>
          <div>
            <FieldLabel>项目概述</FieldLabel>
            <TextInput value={requirement.project.summary} onChange={(value) => updateDocument((draft) => { draft.project.summary = value })} />
          </div>
        </div>

        <MultiSelectPills
          title="承载平台"
          options={PLATFORM_OPTIONS}
          selected={requirement.project.platforms || []}
          onChange={(items) =>
            updateDocument((draft) => {
              draft.project.platforms = items
            })
          }
        />

        <TargetUsersEditor
          items={requirement.project.targetUsers || []}
          onChange={(items) => updateDocument((draft) => { draft.project.targetUsers = items })}
        />

        <StringListEditor
          title="成功指标"
          items={requirement.project.successMetrics || []}
          placeholder="例如：提升创建成功率"
          onChange={(items) => updateDocument((draft) => { draft.project.successMetrics = items })}
        />
      </SectionShell>
    </div>
  )

  const renderGlobal = () => (
    <div className="space-y-4">
      <SectionShell title="全局背景与说明">
        <div>
          <FieldLabel>业务背景</FieldLabel>
          <TextArea value={requirement.globalContext.background} onChange={(value) => updateDocument((draft) => { draft.globalContext.background = value })} rows={4} />
        </div>
        <div>
          <FieldLabel>整体说明</FieldLabel>
          <TextArea value={requirement.globalContext.description} onChange={(value) => updateDocument((draft) => { draft.globalContext.description = value })} rows={4} />
        </div>
      </SectionShell>

      <SectionShell title="全局约束">
        <TerminologyEditor
          items={requirement.globalContext.terminology || []}
          onChange={(items) => updateDocument((draft) => { draft.globalContext.terminology = items })}
        />

        <StringListEditor
          title="前提假设"
          items={requirement.globalContext.assumptions || []}
          placeholder="例如：用户已登录"
          onChange={(items) => updateDocument((draft) => { draft.globalContext.assumptions = items })}
        />

        <StringListEditor
          title="全局限制"
          items={requirement.globalContext.globalConstraints || []}
          placeholder="例如：手机号必须校验格式"
          onChange={(items) => updateDocument((draft) => { draft.globalContext.globalConstraints = items })}
        />

        <StringListEditor
          title="不在本次范围内"
          items={requirement.globalContext.outOfScope || []}
          placeholder="例如：审批流"
          onChange={(items) => updateDocument((draft) => { draft.globalContext.outOfScope = items })}
        />
      </SectionShell>
    </div>
  )

  const renderSharedFields = () => (
    <div className="space-y-4">
      {requirement.sharedAssets.fieldDefinitions.map((field, fieldIndex) => (
        <SectionShell key={field.id} title={field.name || `共享字段 ${fieldIndex + 1}`} defaultOpen={fieldIndex === 0}>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <FieldLabel>字段名称</FieldLabel>
              <TextInput
                value={field.name}
                onChange={(value) =>
                  updateDocument((draft) => {
                    draft.sharedAssets.fieldDefinitions[fieldIndex].name = value
                  })
                }
              />
            </div>
            <div>
              <FieldLabel>数据类型</FieldLabel>
              <TextInput
                value={field.dataType}
                onChange={(value) =>
                  updateDocument((draft) => {
                    draft.sharedAssets.fieldDefinitions[fieldIndex].dataType = value
                  })
                }
              />
            </div>
            <div>
              <FieldLabel>语义角色</FieldLabel>
              <div className="rounded-lg border border-border-200 bg-bg-300 px-3 py-2 text-sm text-text-100">
                {SEMANTIC_ROLE_LABELS[field.semanticRole || 'genericInput']}
              </div>
            </div>
            <div>
              <FieldLabel>格式</FieldLabel>
              <TextInput
                value={field.format}
                onChange={(value) =>
                  updateDocument((draft) => {
                    draft.sharedAssets.fieldDefinitions[fieldIndex].format = value
                  })
                }
                placeholder="例如：mobile-cn"
              />
            </div>
            <div>
              <FieldLabel>推断组件</FieldLabel>
              <div className="rounded-lg border border-border-200 bg-bg-300 px-3 py-2 text-sm text-text-100">
                {COMPONENT_LABELS[field.component]}
              </div>
            </div>
          </div>

          <div>
            <FieldLabel>字段说明</FieldLabel>
            <TextArea
              value={field.description}
              onChange={(value) =>
                updateDocument((draft) => {
                  draft.sharedAssets.fieldDefinitions[fieldIndex].description = value
                })
              }
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <FieldLabel>占位提示</FieldLabel>
              <TextInput
                value={field.placeholder}
                onChange={(value) =>
                  updateDocument((draft) => {
                    draft.sharedAssets.fieldDefinitions[fieldIndex].placeholder = value
                  })
                }
              />
            </div>
            <div>
              <FieldLabel>示例值</FieldLabel>
              <TextInput
                value={field.example}
                onChange={(value) =>
                  updateDocument((draft) => {
                    draft.sharedAssets.fieldDefinitions[fieldIndex].example = value
                  })
                }
              />
            </div>
            <ToggleInput
              checked={field.required}
              onChange={(checked) =>
                updateDocument((draft) => {
                  draft.sharedAssets.fieldDefinitions[fieldIndex].required = checked
                })
              }
              label="是否必填"
            />
          </div>

          <ValidationRulesEditor
            items={field.validation || []}
            onChange={(items) =>
              updateDocument((draft) => {
                draft.sharedAssets.fieldDefinitions[fieldIndex].validation = items
              })
            }
          />

          {(field.component === 'select' || field.component === 'radio' || field.component === 'checkbox') && (
            <OptionItemsEditor
              items={field.options || []}
              onChange={(items) =>
                updateDocument((draft) => {
                  draft.sharedAssets.fieldDefinitions[fieldIndex].options = items
                })
              }
            />
          )}

          <button
            onClick={() =>
              updateDocument((draft) => {
                draft.sharedAssets.fieldDefinitions.splice(fieldIndex, 1)
              })
            }
            className="text-sm text-red-400 transition-colors hover:text-red-300"
          >
            删除共享字段
          </button>
        </SectionShell>
      ))}

      <button
        onClick={() =>
          updateDocument((draft) => {
            draft.sharedAssets.fieldDefinitions.push({
              id: createRequirementId('fld'),
              name: '',
              dataType: 'string',
              semanticRole: 'genericInput',
              component: resolveComponentFromSemanticRole('genericInput'),
              description: '',
              required: false,
              placeholder: '',
              defaultValue: null,
              format: '',
              example: '',
              validation: [],
              options: [],
            })
          })
        }
        className="inline-flex items-center gap-1 rounded-lg border border-dashed border-border-200 px-4 py-2 text-sm text-accent-main-100 transition-colors hover:bg-accent-main-100/10"
      >
        <Plus className="h-4 w-4" />
        添加共享字段
      </button>
    </div>
  )

  const renderFieldInstance = (
    field: RequirementPageFieldInstance,
    pageIndex: number,
    sectionIndex: number,
    fieldIndex: number,
  ) => {
    const fieldOptions = requirement.sharedAssets.fieldDefinitions.map((item) => ({ label: item.name || item.id, value: item.id }))

    return (
      <SectionShell key={field.id} title={field.label || `字段 ${fieldIndex + 1}`} defaultOpen={fieldIndex === 0}>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <FieldLabel>关联共享字段</FieldLabel>
            <select
              value={field.fieldRef || ''}
              onChange={(event) =>
                updateDocument((draft) => {
                  draft.pages[pageIndex].sections[sectionIndex].fields[fieldIndex].fieldRef = event.target.value || undefined
                })
              }
              className="w-full rounded-lg border border-border-200 bg-bg-300 px-3 py-2 text-sm text-text-100 focus:border-accent-main-100 focus:outline-none"
            >
              <option value="">不关联</option>
              {fieldOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <FieldLabel>字段标签</FieldLabel>
            <TextInput
              value={field.label}
              onChange={(value) =>
                updateDocument((draft) => {
                  draft.pages[pageIndex].sections[sectionIndex].fields[fieldIndex].label = value
                })
              }
            />
          </div>
        </div>

        <div>
          <FieldLabel>字段说明</FieldLabel>
          <TextArea
            value={field.description}
            onChange={(value) =>
              updateDocument((draft) => {
                draft.pages[pageIndex].sections[sectionIndex].fields[fieldIndex].description = value
              })
            }
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <FieldLabel>帮助提示</FieldLabel>
            <TextInput
              value={field.helpText}
              onChange={(value) =>
                updateDocument((draft) => {
                  draft.pages[pageIndex].sections[sectionIndex].fields[fieldIndex].helpText = value
                })
              }
            />
          </div>
          <div>
            <FieldLabel>示例值</FieldLabel>
            <TextInput
              value={field.example}
              onChange={(value) =>
                updateDocument((draft) => {
                  draft.pages[pageIndex].sections[sectionIndex].fields[fieldIndex].example = value
                })
              }
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <ToggleInput
            checked={field.required}
            onChange={(checked) =>
              updateDocument((draft) => {
                draft.pages[pageIndex].sections[sectionIndex].fields[fieldIndex].required = checked
              })
            }
            label="必填"
          />
          <ToggleInput
            checked={field.visible}
            onChange={(checked) =>
              updateDocument((draft) => {
                draft.pages[pageIndex].sections[sectionIndex].fields[fieldIndex].visible = checked
              })
            }
            label="可见"
          />
          <ToggleInput
            checked={field.editable}
            onChange={(checked) =>
              updateDocument((draft) => {
                draft.pages[pageIndex].sections[sectionIndex].fields[fieldIndex].editable = checked
              })
            }
            label="可编辑"
          />
          <div>
            <FieldLabel>占列数</FieldLabel>
            <TextInput
              value={String(field.colSpan || 1)}
              onChange={(value) =>
                updateDocument((draft) => {
                  const nextValue = Number(value)
                  draft.pages[pageIndex].sections[sectionIndex].fields[fieldIndex].colSpan = Number.isFinite(nextValue) && nextValue > 0 ? nextValue : 1
                })
              }
              type="number"
            />
          </div>
        </div>

        <StringListEditor
          title="字段限制"
          items={field.constraints || []}
          placeholder="例如：不能为空"
          onChange={(items) =>
            updateDocument((draft) => {
              draft.pages[pageIndex].sections[sectionIndex].fields[fieldIndex].constraints = items
            })
          }
        />

        <button
          onClick={() =>
            updateDocument((draft) => {
              draft.pages[pageIndex].sections[sectionIndex].fields.splice(fieldIndex, 1)
            })
          }
          className="text-sm text-red-400 transition-colors hover:text-red-300"
        >
          删除字段
        </button>
      </SectionShell>
    )
  }

  const renderSection = (section: RequirementPageSection, pageIndex: number, sectionIndex: number) => (
    <SectionShell key={section.id} title={section.name || `区块 ${sectionIndex + 1}`} defaultOpen={sectionIndex === 0}>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <FieldLabel>区块名称</FieldLabel>
          <TextInput
            value={section.name}
            onChange={(value) =>
              updateDocument((draft) => {
                draft.pages[pageIndex].sections[sectionIndex].name = value
              })
            }
          />
        </div>
        <div>
          <FieldLabel>区块类型</FieldLabel>
          <SelectInput
            value={section.type}
            onChange={(value) =>
              updateDocument((draft) => {
                draft.pages[pageIndex].sections[sectionIndex].type = value
              })
            }
            options={SECTION_TYPES}
          />
        </div>
      </div>

      <div>
        <FieldLabel>区块说明</FieldLabel>
        <TextArea
          value={section.description}
          onChange={(value) =>
            updateDocument((draft) => {
              draft.pages[pageIndex].sections[sectionIndex].description = value
            })
          }
        />
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div>
          <FieldLabel>容器</FieldLabel>
          <TextInput
            value={section.layout.container}
            onChange={(value) =>
              updateDocument((draft) => {
                draft.pages[pageIndex].sections[sectionIndex].layout.container = value
              })
            }
          />
        </div>
        <div>
          <FieldLabel>列数</FieldLabel>
          <TextInput
            value={String(section.layout.columns)}
            onChange={(value) =>
              updateDocument((draft) => {
                draft.pages[pageIndex].sections[sectionIndex].layout.columns = Math.max(Number(value) || 1, 1)
              })
            }
            type="number"
          />
        </div>
        <div>
          <FieldLabel>列间距</FieldLabel>
          <TextInput
            value={section.layout.colGap === undefined ? '' : String(section.layout.colGap)}
            onChange={(value) =>
              updateDocument((draft) => {
                draft.pages[pageIndex].sections[sectionIndex].layout.colGap = value ? Number(value) : undefined
              })
            }
            type="number"
          />
        </div>
        <div>
          <FieldLabel>行间距</FieldLabel>
          <TextInput
            value={section.layout.rowGap === undefined ? '' : String(section.layout.rowGap)}
            onChange={(value) =>
              updateDocument((draft) => {
                draft.pages[pageIndex].sections[sectionIndex].layout.rowGap = value ? Number(value) : undefined
              })
            }
            type="number"
          />
        </div>
      </div>

      <StringListEditor
        title="区块限制"
        items={section.constraints || []}
        placeholder="例如：提交前区块内容必须完整"
        onChange={(items) =>
          updateDocument((draft) => {
            draft.pages[pageIndex].sections[sectionIndex].constraints = items
          })
        }
      />

      <SectionShell title="区块字段" defaultOpen>
        <div className="space-y-3">
          {section.fields.map((field, fieldIndex) => renderFieldInstance(field, pageIndex, sectionIndex, fieldIndex))}
          <button
            onClick={() =>
              updateDocument((draft) => {
                draft.pages[pageIndex].sections[sectionIndex].fields.push({
                  id: createRequirementId('field'),
                  fieldRef: draft.sharedAssets.fieldDefinitions[0]?.id,
                  label: '',
                  description: '',
                  required: false,
                  visible: true,
                  editable: true,
                  colSpan: 1,
                  defaultValue: null,
                  helpText: '',
                  constraints: [],
                  example: '',
                })
              })
            }
            className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-accent-main-100 transition-colors hover:bg-accent-main-100/10"
          >
            <Plus className="h-4 w-4" />
            添加字段
          </button>
        </div>
      </SectionShell>

      <button
        onClick={() =>
          updateDocument((draft) => {
            draft.pages[pageIndex].sections.splice(sectionIndex, 1)
            draft.pages[pageIndex].layout.sectionOrder = draft.pages[pageIndex].sections.map((item) => item.id)
          })
        }
        className="text-sm text-red-400 transition-colors hover:text-red-300"
      >
        删除区块
      </button>
    </SectionShell>
  )

  const renderPages = () => (
    <div className="space-y-4">
      {requirement.pages.map((page, pageIndex) => (
        <SectionShell key={page.id} title={page.name || `页面 ${pageIndex + 1}`} defaultOpen={pageIndex === 0}>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <FieldLabel>页面名称</FieldLabel>
              <TextInput
                value={page.name}
                onChange={(value) =>
                  updateDocument((draft) => {
                    draft.pages[pageIndex].name = value
                  })
                }
              />
            </div>
            <div>
              <FieldLabel>页面类型</FieldLabel>
              <SelectInput
                value={page.type}
                onChange={(value) =>
                  updateDocument((draft) => {
                    draft.pages[pageIndex].type = value
                  })
                }
                options={PAGE_TYPES}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <FieldLabel>页面路由</FieldLabel>
              <TextInput
                value={page.route}
                onChange={(value) =>
                  updateDocument((draft) => {
                    draft.pages[pageIndex].route = value
                  })
                }
                placeholder="/crm/leads/create"
              />
            </div>
            <div>
              <FieldLabel>布局模板</FieldLabel>
              <TextInput
                value={page.layout.template}
                onChange={(value) =>
                  updateDocument((draft) => {
                    draft.pages[pageIndex].layout.template = value
                  })
                }
                placeholder="twoColumn"
              />
            </div>
          </div>

          <div>
            <FieldLabel>页面说明</FieldLabel>
            <TextArea
              value={page.description}
              onChange={(value) =>
                updateDocument((draft) => {
                  draft.pages[pageIndex].description = value
                })
              }
            />
          </div>

          <StringListEditor
            title="参与角色"
            items={page.actors || []}
            placeholder="例如：sales"
            onChange={(items) =>
              updateDocument((draft) => {
                draft.pages[pageIndex].actors = items
              })
            }
          />

          <StringListEditor
            title="进入条件"
            items={page.entryConditions || []}
            placeholder="例如：用户已登录"
            onChange={(items) =>
              updateDocument((draft) => {
                draft.pages[pageIndex].entryConditions = items
              })
            }
          />

          <SectionShell title="页面区块" defaultOpen>
            <div className="space-y-3">
              {page.sections.map((section, sectionIndex) => renderSection(section, pageIndex, sectionIndex))}
              <button
                onClick={() =>
                  updateDocument((draft) => {
                    const sectionId = createRequirementId('section')
                    draft.pages[pageIndex].sections.push({
                      id: sectionId,
                      name: '',
                      type: 'formSection',
                      description: '',
                      layout: {
                        container: 'card',
                        columns: 1,
                        colGap: 16,
                        rowGap: 16,
                      },
                      fields: [],
                      constraints: [],
                    })
                    draft.pages[pageIndex].layout.sectionOrder = draft.pages[pageIndex].sections.map((item) => item.id)
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-accent-main-100 transition-colors hover:bg-accent-main-100/10"
              >
                <Plus className="h-4 w-4" />
                添加区块
              </button>
            </div>
          </SectionShell>

          <SectionShell title="页面高级信息" defaultOpen={false}>
            <SimpleActionsEditor
              title="页面动作"
              items={page.actions || []}
              onChange={(items) =>
                updateDocument((draft) => {
                  draft.pages[pageIndex].actions = items
                })
              }
            />
            <SimpleStatesEditor
              items={page.states || []}
              onChange={(items) =>
                updateDocument((draft) => {
                  draft.pages[pageIndex].states = items
                })
              }
            />
            <SimpleRulesEditor
              items={page.rules || []}
              onChange={(items) =>
                updateDocument((draft) => {
                  draft.pages[pageIndex].rules = items
                })
              }
            />
          </SectionShell>

          <button
            onClick={() =>
              updateDocument((draft) => {
                draft.pages.splice(pageIndex, 1)
              })
            }
            className="text-sm text-red-400 transition-colors hover:text-red-300"
          >
            删除页面
          </button>
        </SectionShell>
      ))}

      <button
        onClick={() =>
          updateDocument((draft) => {
            const pageId = createRequirementId('page')
            draft.pages.push({
              id: pageId,
              name: '',
              type: 'form',
              route: '',
              description: '',
              actors: [],
              entryConditions: [],
              layout: {
                template: 'singleColumn',
                pageWidth: 'desktop',
                sectionOrder: [],
                responsive: {
                  desktopColumns: 1,
                  mobileColumns: 1,
                },
              },
              sections: [],
              actions: [],
              states: [],
              rules: [],
            })
          })
        }
        className="inline-flex items-center gap-1 rounded-lg border border-dashed border-border-200 px-4 py-2 text-sm text-accent-main-100 transition-colors hover:bg-accent-main-100/10"
      >
        <Plus className="h-4 w-4" />
        添加页面
      </button>
    </div>
  )

  const renderFlows = () => (
    <div className="space-y-4">
      {(requirement.flows || []).map((flow, flowIndex) => (
        <SectionShell key={flow.id} title={flow.name || `流程 ${flowIndex + 1}`} defaultOpen={flowIndex === 0}>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <FieldLabel>流程名称</FieldLabel>
              <TextInput
                value={flow.name}
                onChange={(value) =>
                  updateDocument((draft) => {
                    ;(draft.flows || [])[flowIndex].name = value
                  })
                }
              />
            </div>
            <div>
              <FieldLabel>触发条件</FieldLabel>
              <TextInput
                value={flow.trigger}
                onChange={(value) =>
                  updateDocument((draft) => {
                    ;(draft.flows || [])[flowIndex].trigger = value
                  })
                }
              />
            </div>
            <div>
              <FieldLabel>起始页面 ID</FieldLabel>
              <TextInput
                value={flow.fromPageId}
                onChange={(value) =>
                  updateDocument((draft) => {
                    ;(draft.flows || [])[flowIndex].fromPageId = value
                  })
                }
              />
            </div>
            <div>
              <FieldLabel>目标页面 ID</FieldLabel>
              <TextInput
                value={flow.toPageId}
                onChange={(value) =>
                  updateDocument((draft) => {
                    ;(draft.flows || [])[flowIndex].toPageId = value
                  })
                }
              />
            </div>
          </div>
          <div>
            <FieldLabel>流程说明</FieldLabel>
            <TextArea
              value={flow.description}
              onChange={(value) =>
                updateDocument((draft) => {
                  ;(draft.flows || [])[flowIndex].description = value
                })
              }
            />
          </div>
          <button
            onClick={() =>
              updateDocument((draft) => {
                draft.flows = (draft.flows || []).filter((_, index) => index !== flowIndex)
              })
            }
            className="text-sm text-red-400 transition-colors hover:text-red-300"
          >
            删除流程
          </button>
        </SectionShell>
      ))}

      <button
        onClick={() =>
          updateDocument((draft) => {
            const firstPageId = draft.pages[0]?.id || ''
            draft.flows = [
              ...(draft.flows || []),
              {
                id: createRequirementId('flow'),
                name: '',
                fromPageId: firstPageId,
                trigger: '',
                toPageId: firstPageId,
                description: '',
              },
            ]
          })
        }
        className="inline-flex items-center gap-1 rounded-lg border border-dashed border-border-200 px-4 py-2 text-sm text-accent-main-100 transition-colors hover:bg-accent-main-100/10"
      >
        <Plus className="h-4 w-4" />
        添加流程
      </button>
    </div>
  )

  return (
    <div className="flex h-full">
      <div className="w-48 overflow-y-auto border-r border-border-200 bg-bg-200/50">
        <div className="p-3">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-300">编辑区域</h3>
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key)}
                className={`w-full rounded px-3 py-2 text-left text-sm transition-colors ${
                  activeTab === item.key
                    ? 'bg-accent-main-100/10 font-medium text-accent-main-100'
                    : 'text-text-200 hover:bg-bg-300 hover:text-text-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl p-6">
          {activeTab === 'project' && renderProject()}
          {activeTab === 'global' && renderGlobal()}
          {activeTab === 'fields' && renderSharedFields()}
          {activeTab === 'pages' && renderPages()}
          {activeTab === 'flows' && renderFlows()}
        </div>
      </div>
    </div>
  )
}

export const VisualEditor = memo(VisualEditorContent)
