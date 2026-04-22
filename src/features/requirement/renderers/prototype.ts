import type {
  RequirementDocument,
  RequirementFieldDefinition,
  RequirementPage,
  RequirementPageAction,
  RequirementPageFieldInstance,
  RequirementPageSection,
} from '../protocol'

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function findFieldDefinition(requirement: RequirementDocument, field: RequirementPageFieldInstance): RequirementFieldDefinition | undefined {
  if (!field.fieldRef) return undefined
  return requirement.sharedAssets.fieldDefinitions.find((item) => item.id === field.fieldRef)
}

function renderField(requirement: RequirementDocument, field: RequirementPageFieldInstance): string {
  const definition = findFieldDefinition(requirement, field)
  const component = definition?.component || 'input'
  const placeholder = escapeHtml(field.helpText || definition?.placeholder || '')
  const label = escapeHtml(field.label || definition?.name || '未命名字段')
  const description = escapeHtml(field.description || definition?.description || '')
  const requiredMark = field.required ? '<span class="req">*</span>' : ''
  const options = definition?.options || []
  const example = escapeHtml(field.example || definition?.example || '')

  let control = ''
  switch (component) {
    case 'image':
      control = `<div class="display-image">${example || label}</div>`
      break
    case 'text':
      control = `<div class="display-text">${example || label}</div>`
      break
    case 'price':
      control = `<div class="display-price">${example || '￥99.00'}</div>`
      break
    case 'button':
      control = `<button type="button" class="display-button">${label}</button>`
      break
    case 'textarea':
      control = `<textarea placeholder="${placeholder}" rows="4"></textarea>`
      break
    case 'select':
      control = `<select><option>请选择</option>${options
        .map((option) => `<option>${escapeHtml(option.label)}</option>`)
        .join('')}</select>`
      break
    case 'radio':
      control = `<div class="choice-group">${options
        .map((option) => `<label><input type="radio" name="${escapeHtml(field.id)}" />${escapeHtml(option.label)}</label>`)
        .join('')}</div>`
      break
    case 'checkbox':
      control = `<div class="choice-group">${options
        .map((option) => `<label><input type="checkbox" />${escapeHtml(option.label)}</label>`)
        .join('')}</div>`
      break
    case 'switch':
      control =
        '<label class="switch"><input type="checkbox" /><span class="switch-slider"></span><span class="switch-label">开关</span></label>'
      break
    case 'date':
      control = '<input type="date" />'
      break
    case 'daterange':
      control =
        '<div class="date-range"><input type="date" /><span class="range-sep">至</span><input type="date" /></div>'
      break
    case 'number':
      control = `<input type="number" placeholder="${placeholder}" />`
      break
    default:
      control = `<input type="text" placeholder="${placeholder}" />`
      break
  }

  return `
    <div class="field" style="grid-column: span ${Math.max(field.colSpan || 1, 1)};">
      <label>${label}${requiredMark}</label>
      ${control}
      ${description ? `<p class="field-desc">${description}</p>` : ''}
      ${field.constraints && field.constraints.length > 0 ? `<p class="field-hint">${escapeHtml(field.constraints.join('；'))}</p>` : ''}
    </div>
  `
}

function renderSection(requirement: RequirementDocument, section: RequirementPageSection): string {
  const columns = Math.max(section.layout.columns || 1, 1)
  return `
    <section class="section">
      <div class="section-header">
        <div>
          <h3>${escapeHtml(section.name)}</h3>
          <p>${escapeHtml(section.description || '')}</p>
        </div>
        <span class="section-tag">${escapeHtml(section.type)}</span>
      </div>
      <div class="field-grid columns-${Math.min(columns, 3)}">
        ${section.fields.filter((field) => field.visible !== false).map((field) => renderField(requirement, field)).join('')}
      </div>
      ${
        section.constraints && section.constraints.length > 0
          ? `<div class="section-notes"><strong>区块限制：</strong>${escapeHtml(section.constraints.join('；'))}</div>`
          : ''
      }
    </section>
  `
}

