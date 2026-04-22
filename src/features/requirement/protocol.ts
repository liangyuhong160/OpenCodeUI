export type RequirementDocumentType = 'opencode-prd' | 'opencode-prd-v1'

export type RequirementPageType = 'form' | 'list' | 'detail' | 'dashboard' | 'custom'

export type RequirementSectionType =
  | 'formSection'
  | 'listSection'
  | 'tableSection'
  | 'cardSection'
  | 'customSection'

export type RequirementFieldComponent =
  | 'input'
  | 'textarea'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'switch'
  | 'date'
  | 'daterange'
  | 'number'
  | 'text'
  | 'image'
  | 'price'
  | 'button'
  | 'custom'

export type RequirementFieldSemanticRole =
  | 'genericInput'
  | 'longText'
  | 'enumChoice'
  | 'singleChoice'
  | 'multiChoice'
  | 'booleanState'
  | 'dateValue'
  | 'dateRangeValue'
  | 'numericValue'
  | 'displayText'
  | 'visualMedia'
  | 'moneyValue'
  | 'actionTrigger'

export type RequirementActionType = 'submit' | 'cancel' | 'save' | 'delete' | 'custom'

export type RequirementExtensions = Record<string, unknown>

export interface RequirementMeta {
  id: string
  title: string
  status: string
  language: string
  source?: string
  createdAt?: string
  updatedAt?: string
  owners?: string[]
  tags?: string[]
}

export interface RequirementTargetUser {
  id: string
  name: string
}

export interface RequirementProject {
  id: string
  name: string
  summary: string
  businessGoal?: string
  platforms?: string[]
  targetUsers?: RequirementTargetUser[]
  successMetrics?: string[]
}

export interface RequirementTerminologyItem {
  term: string
  definition: string
}

export interface RequirementGlobalContext {
  background: string
  description: string
  terminology?: RequirementTerminologyItem[]
  assumptions?: string[]
  globalConstraints?: string[]
  outOfScope?: string[]
  scope?: string
  businessDescription?: string
  uiNotes?: string[]
  dataNotes?: string[]
}

export interface RequirementValidationRule {
  type: string
  value: string | number | boolean
  message: string
}

export interface RequirementOptionItem {
  label: string
  value: string
}

export interface RequirementFieldDefinition {
  id: string
  name: string
  dataType: string
  semanticRole?: RequirementFieldSemanticRole
  component: RequirementFieldComponent
  description: string
  required: boolean
  placeholder?: string
  defaultValue?: unknown
  format?: string
  example?: string
  validation?: RequirementValidationRule[]
  options?: RequirementOptionItem[]
  extensions?: RequirementExtensions
}

export interface RequirementOptionSet {
  id: string
  name: string
  items: RequirementOptionItem[]
}

export interface RequirementApiHint {
  id: string
  name: string
  description: string
}

export interface RequirementSharedAssets {
  fieldDefinitions: RequirementFieldDefinition[]
  optionSets?: RequirementOptionSet[]
  apiHints?: RequirementApiHint[]
}

export interface RequirementPageLayout {
  template: string
  pageWidth?: string
  sectionOrder: string[]
  responsive?: {
    desktopColumns?: number
    mobileColumns?: number
  }
}

export interface RequirementSectionLayout {
  container: string
  columns: number
  colGap?: number
  rowGap?: number
}

export interface RequirementPageFieldInstance {
  id: string
  fieldRef?: string
  label: string
  description: string
  required: boolean
  visible: boolean
  editable: boolean
  colSpan: number
  defaultValue?: unknown
  helpText?: string
  constraints?: string[]
  example?: string
  extensions?: RequirementExtensions
}

export interface RequirementPageAction {
  id: string
  name: string
  type: RequirementActionType
  description: string
  constraints?: string[]
}

export interface RequirementPageState {
  id: string
  name: string
  description: string
}

