import type { RequirementDocument, RequirementPage, RequirementPageSection } from '../protocol'

function pushStringList(lines: string[], title: string, items?: string[]) {
  if (!items || items.length === 0) return
  lines.push(`## ${title}`)
  lines.push('')
  items.forEach((item, index) => {
    lines.push(`${index + 1}. ${item}`)
  })
  lines.push('')
}

function renderSection(lines: string[], page: RequirementPage, section: RequirementPageSection, sectionIndex: number) {
  lines.push(`### ${page.name}.${sectionIndex + 1} ${section.name}`)
  lines.push('')
  lines.push(`- 区块类型：${section.type}`)
  lines.push(`- 区块说明：${section.description || '-'}`)
  lines.push(`- 容器：${section.layout.container}`)
  lines.push(`- 列数：${section.layout.columns}`)
  if (section.constraints && section.constraints.length > 0) {
    lines.push(`- 区块限制：${section.constraints.join('；')}`)
  }
  lines.push('')

  if (section.fields.length > 0) {
    lines.push('| 字段标签 | 引用字段 | 是否必填 | 说明 | 帮助提示 | 限制 |')
    lines.push('|---|---|---|---|---|---|')
    section.fields.forEach((field) => {
      lines.push(
        `| ${field.label || '-'} | ${field.fieldRef || '-'} | ${field.required ? '是' : '否'} | ${
          field.description || '-'
        } | ${field.helpText || '-'} | ${(field.constraints || []).join('；') || '-'} |`,
      )
    })
    lines.push('')
  }
}

function renderPage(lines: string[], page: RequirementPage, pageIndex: number) {
  lines.push(`## 页面 ${pageIndex + 1}：${page.name}`)
  lines.push('')
  lines.push(`- 页面类型：${page.type}`)
  lines.push(`- 路由：${page.route || '-'}`)
  lines.push(`- 页面说明：${page.description || '-'}`)
  if (page.actors && page.actors.length > 0) {
    lines.push(`- 参与角色：${page.actors.join('、')}`)
  }
  if (page.entryConditions && page.entryConditions.length > 0) {
    lines.push(`- 进入条件：${page.entryConditions.join('；')}`)
  }
  lines.push(`- 布局模板：${page.layout.template}`)
  lines.push('')

  if (page.sections.length > 0) {
    lines.push('### 页面区块')
    lines.push('')
    page.sections.forEach((section, sectionIndex) => renderSection(lines, page, section, sectionIndex))
  }

  if (page.actions && page.actions.length > 0) {
    lines.push('### 页面动作')
    lines.push('')
    page.actions.forEach((action, index) => {
      lines.push(`${index + 1}. ${action.name}（${action.type}）`)
      lines.push(`   - 说明：${action.description || '-'}`)
      lines.push(`   - 约束：${(action.constraints || []).join('；') || '-'}`)
    })
    lines.push('')
  }

  if (page.states && page.states.length > 0) {
    lines.push('### 页面状态')
    lines.push('')
    page.states.forEach((state, index) => {
      lines.push(`${index + 1}. ${state.name}：${state.description || '-'}`)
    })
    lines.push('')
  }

  if (page.rules && page.rules.length > 0) {
    lines.push('### 页面规则')
    lines.push('')
    page.rules.forEach((rule, index) => {
      lines.push(`${index + 1}. ${rule.name}`)
      lines.push(`   - 作用范围：${rule.scope}`)
      lines.push(`   - 触发时机：${rule.when || '-'}`)
      lines.push(`   - 执行动作：${rule.then || '-'}`)
      lines.push(`   - 规则说明：${rule.description || '-'}`)
      lines.push(`   - 优先级：${rule.priority || '-'}`)
    })
    lines.push('')
  }
}

export function generateRequirementPRDMarkdown(requirement: RequirementDocument): string {
  const lines: string[] = []

  lines.push(`# ${requirement.meta.title || requirement.project.name || '产品需求文档'}`)
  lines.push('')
  lines.push('## 基本信息')
  lines.push('')
  lines.push('| 项目 | 内容 |')
  lines.push('|---|---|')
  lines.push(`| 文档 ID | ${requirement.meta.id || '-'} |`)
  lines.push(`| 文档状态 | ${requirement.meta.status || '-'} |`)
  lines.push(`| 协议类型 | ${requirement.documentType} |`)
  lines.push(`| 协议版本 | ${requirement.schemaVersion} |`)
  lines.push(`| 项目名称 | ${requirement.project.name || '-'} |`)
  lines.push(`| 项目概述 | ${requirement.project.summary || '-'} |`)
  lines.push('')

  if (requirement.project.targetUsers && requirement.project.targetUsers.length > 0) {
    lines.push('## 目标用户')
    lines.push('')
    requirement.project.targetUsers.forEach((user, index) => {
      lines.push(`${index + 1}. ${user.name}（${user.id}）`)
    })
    lines.push('')
  }

  if (requirement.globalContext.background) {
    lines.push('## 业务背景')
    lines.push('')
    lines.push(requirement.globalContext.background)
    lines.push('')
  }

  if (requirement.globalContext.description) {
    lines.push('## 整体说明')
    lines.push('')
    lines.push(requirement.globalContext.description)
    lines.push('')
  }

  if (requirement.globalContext.terminology && requirement.globalContext.terminology.length > 0) {
    lines.push('## 术语说明')
    lines.push('')
    lines.push('| 术语 | 定义 |')
    lines.push('|---|---|')
    requirement.globalContext.terminology.forEach((item) => {
      lines.push(`| ${item.term} | ${item.definition} |`)
    })
    lines.push('')
  }

  pushStringList(lines, '前提假设', requirement.globalContext.assumptions)
  pushStringList(lines, '全局限制', requirement.globalContext.globalConstraints)
  pushStringList(lines, '不在本次范围内', requirement.globalContext.outOfScope)

  if (requirement.sharedAssets.fieldDefinitions.length > 0) {
    lines.push('## 共享字段定义')
    lines.push('')
    lines.push('| 字段 ID | 名称 | 语义角色 | 组件 | 是否必填 | 说明 | 示例 |')
    lines.push('|---|---|---|---|---|---|---|')
    requirement.sharedAssets.fieldDefinitions.forEach((field) => {
      lines.push(
        `| ${field.id} | ${field.name} | ${field.semanticRole || '-'} | ${field.component} | ${field.required ? '是' : '否'} | ${
          field.description || '-'
        } | ${field.example || '-'} |`,
      )
    })
    lines.push('')
  }

  requirement.pages.forEach((page, pageIndex) => renderPage(lines, page, pageIndex))

  if (requirement.flows && requirement.flows.length > 0) {
    lines.push('## 页面流转')
    lines.push('')
    requirement.flows.forEach((flow, index) => {
      lines.push(`${index + 1}. ${flow.name}`)
      lines.push(`   - 起始页面：${flow.fromPageId}`)
      lines.push(`   - 触发条件：${flow.trigger}`)
      lines.push(`   - 目标页面：${flow.toPageId}`)
      lines.push(`   - 说明：${flow.description || '-'}`)
    })
    lines.push('')
  }

  return lines.join('\n')
}
