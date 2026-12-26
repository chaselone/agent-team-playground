# agent-team-playground

一个用来跑通「多 Agent 协作」流程的最小仓库：**豆包当项目经理和审核，WorkBuddy 干活，人类终审**。
代码本身很简单，重点是仓库里的规则文件、模板和 CI —— 它们让三个角色不用互相喊话也能推进。

> **接手上手先读 [`MEMORY.md`](MEMORY.md)**：一页纸讲清当前状态、已知阻塞和该去哪找细节。
> 不用翻 Issue 和 PR 历史。

## 当前代码

| 文件 | 作用 |
|---|---|
| `src/slug.js` | `slugify(title, options?)`：把标题转成 URL 友好的 slug，保留中日韩等非 ASCII 字母；`options.separator` 自定义分隔符，默认 `-`，空字符串或非字符串回退 `-`；`options.maxLength` 按 Unicode 码位限制长度，优先在分隔符边界截断 |
| `src/excerpt.js` | `excerpt(text, maxLength)`：按 Unicode 码位截断并追加 `…`，不切断 emoji；`maxLength <= 0` 返回空串 |
| `test/slug.test.js` | `slugify` 的单元测试（Node 内置 `node:test`，无第三方依赖） |
| `test/excerpt.test.js` | `excerpt` 的单元测试：原样返回、恰好等于上限、截断、长度上限、emoji、非正数 |
| `package.json` | 只有一条 `test` 脚本，`node --test` |

```bash
npm test        # 跑测试，当前 26 个用例
```

## 协作机制

| 文件 | 作用 |
|---|---|
| `AGENTS.md` | 协作契约：角色、状态机、分支命名、PR 规则、审核结论、熔断规则 |
| `DECISIONS.md` | 技术决策记录，只追加 |
| `.github/ISSUE_TEMPLATE/task.yml` | 任务模板，提交即带 `status:ready` |
| `.github/pull_request_template.md` | PR 模板，强制写验证输出与验收对照 |
| `.github/workflows/verify.yml` | CI：保护文件检查 + PR 关联检查 + 跑测试 + 汇总结论 |
| `scripts/init-labels.sh` | 一次性创建状态/角色/优先级标签 |
| `prompts/` | 贴给 WorkBuddy 和豆包的启动提示词 |

## 工作流

```
status:ready → (认领) status:in-progress → 开分支 → 提交 PR → status:review
   → CI 通过 → 豆包审核
        ├─ APPROVED → 人类合并 → status:done
        ├─ CHANGES REQUESTED → 同分支返工
        └─ BLOCKED → 退回项目经理重新拆解
```

- 分支命名：`agent/workbuddy/<issue编号>-<slug>`
- 提交信息必须带 Issue 编号：`feat(x): subject [#12]`
- 一个 Issue 一个分支，一个 PR 只解决一个问题
- 保护文件默认禁止 Agent 修改：`.github/**`、`AGENTS.md`、`DECISIONS.md`、依赖锁文件

## 已知限制

单人账号下无法给「另一个 Agent」配独立 GitHub 身份，所有 PR 作者都是 `chaselone`，
GitHub 不允许作者审批自己的 PR，因此分支保护里**不启用「必须有人 approve」**。
终审的落点是人手动点 Merge，而不是 approve 按钮。
如果以后要真正的双人审批，需要再建一个 GitHub 账号给 WorkBuddy 用。