export interface RequirementPageRule {
  id: string
  name: string
  scope: string
  when: string
  then: string
  description: string
  priority?: string
}

export interface RequirementPageSection {
  id: string
  name: string
  type: RequirementSectionType
  description: string
  summary?: string
  businessPurpose?: string
  layout: RequirementSectionLayout
  fields: RequirementPageFieldInstance[]
  actions?: RequirementPageAction[]
  states?: RequirementPageState[]
  constraints?: string[]
  notes?: string[]
  extensions?: RequirementExtensions
}

export interface RequirementPage {
  id: string
  name: string
  type: RequirementPageType
  route?: string
  description: string
  summary?: string
  businessPurpose?: string
  actors?: string[]
  entryConditions?: string[]
  layout: RequirementPageLayout
  sections: RequirementPageSection[]
  actions?: RequirementPageAction[]
  states?: RequirementPageState[]
  rules?: RequirementPageRule[]
  constraints?: string[]
  notes?: string[]
  extensions?: RequirementExtensions
}

export interface RequirementFlowDefinition {
  id: string
  name: string
  fromPageId: string
  trigger: string
  toPageId: string
  description: string
}

export interface RequirementDocument {
  schemaVersion: string
  documentType: RequirementDocumentType
  meta: RequirementMeta
  project: RequirementProject
  globalContext: RequirementGlobalContext
  sharedAssets: RequirementSharedAssets
  pages: RequirementPage[]
  flows?: RequirementFlowDefinition[]
  extensions?: RequirementExtensions
}

export interface RequirementValidationResult {
  valid: boolean
  errors: string[]
}

const CURRENT_PROTOCOL_TYPES = new Set<RequirementDocumentType>(['opencode-prd', 'opencode-prd-v1'])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string')
}

function cloneDocument<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function compact<T>(items: Array<T | null>): T[] {
  return items.filter((item): item is T => item !== null)
}

const ROLE_KEYWORDS: Record<
  RequirementFieldSemanticRole,
  readonly string[]
> = {
  genericInput: ['输入', '填写', '录入', 'search', 'keyword', 'query'],
  longText: ['备注', '描述', '说明', '详情', '文本域', '长文本', 'comment', 'remark', 'description', 'detail'],
  enumChoice: ['类型', '状态', '来源', '分类', '枚举', '下拉', '选项', 'option', 'status', 'source', 'category'],
  singleChoice: ['单选', 'radio'],
  multiChoice: ['多选', 'checkbox', '勾选'],
  booleanState: ['开关', '启用', '禁用', '是否', 'switch', 'toggle', 'enable', 'disable'],
  dateValue: ['日期', '时间', 'date', 'time'],
  dateRangeValue: ['日期范围', '时间范围', 'daterange', 'range'],
  numericValue: ['数量', '库存', '评分', '分值', '数值', '排序', 'stock', 'score', 'count', 'qty'],
  displayText: ['名称', '标题', '文案', '文本', '标签', '分类名', '昵称', 'title', 'name', 'label', 'text', 'copy'],
  visualMedia: ['图片', '图像', '封面', '头像', '缩略图', 'banner', 'icon', 'logo', 'image', 'img', 'photo'],
  moneyValue: ['价格', '金额', '会员价', '原价', '售价', '折扣价', 'price', 'amount', 'fee', 'cost', 'money'],
  actionTrigger: ['按钮', '操作', '提交', '保存', '删除', '购买', '支付', '点击', '跳转', 'button', 'action', 'submit', 'buy', 'purchase'],
}

function countMatches(source: string, keywords: readonly string[]): number {
  return keywords.reduce((total, keyword) => total + (source.includes(keyword.toLowerCase()) ? 1 : 0), 0)
}

