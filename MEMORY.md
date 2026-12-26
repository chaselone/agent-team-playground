# MEMORY.md — 新会话从这里开始

> 这是本仓库的记忆入口。开始工作前只读这一页，**不要**去翻 Issue 和 PR 的历史。
> 一页纸原则：本文件不超过 100 行。细节放 `docs/`，需要时再点进去。

## 一句话

多 Agent 协作实验仓库：**豆包当项目经理兼审核并执行合并，WorkBuddy 执行，人类只审成果**。
三个角色之间不直接对话，全部通过 Issue / 分支 / PR / CI 交接。

**仓库**：`https://github.com/chaselone/agent-team-playground`（public，main 有分支保护）

## 角色

| 角色 | 谁 | 职责 | 不能做 |
|---|---|---|---|
| 项目经理 | 豆包 | 拆任务、建 Issue、排依赖、跟踪状态、执行合并 | 不写业务代码、不绕过审核 |
| 执行 | WorkBuddy | 认领、开分支、写代码与测试、开 PR、按意见返工 | 不扩范围、不改规则文件、不合并 |
| 审核 | 豆包 | 按验收标准逐条核对、发 `VERDICT` 结论 | 不因风格偏好打回、不口头通过 |
| 审成果 | 人类 | 看结论和证据、拍板风险 | **不做任何流程操作**：不合并、不打标、不跑命令 |

规则全文见 `AGENTS.md`。

## 新会话第一件事（按角色）

| 你是谁 | 起来先做什么 |
|---|---|
| 项目经理 | `gh issue list --label "status:ready"` → 空的就自己拆新任务；再看 `status:blocked` 的卡点 |
| 执行 | `gh issue list --label "status:ready"` 取一个，没有就停下等派活，别自己造需求 |
| 审核 | `gh pr list --state open` → 有就按 `AGENTS.md` 第 7 条审，没有就待命 |
| 人类 | 什么都不用做。想看进展就问一句，或直接看 Issue 标签 |

起床动作之前先跑一次 `npm test`，确认基线是 18 通过、没有红。

## 当前状态（2026-12-26 最后一次更新）

- `main` 上 7 条提交，测试 **26 个**全通过，分支保护已开启（必须 PR + 三项检查 + 管理员不可绕过）
- 已完成：#1 `excerpt` 截断、#3 `slugify` 支持中文、#5 自定义分隔符、#6 NFD 归一化、#8 记忆入口、#15 `maxLength` 按边界截断
- 进行中：无。后备池：空

## 环境与凭证

| 谁 | 在哪跑 | 有没有仓库写权限 | 凭证怎么来 |
|---|---|---|---|
| 豆包 | 云端 Linux，装了 `gh` 且已登录 `chaselone` | 有（`repo` + `workflow`） | gh OAuth，无需额外配置 |
| WorkBuddy | 自己的云沙箱，有 Node 和 git，**需要开外网** | 有，但**只能走命令行**，连接器只读 | 人类临时给的细粒度 token，放 `$GH_TOKEN` |
| 人类 | 手机 / 桌面 | 全部 | 自己的账号 |

- WorkBuddy 的接入提示词在 `prompts/workbuddy-执行提示词.md`，派活时连提示词一起给它
- token 只对这一个仓库有效（Contents / Issues / Pull requests 读写），有效期 90 天，由人类保管和更换
- 沙箱不对外网时 `git clone` 会直接失败 —— 这是最先要排除的原因，不是权限问题

## 已解决的阻塞：WorkBuddy 的写权限

**症状**：连接器的所有写操作返回 `403 Resource not accessible by integration`。

**原因**：写请求走的是连接器自带的只读 App 身份，用户自建的细粒度 token 从未被用上。

**解法（已跑通）**：**别用连接器写，改走命令行。**

1. `git clone https://github.com/<owner>/<repo>.git`
2. 推送：`git remote set-url origin https://$GH_TOKEN@github.com/<owner>/<repo>.git` → `git push` → **推完还原 remote 地址**
3. 开 PR / 改标签 / 发评论：`curl -H "Authorization: Bearer $GH_TOKEN"` 调 REST API

**关键细节**：`bearer` 只适用于 REST API。git push 用 bearer 会**静默失败**（本地提交成功、远端没有），
必须用 URL 带 token 的 Basic 方式。详见 `docs/pitfalls.md` 第 8 条。

**历史记录**：#5 是在解法落地前由豆包代推的，那条提交带 `Applied-by`。
**判断某条提交是不是 Agent 自己推的，唯一标准是有没有 `Applied-by`。**

## Agent 间直达通道（2026-12-26 已验证）

WorkBuddy 能进**自循环**：自己轮询、自己领活、自己交卷、自己读审核结论返工，人类不用在中间传话。

- 通信只走 GitHub：**标签表示状态，Issue 评论承载指令和结论**
- 审核结论首行固定写 `VERDICT: APPROVED` 或 `VERDICT: CHANGES`，它靠这个字符串决定下一步
- 认领时必须**删掉 `status:ready`**，否则同一任务会被反复领
- 自循环有时限（约 40 分钟一轮），到点要重新发一次启动指令
- 启动指令全文：`prompts/workbuddy-自循环指令.md`，发之前只需替换 token
- 实测节奏：下结论 → 它 2 分钟交返工版本；审核方 3 分钟后复核完成

## 阅读索引

| 想知道 | 读哪 |
|---|---|
| 协作规则、状态机、审核标准 | `AGENTS.md` |
| 技术决策与被推翻的决定 | `DECISIONS.md` |
| 踩过的坑、现象与正确做法 | `docs/pitfalls.md` |
| 某一天发生了什么 | `docs/journal/YYYY-MM-DD.md` |
| 代码怎么用 | `README.md` |

## 维护规则

每次会话结束，只做三件事：

1. 在 `docs/journal/YYYY-MM-DD.md` 追加一段：做了什么、卡在哪、下次从哪继续
2. 只更新本页的「当前状态」和「已解决的阻塞」两节，其余不动
3. **不要把完整对话粘进来**。只写结论、证据位置（Issue/PR 编号）、以及下次要用的那几句话

新会话的启动顺序固定为：`MEMORY.md` → 需要的分片 → 对应 Issue。
不按这个顺序读，会重复已经解决过的问题。
