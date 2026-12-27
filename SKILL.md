---
name: east-west-divination
license: MIT
description: 东西方命理占卜大全与大模型时代起卦流程策略 Agent Skill。内置纯本地离线 48 项东西方术数引擎（八字/紫微/六爻/奇门/大六壬/梅花/西洋星盘/古典卜卦/塔罗/雷诺曼/卢恩/人类图/印占等，基于命语 V2 MIT），配套「定盘可交叉、随机不乱叠」选法路由、1+1 异构组合、反拍马屁解盘契约、原盘锁定追问与复盘验证账本。每当用户要求东西方占卜、起卦、抽塔罗/雷诺曼/卢恩、排星盘/八字/紫微/人类图、咨询大模型时代如何起卦或要求复盘验证时激活。
metadata:
  author: Foreverwonder
  upstream: https://github.com/Brhiza/mingyu (v2.2.2, MIT)
  repository: https://github.com/Foreverwonder/east-west-divination-skill
---

# 东西方命理占卜大全与起卦流程策略

本技能将 **纯本地离线 48 项东西方确定性排盘/真随机抽牌引擎** 与 **大模型时代起卦流程策略** 融为一体。核心铁律：**程序算盘、代码真随机、AI 只做客观解盘与人话翻译；严禁大模型心算星历、干支或凭空“脑补抽牌”。**

## 一、运行前提与纯离线优先原则

1. **只走纯本地离线脚本**：优先通过本技能目录下的 `scripts/run-offline.mjs`（自动处理 Windows UTF-8 BOM 与编码问题）调用同目录的 `scripts/mingyu.mjs`；需要本机 Node.js `>=22.0.0`，不依赖任何外部服务器或 API key。
2. **先查再算，不猜字段**：
   - 查全部 48 项方法：`node scripts/run-offline.mjs methods`
   - 查具体入参 Schema：`node scripts/run-offline.mjs schema <方法名>`
   - 执行计算（推荐紧凑输出并落盘）：`node scripts/run-offline.mjs calculate <方法名> --input-file <input.json> --output <result.json> --compact`
   - 同盘追问（严禁重摇）：`node scripts/run-offline.mjs reprompt <方法名> --result-file <result.json> --question "新问题"`

## 二、大模型时代起卦流程策略（每次执行必走 5 步）

详细原理见 [大模型时代起卦策略与验证手册](references/ai-era-strategy.md)，全部 48 项清单见 [48 项东西方术数速查表](references/method-catalog-48.md)。

### 第 1 步：问题塑形与必要信息核对（信息不全必须停顿确认）
- **问具体事**：引导把宽泛问题收束为**带时间范围 + 具体动作 + 主语**的问题（例如把“我运势怎么样”收束为“如果下个月主动提涨薪，未来 3 个月谈成的把握和阻力在哪？”）。
- **⛔ 阻塞确认**：缺出生年月日时、出生地点/经纬度、性别、合盘双方信息或线下手工摇卦/抽牌记录时，**必须先停下来问用户确认**，严禁自行猜测或静默补全。
- **💬 非关键默认值**：牌阵（默认三牌时间流）、正逆位模式、流派口径等可先给默认值，告知用户可回“默认”。

### 第 2 步：按问题性质选尺子（定盘可交叉，随机不乱叠）
- **看长期底色 / 大运流年 / 人生方向 / 伴侣合盘（定盘类）**：
  - 允许并鼓励 **2～3 套异构定盘交叉验证**（如 `bazi` + `ziwei` 或 `bazi` + `astrolabe` / `human-design`）。因为出生信息锁死，同输入永远同盘，多坐标系交叉能看清“大势与内在驱动力”。
- **问一件具体事（随机起卦 / 即时起盘类）**：
  - **严禁同一件事把六爻、塔罗、雷诺曼、卢恩、奇门全起一遍！**（多套随机卦必出冲突，大模型极易强行圆场制造“高级废话”）。
  - **单刀直入选最趁手的一把尺子**：
    - 客观成败、细节动变、应期节点 → `liuyao`（六爻）或 `horary`（古典卜卦占星）
    - 局势博弈、对手盘、策略与方位 → `qimen`（奇门遁甲）或 `liuren`（大六壬）
    - 人心、情感纠结、潜意识盲区、自我梳理 → `tarot`（塔罗）
    - 日常小事直白落地结果 → `lenormand`（雷诺曼）或 `runes`（卢恩符文）
  - **最多允许「1 + 1 异构组合」**（仅当用户需要更立体视角时）：
    - **大势 + 小事**：1 套流年定盘（看季节） + 1 次事件占卜（看今天天气）
    - **客观 + 心态**：1 卦 `liuyao`/`qimen`/`horary`（看客观成败与卡点） + 1 次 `tarot`（看双方真实心态与内耗点）

