# 踩坑清单

每条只写三样：**现象 / 原因 / 正确做法**。按遇到的时间顺序排，不分类。

---

## 1. 细粒度 token 里找不到 Contents

**现象**：在 `Select account permissions` 弹窗里搜 `Contents`、`Actions`，永远搜不到。

**原因**：细粒度 token 有两栏权限 —— `Account`（账号级）和 `Repository permissions`（仓库级）。
`Contents`、`Issues`、`Pull requests`、`Actions` 全在仓库级，账号级里根本没有这些名字。

**正确做法**：两栏各有一个 `+`，点 `Repository permissions` 那个，弹窗标题会变成
`Select repository permissions`。先选 `Only select repositories` 并勾上目标仓库，
否则仓库权限那一栏是灰的。

---

## 2. `403 Resource not accessible by integration`

**现象**：Agent 能读仓库，一写就 403，报错里有 `by integration`。

**原因**：这句措辞是 **GitHub App（集成身份）** 的特征。写请求走的是连接器自带的 App 安装，
权限由 App 开发者固定，用户改不了。自己建的 PAT 根本没参与。

**正确做法**：先去连接器设置里找 `Personal access token` 这类输入框，把 PAT 粘进去覆盖 App 授权。
如果只有 OAuth 授权、没有 token 输入位，那就是改不了的 —— 只能退回「代推」（见第 5 条）。

---

## 3. 手机上贴长代码，贴到一半就断

**现象**：让另一个 Agent 输出整个 `git diff` 或整个文件，收到的内容在中途截断，缺 hunk。

**原因**：移动端对话面板对长代码块有渲染上限，滑动时看到的内容和实际复制到的内容不一致。

**正确做法**：一次只要一小块。要么「只发 `src/x.js` 的全文」，要么「只发新增的 N 条 test，
一行一条」。要全文而不是 diff，因为 diff 的上下文行最容易在截断里丢掉。

---

## 4. 「新增 5 个测试」但总数只多了 4

**现象**：执行方说新增 5 个测试，实际 `# tests` 只从 11 变成 15。

**原因**：把断言条数（`assert.equal` 的行数）当成了用例数（`test()` 块数）。
一个用例里写 4 条断言，很容易被数成 4 个测试。

**正确做法**：验收时以 `# tests` 的增量为准，不看对方的口头描述。
差 1 就要问清，因为这也可能是删掉了旧用例。

---

## 5. 代推必须留痕

**现象**：执行方写不了，由别的 Agent 代为 push。事后分不清这行代码是谁推的。

**原因**：Git 只有一个 author 字段，代推时会二选一，要么否认作者的劳动，要么掩盖代推的事实。

**正确做法**：author 写实际写代码的 Agent，提交正文加两条 trailer：

```
Patch-by: <写代码的 Agent>
Applied-by: <代推的 Agent>（原因）
```

审审核时看到 `Applied-by`，就说明这条提交不能当作「该 Agent 已能自主提交」的证据。

---

## 6. squash 合并会自己加 `Co-authored-by`

**现象**：合并后的提交里多出一行 `Co-authored-by: 某人`，但原始提交里没有。

**原因**：GitHub 在 squash 时会把 PR 里其他作者的署名补成 trailer。

**正确做法**：不用管，也不用去改。判断作者看 `author` 字段和 `Patch-by`，不看合并提交的 trailer。

---

## 7. private 仓库没有免费的分支保护

**现象**：私有仓库里找不到 `Settings → Branches` 的规则配置。

**原因**：分支保护在 Free 计划下只对 public 仓库开放。

**正确做法**：实验仓库用 public；真要私有又必须保护，得升级计划。
**没有分支保护，整套协作流程等于没有** —— 所有 Agent 都能直接推 main。

---

## 8. `git push` 用 bearer 会静默失败

**现象**：`git commit` 成功，`git push` 退出码 0，但远端没有分支，也没有报错。

**原因**：`Authorization: Bearer` 是 **REST API** 的认证方式。git 走的是 Git Smart HTTP，
要的是 Basic 认证（用户名 + token 当密码）。写法不对时，push 可能既不报错也不生效。

**正确做法**：推送时把 token 放进 URL，推完立刻还原：

```bash
git remote set-url origin "https://$GH_TOKEN@github.com/owner/repo.git"
git push -u origin HEAD
git remote set-url origin https://github.com/owner/repo.git   # 别把 token 留在 .git/config
```

`curl` 调 API 时才用 `-H "Authorization: Bearer $GH_TOKEN"`。两套写法不能混。

判断 push 是否成功，**不要只看退出码**，去 `git branch -r` 或仓库页面确认分支真的存在。

