# Bilibili AI 助手插件

一个基于 WXT + Vue 3 开发的 Bilibili 浏览器插件，提供视频内容 AI 分析、思维导图生成和智能问答功能。

## 功能特性

- 🤖 **AI 智能问答**：基于视频内容进行智能对话，解答您对视频的疑问
- 🗺️ **思维导图生成**：自动分析视频内容并生成可视化思维导图
- 📝 **视频总结**：一键获取视频内容的核心摘要
- 🔍 **智能时间点跳转**：从问答内容直接跳转到视频对应时间点
- 💾 **本地数据存储**：保存您的对话历史和设置


## 效果演示

![](./doc/1.png "插件效果演示")
![](./doc/2.png "插件效果演示")
![](./doc/3.png "插件效果演示") 
![](./doc/4.png "插件效果演示")


## 安装

- **Chrome**：[Bilibili AI Chrome 插件](https://chromewebstore.google.com/detail/bilibili-ai/jcklggahkmngcnfakpmadejmajobjjeg)

## 技术栈

- **前端框架**：Vue 3 + TypeScript
- **UI 组件库**：Element Plus
- **浏览器扩展框架**：WXT
- **AI 模型**：GLM-4（智谱 AI）
- **思维导图**：markmap
- **存储**：浏览器本地存储

## 安装指南

### 开发环境准备

1. 确保您的 Node.js 版本 >= 20.0.0
2. 克隆本仓库
3. 安装依赖

```bash
npm install
```

### 开发模式运行

```bash
# Chrome 开发模式
npm run dev

# Firefox 开发模式
npm run dev:firefox
```

### 构建扩展包

```bash
# 构建 Chrome 扩展
npm run build

# 构建 Firefox 扩展
npm run build:firefox

# 生成发布用的压缩包
npm run zip
```

### 浏览器加载扩展

1. 构建完成后，扩展文件将生成在 `.output` 目录下
2. 打开浏览器的扩展管理页面（Chrome: `chrome://extensions/`, Firefox: `about:addons`）
3. 开启「开发者模式」
4. 点击「加载已解压的扩展程序」或「临时加载附加组件」
5. 选择 `.output/chrome-mv3-dev` 或 `.output/firefox-mv3-dev` 目录

## 使用说明

### 1. 配置 AI 密钥

首次使用前，需要配置智谱 AI 的 API Key：

1. 点击插件图标，打开侧边栏
2. 进入设置页面
3. 输入您的智谱 AI API Key（您可以在 [智谱 AI 开放平台](https://open.bigmodel.cn/) 获取）
4. 保存设置

### 2. 智能问答功能

1. 打开任意 Bilibili 视频页面
2. 点击插件图标打开侧边栏
3. 在输入框中输入您的问题，例如："视频主要讲了什么内容？"
4. 点击发送按钮或按 Enter 键
5. 等待 AI 生成回答

### 3. 思维导图功能

1. 在视频页面打开插件侧边栏
2. 点击「生成思维导图」按钮
3. 等待 AI 分析视频内容并生成思维导图
4. 可以使用工具栏上的按钮进行放大、缩小、编辑或下载思维导图

### 4. 视频总结

1. 在视频页面打开插件侧边栏
2. 点击「生成总结」按钮
3. 等待 AI 分析视频内容并生成总结

## 项目结构

```
├── entrypoints/       # 扩展入口文件
│   ├── background.ts  # 后台脚本
│   ├── content/       # 内容脚本
│   ├── options/       # 选项页面
│   └── sidepanel/     # 侧边栏页面
├── components/        # Vue 组件
│   ├── Chat.vue       # 聊天组件
│   ├── Markmap.vue    # 思维导图组件
│   ├── Seting.vue     # 设置组件
│   └── Subtitle.vue   # 字幕组件
├── api/               # API 调用
│   ├── bilibili.ts    # Bilibili 相关接口
│   ├── request.ts     # 请求封装
│   └── zhipuAI.ts     # 智谱AI接口
├── hooks/             # 自定义 hooks
├── utils/             # 工具函数
└── type/              # TypeScript 类型定义
```

## 开发指南

### 代码规范

- 使用 TypeScript 进行类型检查
- 组件命名遵循 PascalCase 规范
- 函数和变量命名遵循 camelCase 规范
- 使用 ESLint 进行代码风格检查

## 注意事项

1. 本插件需要访问 Bilibili 视频信息和字幕，因此需要登录 Bilibili 账号
2. 使用 AI 功能需要消耗智谱 AI 的 API 调用额度
3. 思维导图和总结的质量取决于视频内容的清晰度和完整性
4. 插件仅在 Bilibili 视频页面生效

## ⚠️ 免责声明

本项目仅供学习和研究目的，不得用于任何商业活动。用户在使用本项目时应遵守所在地区的法律法规，对于违法使用所导致的后果，本项目及作者不承担任何责任。

本项目可能存在未知的缺陷和风险（包括但不限于设备损坏和账号封禁等），使用者应自行承担使用本项目所产生的所有风险及责任。 作者不保证本项目的准确性、完整性、及时性、可靠性，也不承担任何因使用本项目而产生的任何损失或损害责任。

使用本项目即表示您已阅读并同意本免责声明的全部内容。如果您对上述声明有任何疑问或不同意，请不要使用本项目的代码和功能。如果您使用了本项目的代码和功能，则视为您已完全理解并接受上述免责声明，并自愿承担使用本项目的一切风险和后果。

本项目的知识产权归开发者所有。本项目受到著作权法和国际著作权条约以及其他知识产权法律和条约的保护。用户在遵守本声明及相关法律法规的前提下，可以下载和使用本项目。

关于本项目的最终解释权归开发者所有。开发者保留随时更改或更新本免责声明的权利。

## 公众号

- 关注公众号获取插件更新最新更新情况

![公众号](./doc/qrcode.png "公众号")

- 作者邮箱：<1875922889@qq.com>

## 贡献

欢迎提交 Issue 和 Pull Request 来帮助改进这个项目！

## 另一个 AI 学习项目（React + TS + plasmo）

- AMZAI——亚马逊运营助理浏览器插件：[AMZAI](https://github.com/liangdiyuan/AMZAIBrowserPlugin)

![GIF演示](./doc/2024.gif "GIF Title")

<video controls>
  <source src="./doc/2024.mp4" type="video/mp4"></source>
</video>