function renderActions(actions: RequirementPageAction[]): string {
  if (actions.length === 0) return ''
  return `
    <div class="action-bar">
      ${actions
        .map((action) => {
          const className = action.type === 'submit' ? 'primary' : 'secondary'
          return `<button class="${className}">${escapeHtml(action.name)}</button>`
        })
        .join('')}
    </div>
  `
}

function renderPage(requirement: RequirementDocument, page: RequirementPage): string {
  const stateSummary = (page.states || []).map((state) => state.name).join('、')
  const ruleSummary = (page.rules || []).map((rule) => rule.name).join('、')
  const notes = [stateSummary ? `状态：${stateSummary}` : '', ruleSummary ? `规则：${ruleSummary}` : '']
    .filter(Boolean)
    .join(' ｜ ')

  return `
    <div class="page-shell">
      <header class="page-header">
        <div>
          <p class="eyebrow">${escapeHtml(requirement.project.name)}</p>
          <h1>${escapeHtml(page.name)}</h1>
          <p class="page-desc">${escapeHtml(page.description || '')}</p>
        </div>
        <div class="page-meta">
          <span>类型：${escapeHtml(page.type)}</span>
          <span>路由：${escapeHtml(page.route || '-')}</span>
        </div>
      </header>

      ${notes ? `<div class="page-banner">${escapeHtml(notes)}</div>` : ''}

      <main class="page-content">
        ${page.sections.map((section) => renderSection(requirement, section)).join('')}
      </main>

      ${renderActions(page.actions || [])}
    </div>
  `
}