export function resolveComponentFromSemanticRole(
  semanticRole: RequirementFieldSemanticRole,
): RequirementFieldComponent {
  switch (semanticRole) {
    case 'longText':
      return 'textarea'
    case 'enumChoice':
      return 'select'
    case 'singleChoice':
      return 'radio'
    case 'multiChoice':
      return 'checkbox'
    case 'booleanState':
      return 'switch'
    case 'dateValue':
      return 'date'
    case 'dateRangeValue':
      return 'daterange'
    case 'numericValue':
      return 'number'
    case 'displayText':
      return 'text'
    case 'visualMedia':
      return 'image'
    case 'moneyValue':
      return 'price'
    case 'actionTrigger':
      return 'button'
    default:
      return 'input'
  }
}

function mapComponentToSemanticRole(component?: string): RequirementFieldSemanticRole | undefined {
  switch (component) {
    case 'textarea':
      return 'longText'
    case 'select':
      return 'enumChoice'
    case 'radio':
      return 'singleChoice'
    case 'checkbox':
      return 'multiChoice'
    case 'switch':
      return 'booleanState'
    case 'date':
      return 'dateValue'
    case 'daterange':
      return 'dateRangeValue'
    case 'number':
      return 'numericValue'
    case 'text':
      return 'displayText'
    case 'image':
      return 'visualMedia'
    case 'price':
      return 'moneyValue'
    case 'button':
      return 'actionTrigger'
    case 'input':
      return 'genericInput'
    default:
      return undefined
  }
}

function isSemanticRole(value: string): value is RequirementFieldSemanticRole {
  return [
    'genericInput',
    'longText',
    'enumChoice',
    'singleChoice',
    'multiChoice',
    'booleanState',
    'dateValue',
    'dateRangeValue',
    'numericValue',
    'displayText',
    'visualMedia',
    'moneyValue',
    'actionTrigger',
  ].includes(value)
}

function inferFieldSemanticRole({
  name,
  description,
  format,
  dataType,
  example,
  options,
}: {
  name: string
  description: string
  format?: string
  dataType?: string
  example?: string
  options?: RequirementOptionItem[]
}): RequirementFieldSemanticRole {
  const semanticText = `${name} ${description} ${format || ''} ${dataType || ''} ${example || ''}`.toLowerCase()

  if (Array.isArray(options) && options.length > 0) {
    return 'enumChoice'
  }
  if (format === 'enum') return 'enumChoice'
  if (semanticText.includes('日期范围') || semanticText.includes('时间范围')) return 'dateRangeValue'
  if (semanticText.includes('日期') || semanticText.includes('时间')) return 'dateValue'

  const scoredRoles = (Object.entries(ROLE_KEYWORDS) as Array<
    [RequirementFieldSemanticRole, readonly string[]]
  >)
    .map(([role, keywords]) => ({
      role,
      score: countMatches(semanticText, keywords),
    }))
    .sort((left, right) => right.score - left.score)

  if (scoredRoles[0]?.score > 0) {
    return scoredRoles[0].role
  }

  if (dataType === 'number' || dataType === 'integer' || dataType === 'float') return 'numericValue'
  if (dataType === 'boolean') return 'booleanState'

  return 'genericInput'
}

export function createRequirementId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

function normalizeTargetUsers(value: unknown): RequirementTargetUser[] {
  if (!Array.isArray(value)) return []
  return compact(
    value.map((item) => {
      if (!isRecord(item)) return null
      return {
        id: asString(item.id, createRequirementId('user')),
        name: asString(item.name, '未命名角色'),
      }
    }),
  )
}

function normalizeTerminology(value: unknown): RequirementTerminologyItem[] {
  if (!Array.isArray(value)) return []
  return compact(
    value.map((item) => {
      if (!isRecord(item)) return null
      return {
        term: asString(item.term),
        definition: asString(item.definition),
      }
    }),
  )
}

function normalizeValidationRules(value: unknown): RequirementValidationRule[] {
  if (!Array.isArray(value)) return []
  return compact(
    value.map((item) => {
      if (!isRecord(item)) return null
      const rawValue = item.value
      const normalizedValue =
        typeof rawValue === 'string' || typeof rawValue === 'number' || typeof rawValue === 'boolean'
          ? rawValue
          : ''
      return {
        type: asString(item.type),
        value: normalizedValue,
        message: asString(item.message),
      }
    }),
  )
}