### 第 3 步：真随机 / 确定性离线排盘（一事只起一次）
- 常规术数：调用 `scripts/run-offline.mjs calculate ... --output <result.json> --compact`。
- **塔罗默认升级为「1909 复古韦特四选一盲选桌 + 单轮封死交付 + 失忆盲解协议」**（详见 [盲选桌与失忆盲解协议](references/longnv-tarot-style.md)）：
  1. **必须先定问题再发牌**，严禁问题未定先发牌桌；运行 `node scripts/pick-a-card.mjs deal --question "..." --spread problemSolving --session <s.json> --image <pick.jpg>` 离线锁死 4 组暗牌并渲染 `pick.jpg`（绝不泄露暗牌），展示牌桌请用户凭直觉四选一；
  2. 用户报出组号（`01–04`）后，运行 `node scripts/pick-a-card.mjs reveal --session <s.json> --group <1-4> --output <result.json> --image <reveal.jpg>` 只揭开所选组（逆位自动 180° 倒置）；
  3. **严禁中途停顿套话（废除“先问对不对再继续”）**：揭牌后必须在**同一轮一次性封死交付**「现状能量对照（验牌）+ 完整解读 + 风险盲区 + 建议」，让用户事后自己打分，防止顺杆爬冷读；
  4. **失忆盲解隔离（Zero-Context Blind Subagent）**：为彻底断掉大模型偷看提问诱导词与历史上下文倒推答案，塔罗/六爻/星盘在需要盲验画像（如性格/MBTI/现状）时，**优先启动零历史上下文的独立子代理**（只传原始牌面/盘面 + 粗粒度大类标签，屏蔽具体提问词与对话背景），原样保留其盲解输出后，再逐条对齐用户的具体问题。
- **绝对铁律**：随机抽牌、摇卦、求签**只执行一次**；绝不因结果不合心意或脚本误操作自动重试。后续追问一律通过 `--result-file` 或 `repromptToken` 沿用原盘。

### 第 4 步：反拍马屁客观解盘契约（交付给用户）
输出解读必须遵守以下硬边界（同时按需参考对应领域的 `references/*.md`）：
0. **单轮封死、反冷读套话**：绝不在揭牌/排盘后先抛“验牌对不对”停顿等用户回话再补结局；如启用了失忆盲解子代理，**必须原样保留盲解原文**，严禁事后篡改圆场。
1. **结论先行、说人话**：首段直接回答用户的核心问题，不用晦涩黑话堆砌。
2. **先讲风险、不强行圆场**：禁止当“老好人”只报喜不报忧。盘面里的不利信号、阻力点、时间延迟必须直说；如果存在正反冲突信号（尤其是交叉验证时），**直接把冲突并列摊开**，绝不强行编成模棱两可的废话。
3. **证据可查、严禁篡改**：所有星体度数、宫位、相位、爻位、正逆位、格局必须 100% 忠于工具返回值，缺失字段直标「未计算/缺口」。
4. **落地行动建议**：结尾固定给出 **2～3 条具体可执行的现实行动建议**（能做什么、该避什么坑），不做宿命论恐吓；涉及医疗、法律、高风险投资等现实重大决策时，明确提示仅为传统文化/符号视角参考并建议咨询专业人士。

### 第 5 步：可选事前封存与复盘验证闭环
- 如果用户希望积累个人命中率样本，建议将本次「提问时间、原始问题、方法与盘面摘要、核心可证伪预判、预计验证日期」按 [复盘验证账本模板](templates/verification-ledger.md) 记入本地复盘文档，到期核对真实结果，逐步找出最契合自己的术数与提问方式。

## 三、按需读取的参考资料索引

无关参考不要一次性全读，按当前任务按需查阅：
- [大模型时代起卦策略与验证手册](references/ai-era-strategy.md)：定盘交叉 vs 随机不乱叠、1+1 组合、反巴纳姆与失忆盲解隔离
- [1909 韦特塔罗盲选桌与失忆盲解协议](references/longnv-tarot-style.md)：先定问题再发牌、单轮一次性封死交付、零上下文盲解子代理
- [48 项东西方术数速查表](references/method-catalog-48.md)：五大分类、CLI 方法名与适用场景
- [上游方法路由](references/routing.md) / [常见故障与排障](references/FAQ.md)
- [出生盘与星盘边界](references/birth-and-astrology.md) / [考时与时间校准](references/time-calibration.md)
- [事件占卜边界](references/event-divination.md) / [即时盘与历法工具](references/reference-tools.md)
- [命理场景解读](references/scenario-natal.md) / [占卜择日风水](references/scenario-divination.md) / [姓名与起名](references/scenario-naming.md) / [通用解读与证据规范](references/interpretation.md)
