#!/usr/bin/env bash
# 一次性创建协作所需的标签。需要已登录 gh（仓库维护者账号）。
# 用法：在仓库根目录执行 bash scripts/init-labels.sh
set -euo pipefail

create() {
  gh label create "$1" --color "$2" --description "$3" --force >/dev/null
  echo "✓ $1"
}

# 状态
create "status:ready"              "0E8A16" "可被 Agent 认领"
create "status:in-progress"        "FBCA04" "已有 Agent 在执行"
create "status:review"             "1D76DB" "PR 已提交，等待审核"
create "status:changes"            "D93F0B" "审核未通过，需返工"
create "status:approved"           "0E8A16" "审核通过，等待人类合并"
create "status:blocked"            "B60205" "被卡住，需要决策"
create "status:done"               "5319E7" "已合并完成"

# 角色
create "agent:workbuddy"           "C5DEF5" "执行者：WorkBuddy"
create "agent:doubao"              "BFD4F2" "项目经理/审核：豆包"
create "review:human"              "F9D0C4" "需要人类终审"

# 优先级
create "priority:high"             "B60205" "高"
create "priority:medium"           "FBCA04" "中"
create "priority:low"              "0E8A16" "低"

echo "完成。到仓库 Issues → Labels 检查。"