function normalizeOptionItems(value: unknown): RequirementOptionItem[] {
  if (!Array.isArray(value)) return []
  return compact(
    value.map((item) => {
      if (!isRecord(item)) return null
      return {
        label: asString(item.label),
        value: asString(item.value),
      }
    }),
  )
}

function normalizeFieldDefinitions(value: unknown): RequirementFieldDefinition[] {
  if (!Array.isArray(value)) return []
  return compact(
    value.map((item) => {
      if (!isRecord(item)) return null
      const normalizedOptions = normalizeOptionItems(item.options)
      const inferredSemanticRole = inferFieldSemanticRole({
        name: asString(item.name, '未命名字段'),
        description: asString(item.description),
        format: asString(item.format) || undefined,
        dataType: asString(item.dataType, 'string'),
        example: asString(item.example) || undefined,
        options: normalizedOptions,
      })
      const explicitSemanticRole = asString(item.semanticRole)
      const semanticRole =
        (explicitSemanticRole && isSemanticRole(explicitSemanticRole) ? explicitSemanticRole : undefined) ||
        mapComponentToSemanticRole(asString(item.component)) ||
        inferredSemanticRole
      const component = resolveComponentFromSemanticRole(semanticRole)
      return {
        id: asString(item.id, createRequirementId('fld')),
        name: asString(item.name, '未命名字段'),
        dataType: asString(item.dataType, 'string'),
        semanticRole,
        component,
        description: asString(item.description),
        required: Boolean(item.required),
        placeholder: asString(item.placeholder) || undefined,
        defaultValue: item.defaultValue,
        format: asString(item.format) || undefined,
        example: asString(item.example) || undefined,
        validation: normalizeValidationRules(item.validation),
        options: normalizedOptions,
        extensions: isRecord(item.extensions) ? item.extensions : {},
      }
    }),
  )
}

function normalizeOptionSets(value: unknown): RequirementOptionSet[] {
  if (!Array.isArray(value)) return []
  return compact(
    value.map((item) => {
      if (!isRecord(item)) return null
      return {
        id: asString(item.id, createRequirementId('opt')),
        name: asString(item.name, '未命名选项集'),
        items: normalizeOptionItems(item.items),
      }
    }),
  )
}

function normalizeApiHints(value: unknown): RequirementApiHint[] {
  if (!Array.isArray(value)) return []
  return compact(
    value.map((item) => {
      if (!isRecord(item)) return null
      return {
        id: asString(item.id, createRequirementId('api')),
        name: asString(item.name, '未命名接口提示'),
        description: asString(item.description),
      }
    }),
  )
}

function normalizeFieldInstances(value: unknown): RequirementPageFieldInstance[] {
  if (!Array.isArray(value)) return []
  return compact(
    value.map((item) => {
      if (!isRecord(item)) return null
      return {
        id: asString(item.id, createRequirementId('field')),
        fieldRef: asString(item.fieldRef) || undefined,
        label: asString(item.label, '未命名字段'),
        description: asString(item.description),
        required: Boolean(item.required),
        visible: item.visible === undefined ? true : Boolean(item.visible),
        editable: item.editable === undefined ? true : Boolean(item.editable),
        colSpan: typeof item.colSpan === 'number' ? item.colSpan : 1,
        defaultValue: item.defaultValue,
        helpText: asString(item.helpText) || undefined,
        constraints: asStringArray(item.constraints),
        example: asString(item.example) || undefined,
        extensions: isRecord(item.extensions) ? item.extensions : {},
      }
    }),
  )
}

