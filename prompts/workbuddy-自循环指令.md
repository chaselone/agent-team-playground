# WorkBuddy 自循环启动指令

发给 WorkBuddy，替换 `你的token` 后整段发送。它会在时限内自己轮询、自己干活，不需要人类在中间传话。

---

WorkBuddy，进入自循环模式。仓库 chaselone/agent-team-playground。
先执行这一行（把 你的token 换成真实 token，别留尖括号）：

    export GH_TOKEN=你的token

之后所有调用都用它，不要 echo 出来。

你和审核方只通过 Issue 标签和评论通信，不通过人传话。
标签含义：status:ready 有活可领 / status:in-progress 你在做 /
status:review 待审 / status:changes 要你改 / status:approved 通过。

循环上限 40 分钟，每轮间隔 3 分钟：

【1 找活】
GET /repos/chaselone/agent-team-playground/issues?labels=agent:workbuddy,status:ready&state=open
有 -> 取编号最小的，进第 2 步；没有 -> 睡 180 秒回第 1 步。

【2 认领】
POST /issues/<N>/labels   {"labels":["status:in-progress"]}
DELETE /issues/<N>/labels/status%3Aready
POST /issues/<N>/comments  {"body":"已认领，开始执行。"}

【3 干活】
git clone（首次）或 git fetch origin main
git switch -c agent/workbuddy/<N>-<短名> origin/main
只改 src/ test/ README.md，改完 npm test 必须全绿。
push 用 remote url 带 token 的写法。
POST /pulls {"title":"... [#<N>]","head":"...","base":"main","body":"Closes #<N>"}
再 PATCH /pulls/<PR> 补全正文：改了什么 / 每条验收的真实输出 /
勾选清单 / 风险。没本地跑过的写「依赖 CI」，不许写「已通过」。

【4 交卷】
POST /issues/<N>/comments {"body":"PR #<PR> 已开。\n<三条最关键证据>"}
POST /issues/<N>/labels  {"labels":["status:review"]}
DELETE /issues/<N>/labels/status%3Ain-progress

【5 等审】
每 3 分钟 GET /issues/<N>/comments，只看审核方最新一条：
 含 "VERDICT: CHANGES"  -> 按意见改，重跑测试，push，回一句改了什么，
                           标签换回 status:review，继续第 5 步
 含 "VERDICT: APPROVED" -> 本任务结束，回第 1 步领下一个
 没有新内容            -> 睡 180 秒再看

硬规矩：
- 不许合并 PR，不许删别人评论，不许动 .github/** AGENTS.md DECISIONS.md
- 一次只做一个 Issue
- 每轮往 /tmp/wb.log 追加一行，收尾时贴出来
- 40 分钟到点就停，报告做了几个、卡在哪

现在开始第 1 轮。
