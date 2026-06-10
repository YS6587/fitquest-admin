const fs = require('fs');
const { JSDOM } = require('jsdom');

// 读取原型HTML
const htmlPath = 'C:\\Users\\Administrator\\WorkBuddy\\2026-05-11-task-18\\健身场馆游戏化系统-高保真原型.html';
const html = fs.readFileSync(htmlPath, 'utf8');

// 创建jsdom环境
const dom = new JSDOM(html, {
  runScripts: 'dangerously',
  resources: 'usable',
  pretendToBeVisual: true,
  beforeParse(window) {
    // 不加载外部资源
  }
});

const document = dom.window.document;

// 找到AI页面
const aiPage = document.getElementById('page-ai');
if (!aiPage) {
  console.log('ERROR: page-ai not found');
  process.exit(1);
}

// 激活AI页面（模拟显示）
aiPage.classList.add('active');
aiPage.style.display = 'flex';

// 要检查的元素选择器列表
const selectors = [
  '#page-ai',
  '#page-ai .status-bar',
  '#page-ai .status-bar-left',
  '#page-ai .status-bar-right',
  '#page-ai .status-bar-right span',
  '#page-ai div[style*="padding: var(--space-base)"]',
  '#page-ai .ai-tabs',
  '#page-ai .ai-tab',
  '#page-ai .ai-tab.active',
  '#page-ai .ai-container',
  '#page-ai .ai-section.active',
  '#page-ai .ai-card',
  '#page-ai .ai-card-title',
  '#page-ai .template-grid',
  '#page-ai .template-item',
  '#page-ai .template-icon',
  '#page-ai .template-name',
  '#page-ai .form-group',
  '#page-ai .form-label',
  '#page-ai .form-input',
  '#page-ai .form-select',
  '#page-ai .form-textarea',
  '#page-ai .btn.btn-primary.btn-block.btn-lg',
  '#page-ai .upload-area',
  '#page-ai .upload-icon',
  '#page-ai .upload-text',
  '#page-ai .record-area',
  '#page-ai .record-status',
  '#page-ai .analysis-result',
  '#page-ai .analysis-section',
  '#page-ai .analysis-label',
  '#page-ai .analysis-content',
  '#page-ai .score-bar',
  '#page-ai .score-fill',
  '#page-ai .score-text',
  '#page-ai .bottom-nav',
  '#page-ai .nav-item',
  '#page-ai .nav-item.active',
];

const results = [];

for (const sel of selectors) {
  const el = aiPage.querySelector(sel);
  if (!el) {
    results.push({ selector: sel, error: 'NOT FOUND' });
    continue;
  }
  
  const computed = dom.window.getComputedStyle(el);
  const relevantProps = [
    'display', 'flex-direction', 'flex', 'flex-shrink', 'flex-grow',
    'width', 'height', 'min-height', 'max-height',
    'padding', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left',
    'border', 'border-width', 'border-color', 'border-style', 'border-radius',
    'font-size', 'font-weight', 'font-family', 'line-height',
    'color', 'background-color', 'background',
    'text-align', 'align-items', 'justify-content', 'gap',
    'overflow', 'overflow-y', 'position', 'top', 'left',
    'box-sizing', 'resize', 'cursor', 'opacity', 'transform',
    'box-shadow', 'z-index', 'transition',
  ];
  
  const props = {};
  for (const prop of relevantProps) {
    const val = computed.getPropertyValue(prop);
    if (val) props[prop] = val;
  }
  
  // 也记录inline style
  const inlineStyle = el.getAttribute('style') || '';
  
  results.push({
    selector: sel,
    tagName: el.tagName,
    className: el.className,
    inlineStyle: inlineStyle,
    computedStyle: props,
  });
}

// 输出JSON
fs.writeFileSync('prototype-styles.json', JSON.stringify(results, null, 2));
console.log('Done! Output written to prototype-styles.json');
console.log(`Processed ${results.length} selectors`);