function normalizeActions(value: unknown): RequirementPageAction[] {
  if (!Array.isArray(value)) return []
  return compact(
    value.map((item) => {
      if (!isRecord(item)) return null
      return {
        id: asString(item.id, createRequirementId('action')),
        name: asString(item.name, '未命名动作'),
        type: asString(item.type, 'custom') as RequirementActionType,
        description: asString(item.description),
        constraints: asStringArray(item.constraints),
      }
    }),
  )
}

function normalizeStates(value: unknown): RequirementPageState[] {
  if (!Array.isArray(value)) return []
  return compact(
    value.map((item) => {
      if (!isRecord(item)) return null
      return {
        id: asString(item.id, createRequirementId('state')),
        name: asString(item.name, '未命名状态'),
        description: asString(item.description),
      }
    }),
  )
}

function normalizeRules(value: unknown): RequirementPageRule[] {
  if (!Array.isArray(value)) return []
  return compact(
    value.map((item) => {
      if (!isRecord(item)) return null
      return {
        id: asString(item.id, createRequirementId('rule')),
        name: asString(item.name, '未命名规则'),
        scope: asString(item.scope, 'page'),
        when: asString(item.when),
        then: asString(item.then),
        description: asString(item.description),
        priority: asString(item.priority) || undefined,
      }
    }),
  )
}

function normalizeSections(value: unknown): RequirementPageSection[] {
  if (!Array.isArray(value)) return []
  return compact(
    value.map((item) => {
      if (!isRecord(item)) return null
      const layout = isRecord(item.layout) ? item.layout : {}
      return {
        id: asString(item.id, createRequirementId('section')),
        name: asString(item.name, '未命名区块'),
        type: asString(item.type, 'formSection') as RequirementSectionType,
        description: asString(item.description),
        summary: asString(item.summary) || undefined,
        businessPurpose: asString(item.businessPurpose) || undefined,
        layout: {
          container: asString(layout.container, 'card'),
          columns: typeof layout.columns === 'number' ? layout.columns : 1,
          colGap: typeof layout.colGap === 'number' ? layout.colGap : undefined,
          rowGap: typeof layout.rowGap === 'number' ? layout.rowGap : undefined,
        },
        fields: normalizeFieldInstances(item.fields),
        actions: normalizeActions(item.actions),
        states: normalizeStates(item.states),
        constraints: asStringArray(item.constraints),
        notes: asStringArray(item.notes),
        extensions: isRecord(item.extensions) ? item.extensions : {},
      }
    }),
  )
}

function normalizePages(value: unknown): RequirementPage[] {
  if (!Array.isArray(value)) return []
  return compact(
    value.map((item) => {
      if (!isRecord(item)) return null
      const layout = isRecord(item.layout) ? item.layout : {}
      const sections = normalizeSections(item.sections)
      const sectionOrder =
        Array.isArray(layout.sectionOrder) && layout.sectionOrder.length > 0
          ? layout.sectionOrder.filter((sectionId): sectionId is string => typeof sectionId === 'string')
          : sections.map((section) => section.id)
      const responsive = isRecord(layout.responsive) ? layout.responsive : {}
      return {
        id: asString(item.id, createRequirementId('page')),
        name: asString(item.name, '未命名页面'),
        type: asString(item.type, 'form') as RequirementPageType,
        route: asString(item.route) || undefined,
        description: asString(item.description),
        summary: asString(item.summary) || undefined,
        businessPurpose: asString(item.businessPurpose) || undefined,
        actors: asStringArray(item.actors),
        entryConditions: asStringArray(item.entryConditions),
        layout: {
          template: asString(layout.template, 'twoColumn'),
          pageWidth: asString(layout.pageWidth) || undefined,
          sectionOrder,
          responsive: {
            desktopColumns:
              typeof responsive.desktopColumns === 'number' ? responsive.desktopColumns : undefined,
            mobileColumns:
              typeof responsive.mobileColumns === 'number' ? responsive.mobileColumns : undefined,
          },
        },
        sections,
        actions: normalizeActions(item.actions),
        states: normalizeStates(item.states),
        rules: normalizeRules(item.rules),
        constraints: asStringArray(item.constraints),
        notes: asStringArray(item.notes),
        extensions: isRecord(item.extensions) ? item.extensions : {},
      }
    }),
  )
}

