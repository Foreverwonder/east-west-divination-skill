# 东西方命理占卜大全与起卦流程策略（Agent Skill）

> **纯本地离线 48 项东西方确定性排盘 / 真随机抽牌引擎 × 大模型时代起卦流程策略 × 反拍马屁解盘契约 × 事前封存复盘验证本**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

一句话说清这个仓库解决什么问题：
- **不让大模型“心算”星盘、干支，也不让大模型“凭空抽塔罗牌”**——所有排盘与抽牌全靠内置的 **纯本地离线引擎**（基于开源 MIT 项目 [Brhiza/mingyu](https://github.com/Brhiza/mingyu) `v2.2.2`）确定性算准、密码学真随机抽取。
- **不依赖任何第三方服务器或 API key**——星历表、经纬度、牌库全部随仓库存在本地，哪怕上游删库、服务器关停、甚至断网，照样永久离线可用，**谁也掐不断**。
- **把“大模型时代怎么起卦才准”固化进 Skill 流程**——自动区分「定盘交叉」与「随机不乱叠」，内置「1+1 异构组合」、反拍马屁解盘契约、原盘锁定追问与复盘验证本。

---

## 一、内置 48 项东西方术数一览

完整方法名与用法见 [`references/method-catalog-48.md`](references/method-catalog-48.md)：

| 类别 | 数量 | 核心覆盖 |
|---|---:|---|
| **东方命理与流运** | 11 项 | 八字排盘、八字合盘、四柱反推、紫微斗数、紫微合盘、八字紫微合参、七政四余、奇门终身局、命录、流运运势 |
| **东方事件占卜** | 16 项 | **六爻**、**梅花易数**、**奇门遁甲**、**大六壬**、小六壬、金口诀、太乙神数、皇极经世、周易经文、诸葛神数、牙牌神数、紫微牌、三山灵签/圣筶等 |
| **西方与跨文化星象** | 7 项 | **西洋本命星盘**（NASA/JPL 精度 + USNO/IERS ΔT 表）、西洋合盘、出生范围考时、印度占星、宿曜占星、**人类图**、玛雅历 |
| **西方事件占卜** | 4 项 | **塔罗牌**（78 张韦特，18 种牌阵）、**雷诺曼**（36 张）、**北欧卢恩符文**（24 枚）、**古典卜卦占星（Horary）** |
| **择日、风水、姓名、历法** | 10 项 | 黄历择日、天文历法、八宅、玄空飞星、阳宅风水、五运六气、姓名分析、中文起名、汉字查询、数字能量 |

---

## 二、大模型时代起卦流程策略（核心思想）

完整策略见 [`references/ai-era-strategy.md`](references/ai-era-strategy.md)：

1. **定盘类（看长期底色）→ 鼓励 2～3 套异构交叉验证**
   - 八字、紫微、西洋星盘、人类图基于固定出生时空，输入锁死结果唯一，多坐标系交叉能互相补全盲区。
2. **随机起卦类（问具体一事）→ 严禁全部同时起一遍**
   - 同一件事连摇五种随机卦必然冲突，人类会本能“挑好听的信”，大模型则会强行圆场编出“正反话全占的高级废话”。
   - 正确做法是**单刀直入**（按问题选最趁手的一把尺子），或最多采用 **「1 + 1 异构组合」**：
     - **大势 + 小事**：1 套流年定盘 + 1 次具体占卜；
     - **客观 + 心态**：1 卦六爻/奇门/古典卜卦（看成败与卡点） + 1 次塔罗（看双方心理内耗）。
3. **5 条实操铁律**
   - **问题必须具体**：带时间范围、具体动作、明确主语；
   - **一事只起一次**：代码真随机排盘，追问一律用 `reprompt` / `repromptToken` 锁死原盘，绝不重摇；
   - **反拍马屁契约**：先直说不利信号与风险，盘面冲突直接摊开，最后给 2～3 条现实可执行建议；
   - **事前封存验证本**：用 [`templates/verification-ledger.md`](templates/verification-ledger.md) 记下预判，到期核对真实结果；
   - **反上下文污染与防套话**：严禁中途停顿问“对不对”套反馈；揭牌后**单轮一次性封死交付**，并支持**失忆盲解子代理（Zero-Context Blind Subagent）**先屏蔽提问词与历史对话纯看牌盲断，再逐条核对用户问题。

---

## 三、快速安装与使用

### 环境要求
- 本机安装 **Node.js `>= 22.0.0`**（纯本地运行，零 `npm install`，零外部 API）。
- 如使用 **1909 复古韦特塔罗四选一盲选桌**（生成 `pick.jpg` / `reveal.jpg` 牌桌图），需 Python `3.10+` 与 `Pillow`（`pip install pillow`），零生图额度、100% 离线渲染。

### 作为 Agent Skill 安装（Antigravity / Claude Code / Cursor / Codex 等）
```bash
git clone https://github.com/Foreverwonder/east-west-divination-skill.git
```
将克隆后的目录放到你的全局或项目 Skills 目录（例如 `~/.gemini/config/skills/east-west-divination` 或 `~/.claude/skills/east-west-divination`），新开对话即可一句话触发，例如：
- “帮我摆一桌四选一塔罗，看看我接下来的感情走向。”（先定问题 → 出 1909 复古韦特 4 卡盲选桌 → 你选组 → 失忆盲解子代理单轮一次性封死交付，防套话与上下文污染）
- “我是 YYYY-MM-DD HH:MM 出生在 XX 城市，用八字 + 西洋星盘帮我交叉看看今年事业重心。”
- “起一卦六爻，问下个月谈这个合作能不能顺利签下来。”

### 命令行直接测试（纯离线）
```bash
# 1. 列出全部 48 种术数
node scripts/run-offline.mjs methods

# 2. 查看某个方法的精确 JSON 入参 Schema
node scripts/run-offline.mjs schema tarot
node scripts/run-offline.mjs schema astrolabe

# 3. 1909 复古韦特塔罗四选一盲选桌（零剧透锁定 4 组暗牌 + 渲染牌桌图）
node scripts/pick-a-card.mjs deal --question "我的问题" --spread problemSolving --session session.json --image pick.jpg
node scripts/pick-a-card.mjs reveal --session session.json --group 2 --output result.json --image reveal.jpg

# 4. 常规离线执行（run-offline.mjs 会自动剥离 Windows PowerShell UTF-8 BOM）
node scripts/run-offline.mjs calculate tarot --input-file input.json --output result.json --compact

# 5. 原盘追问（严禁重抽）
node scripts/run-offline.mjs reprompt tarot --result-file result.json --question "那我第一步最该避开什么坑？"
```

---

## 四、目录结构

```text
east-west-divination-skill/
├── SKILL.md                          # Agent Skill 主入口（策略 + 路由 + 解盘契约）
├── README.md                         # 项目说明
├── LICENSE                           # MIT 协议（含上游署名）
├── assets/
│   └── rws-1909/                     # 1909 公版复古韦特塔罗 78 张全彩原图 + deck.json
├── licenses/                         # 离线引擎及全部第三方 MIT 许可原文
├── scripts/
│   ├── mingyu.mjs                    # 纯离线 48 项确定性排盘/真随机抽牌引擎（命语 V2 v2.2.2）
│   ├── run-offline.mjs               # 跨平台离线调用包装器（自动修复 Windows BOM）
│   ├── pick-a-card.mjs               # 四选一密码学盲选锁定与揭牌引擎（防偷换/防重抽）
│   └── render-table.py               # Pillow 离线复古暗夜丝绒金边牌桌渲染器（逆位 180° 倒置）
├── references/
│   ├── ai-era-strategy.md            # 大模型时代起卦流程策略与实证指南
│   ├── longnv-tarot-style.md         # 四选一盲选 + 单轮封死交付与失忆盲解子代理协议
│   ├── method-catalog-48.md          # 48 项东西方术数五大类速查表
│   └── ...                           # 上游 10 份细分领域规则与排障参考
└── templates/
    └── verification-ledger.md        # 事前封存与事后复盘验证本模板
```

## 五、开源致谢与协议

- 本项目以 **MIT License** 开源。
- 内置离线排盘引擎 `scripts/mingyu.mjs` 及 10 份基础术数参考文档源自优秀开源项目 **[Brhiza/mingyu](https://github.com/Brhiza/mingyu)**（`v2.2.2`，MIT License），底层集成 `astronomy-engine`、`caelus`、`tyme4ts` 等开源天文与历法库，相关原始许可均完整保留于 `licenses/` 目录。
- 内置 1909 公版复古韦特塔罗 78 张牌面图像（`assets/rws-1909/`）整理自 MIT 开源仓库 **[metabismuth/tarot-json](https://github.com/metabismuth/tarot-json)**，许可原文保留于 `licenses/RWS-TAROT-JSON-LICENSE`。
- 所有命理与占卜结果仅供传统文化研究、自我反思与决策辅助视角参考，不构成医疗、法律或投资建议。