function getStyles(): string {
  return `
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
      background:
        radial-gradient(circle at top left, rgba(27, 84, 231, 0.08), transparent 30%),
        linear-gradient(180deg, #f4f7fb 0%, #eef2f7 100%);
      color: #172033;
    }
    .preview-root {
      padding: 32px 20px 48px;
    }
    .page-shell {
      max-width: 1120px;
      margin: 0 auto;
      background: rgba(255, 255, 255, 0.92);
      border: 1px solid rgba(15, 23, 42, 0.08);
      border-radius: 28px;
      box-shadow: 0 24px 80px rgba(15, 23, 42, 0.08);
      overflow: hidden;
      backdrop-filter: blur(14px);
    }
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
      padding: 28px 32px 20px;
      background: linear-gradient(135deg, #ffffff 0%, #f7fafd 100%);
      border-bottom: 1px solid rgba(15, 23, 42, 0.08);
    }
    .eyebrow {
      margin: 0 0 10px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #0f6fff;
    }
    h1 {
      margin: 0;
      font-size: 30px;
      line-height: 1.2;
    }
    .page-desc {
      margin: 12px 0 0;
      font-size: 14px;
      line-height: 1.7;
      color: #52607a;
      max-width: 720px;
    }
    .page-meta {
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 12px;
      color: #68758d;
      text-align: right;
      white-space: nowrap;
    }
    .page-banner {
      padding: 12px 32px;
      background: #edf5ff;
      color: #2457a6;
      font-size: 13px;
      border-bottom: 1px solid rgba(36, 87, 166, 0.12);
    }
    .page-content {
      display: flex;
      flex-direction: column;
      gap: 18px;
      padding: 24px 24px 0;
    }
    .section {
      padding: 22px;
      border-radius: 22px;
      background: #ffffff;
      border: 1px solid rgba(15, 23, 42, 0.08);
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.04);
    }
    .section-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 18px;
    }
    .section-header h3 {
      margin: 0;
      font-size: 18px;
      line-height: 1.2;
    }
    .section-header p {
      margin: 8px 0 0;
      font-size: 13px;
      line-height: 1.7;
      color: #6b7890;
    }
    .section-tag {
      flex-shrink: 0;
      padding: 6px 10px;
      border-radius: 999px;
      background: #f2f7ff;
      color: #3f67b1;
      font-size: 11px;
      font-weight: 600;
    }
    .field-grid {
      display: grid;
      gap: 16px;
    }
    .field-grid.columns-1 { grid-template-columns: 1fr; }
    .field-grid.columns-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .field-grid.columns-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .field label {
      display: block;
      margin-bottom: 8px;
      font-size: 13px;
      font-weight: 600;
      color: #25324a;
    }
    .field .req {
      color: #dc2626;
      margin-left: 4px;
    }
    .field input,
    .field textarea,
    .field select {
      width: 100%;
      border-radius: 14px;
      border: 1px solid #d6dfeb;
      background: #f8fbff;
      padding: 12px 14px;
      font: inherit;
      color: #1f2937;
      outline: none;
    }
    .display-text,
    .display-price,
    .display-image,
    .display-button {
      width: 100%;
      border-radius: 14px;
      border: 1px solid #d6dfeb;
      background: #f8fbff;
      padding: 12px 14px;
      font: inherit;
      color: #1f2937;
    }
    .display-image {
      min-height: 120px;
      display: flex;
      align-items: center;
      justify-content: center;
      background:
        linear-gradient(135deg, rgba(15, 111, 255, 0.08), rgba(15, 111, 255, 0.02)),
        linear-gradient(180deg, #f8fbff 0%, #eef4fb 100%);
      color: #4d6282;
    }
    .display-price {
      font-size: 20px;
      font-weight: 700;
      color: #d9480f;
      background: #fff7ed;
      border-color: #fed7aa;
    }
    .display-button {
      border: 0;
      background: linear-gradient(135deg, #0f6fff 0%, #3b82f6 100%);
      color: #fff;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 10px 24px rgba(15, 111, 255, 0.18);
    }
    .field textarea {
      resize: vertical;
      min-height: 104px;
    }
    .field-desc,
    .field-hint {
      margin: 8px 0 0;
      font-size: 12px;
      line-height: 1.6;
    }
    .field-desc { color: #66758f; }
    .field-hint { color: #8f4b16; }
    .choice-group,
    .date-range {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
    }
    .choice-group label,
    .switch {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin: 0;
      font-size: 13px;
      font-weight: 500;
      color: #334155;
    }
    .switch input {
      display: none;
    }
    .switch-slider {
      width: 38px;
      height: 22px;
      border-radius: 999px;
      background: #c7d2e5;
      position: relative;
      display: inline-block;
    }
    .switch-slider::after {
      content: '';
      width: 16px;
      height: 16px;
      border-radius: 999px;
      background: white;
      position: absolute;
      top: 3px;
      left: 3px;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.16);
    }
    .range-sep {
      font-size: 13px;
      color: #52607a;
    }
    .section-notes {
      margin-top: 16px;
      padding: 12px 14px;
      border-radius: 14px;
      background: #fff8ef;
      color: #8a5b17;
      font-size: 12px;
      line-height: 1.7;
    }
    .action-bar {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 22px 24px 28px;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, #fbfdff 30%);
    }
    .action-bar button {
      border: 0;
      border-radius: 999px;
      padding: 12px 20px;
      font: inherit;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    .action-bar .primary {
      background: linear-gradient(135deg, #0f6fff 0%, #3b82f6 100%);
      color: #fff;
      box-shadow: 0 10px 24px rgba(15, 111, 255, 0.24);
    }
    .action-bar .secondary {
      background: #eef3fa;
      color: #243042;
    }
    @media (max-width: 900px) {
      .page-header {
        flex-direction: column;
      }
      .page-meta {
        text-align: left;
      }
      .field-grid.columns-2,
      .field-grid.columns-3 {
        grid-template-columns: 1fr;
      }
      .preview-root {
        padding: 18px 10px 28px;
      }
      .page-shell {
        border-radius: 20px;
      }
      .page-header,
      .page-banner,
      .action-bar {
        padding-left: 18px;
        padding-right: 18px;
      }
      .page-content {
        padding: 18px 18px 0;
      }
      .section {
        padding: 18px;
        border-radius: 18px;
      }
    }
  `
}

export function generateRequirementPrototypeHTML(requirement: RequirementDocument): string {
  const page = requirement.pages[0]
  if (!page) {
    return '<!DOCTYPE html><html lang="zh-CN"><body><p>暂无页面可预览</p></body></html>'
  }

  return `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(page.name)}</title>
    <style>${getStyles()}</style>
  </head>
  <body>
    <div class="preview-root">
      ${renderPage(requirement, page)}
    </div>
  </body>
</html>`
}