function normalizeFlows(value: unknown): RequirementFlowDefinition[] {
  if (!Array.isArray(value)) return []
  return compact(
    value.map((item) => {
      if (!isRecord(item)) return null
      return {
        id: asString(item.id, createRequirementId('flow')),
        name: asString(item.name, '未命名流程'),
        fromPageId: asString(item.fromPageId),
        trigger: asString(item.trigger),
        toPageId: asString(item.toPageId),
        description: asString(item.description),
      }
    }),
  )
}

export function createDefaultRequirement(): RequirementDocument {
  return {
    schemaVersion: '1.0.0',
    documentType: 'opencode-prd-v1',
    meta: {
      id: createRequirementId('doc'),
      title: '新需求协议',
      status: 'draft',
      language: 'zh-CN',
    },
    project: {
      id: createRequirementId('project'),
      name: '',
      summary: '',
      platforms: [],
      targetUsers: [],
      successMetrics: [],
    },
    globalContext: {
      background: '',
      description: '',
      terminology: [],
      assumptions: [],
      globalConstraints: [],
      outOfScope: [],
    },
    sharedAssets: {
      fieldDefinitions: [],
      optionSets: [],
    },
    pages: [
      {
        id: createRequirementId('page'),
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
      },
    ],
    flows: [],
    extensions: {},
  }
}

export function isRequirementDocumentLike(input: unknown): input is Record<string, unknown> {
  if (!isRecord(input)) return false
  const hasNewRootFields =
    isRecord(input.project) || isRecord(input.globalContext) || Array.isArray(input.pages) || isRecord(input.sharedAssets)
  const looksOldProtocol =
    isRecord(input.page_info) || Array.isArray(input.elements) || isRecord(input.layout_schema) || Array.isArray(input.global_logic)

  return hasNewRootFields && !looksOldProtocol
}

export function normalizeRequirementDocument(input: unknown): RequirementDocument {
  if (!isRequirementDocumentLike(input)) {
    throw new Error('Invalid requirement protocol document')
  }

  const fallback = createDefaultRequirement()
  const value = input as Record<string, unknown>
  const documentType = CURRENT_PROTOCOL_TYPES.has(value.documentType as RequirementDocumentType)
    ? (value.documentType as RequirementDocumentType)
    : 'opencode-prd-v1'
  const meta = isRecord(value.meta) ? value.meta : {}
  const project = isRecord(value.project) ? value.project : {}
  const globalContext = isRecord(value.globalContext) ? value.globalContext : {}
  const sharedAssets = isRecord(value.sharedAssets) ? value.sharedAssets : {}
  const pages = normalizePages(value.pages)

  return {
    schemaVersion: asString(value.schemaVersion, fallback.schemaVersion),
    documentType,
    meta: {
      id: asString(meta.id, fallback.meta.id),
      title: asString(meta.title, fallback.meta.title),
      status: asString(meta.status, fallback.meta.status),
      language: asString(meta.language, fallback.meta.language),
      source: asString(meta.source) || undefined,
      createdAt: asString(meta.createdAt) || undefined,
      updatedAt: asString(meta.updatedAt) || undefined,
      owners: asStringArray(meta.owners),
      tags: asStringArray(meta.tags),
    },
    project: {
      id: asString(project.id, fallback.project.id),
      name: asString(project.name, fallback.project.name),
      summary: asString(project.summary, fallback.project.summary),
      businessGoal: asString(project.businessGoal) || undefined,
      platforms: asStringArray(project.platforms),
      targetUsers: normalizeTargetUsers(project.targetUsers),
      successMetrics: asStringArray(project.successMetrics),
    },
    globalContext: {
      background: asString(globalContext.background, fallback.globalContext.background),
      description: asString(globalContext.description, fallback.globalContext.description),
      terminology: normalizeTerminology(globalContext.terminology),
      assumptions: asStringArray(globalContext.assumptions),
      globalConstraints: asStringArray(globalContext.globalConstraints),
      outOfScope: asStringArray(globalContext.outOfScope),
      scope: asString(globalContext.scope) || undefined,
      businessDescription: asString(globalContext.businessDescription) || undefined,
      uiNotes: asStringArray(globalContext.uiNotes),
      dataNotes: asStringArray(globalContext.dataNotes),
    },
    sharedAssets: {
      fieldDefinitions: normalizeFieldDefinitions(sharedAssets.fieldDefinitions),
      optionSets: normalizeOptionSets(sharedAssets.optionSets),
      apiHints: normalizeApiHints(sharedAssets.apiHints),
    },
    pages: pages.length > 0 ? pages : fallback.pages,
    flows: normalizeFlows(value.flows),
    extensions: isRecord(value.extensions) ? value.extensions : {},
  }
}

