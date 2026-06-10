# tools/ — 工具脚本

本目录存放 FitQuest 项目的辅助工具脚本。

---

## 📂 文件列表

| 文件 | 说明 | 用途 |
|------|------|------|
| [extract-prototype-styles.js](./extract-prototype-styles.js) | 从原型 HTML 中提取 CSS 样式代码的脚本 | 将 `docs/design/` 下的原型 HTML 中的内联样式提取为独立 CSS，便于复用到实际前端项目 |

---

## 🔧 使用方法

### 提取原型样式

```bash
node tools/extract-prototype-styles.js
```

脚本会读取原型 HTML 文件，提取其中的 CSS 样式并输出到指定目录（具体输出路径见脚本内配置）。

---

## 🔗 快速导航

- 回 [项目根目录](../START.md) — 快速启动指南
- 原型文件：[`docs/design/`](../docs/design/) — 高保真原型和交互原型 HTML

---

*最后更新：2026-05-29*