export function serializeRequirementDocument(document: RequirementDocument): string {
  return JSON.stringify(document, null, 2)
}

export function validateRequirementDocument(document: RequirementDocument): RequirementValidationResult {
  const errors: string[] = []

  if (!CURRENT_PROTOCOL_TYPES.has(document.documentType)) {
    errors.push('documentType 不合法')
  }
  if (!document.meta.title.trim()) {
    errors.push('meta.title 不能为空')
  }
  if (!document.project.name.trim()) {
    errors.push('project.name 不能为空')
  }
  if (!document.project.summary.trim()) {
    errors.push('project.summary 不能为空')
  }
  if (!document.globalContext.background.trim()) {
    errors.push('globalContext.background 不能为空')
  }
  if (!document.globalContext.description.trim()) {
    errors.push('globalContext.description 不能为空')
  }
  if (document.pages.length === 0) {
    errors.push('pages 至少需要 1 个页面')
  }

  document.pages.forEach((page, pageIndex) => {
    if (!page.name.trim()) {
      errors.push(`pages[${pageIndex}].name 不能为空`)
    }
    if (!page.description.trim()) {
      errors.push(`pages[${pageIndex}].description 不能为空`)
    }
    page.sections.forEach((section, sectionIndex) => {
      if (!section.name.trim()) {
        errors.push(`pages[${pageIndex}].sections[${sectionIndex}].name 不能为空`)
      }
      section.fields.forEach((field, fieldIndex) => {
        if (!field.label.trim()) {
          errors.push(
            `pages[${pageIndex}].sections[${sectionIndex}].fields[${fieldIndex}].label 不能为空`,
          )
        }
      })
    })
  })

  return {
    valid: errors.length === 0,
    errors,
  }
}

export function extractRequirementJsonFromText(text: string): string | null {
  const blockMatch = text.match(/```(?:json|silent-json)\s*([\s\S]*?)```/i)
  if (blockMatch?.[1]) return blockMatch[1].trim()

  const trimmed = text.trim()
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    return trimmed
  }
  return null
}

export function getRequirementPrimaryPage(document: RequirementDocument): RequirementPage | undefined {
  return document.pages[0]
}

export function getRequirementDisplayTitle(document: RequirementDocument): string {
  return document.meta.title || getRequirementPrimaryPage(document)?.name || document.project.name || '未命名需求'
}

export function getRequirementFileStem(document: RequirementDocument): string {
  return getRequirementPrimaryPage(document)?.id || document.project.id || document.meta.id || 'requirement'
}

export function updateRequirementDocument(
  current: RequirementDocument,
  updater: (draft: RequirementDocument) => void,
): RequirementDocument {
  const draft = cloneDocument(current)
  updater(draft)
  return normalizeRequirementDocument(draft)
}
