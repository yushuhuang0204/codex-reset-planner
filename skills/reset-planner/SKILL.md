---
name: reset-planner
description: 自动读取 Codex 额度和重置预告，估计全天窗口用满能否耗尽周额度。
---
调用 show_reset_planner 获取真实账户状态与预告，并展示组件。不要要求用户手填当前额度。预告不等于账户适用，概率不等于承诺。根据返回的观测换算区间解释理论上限；无样本时显示尚无法确定，并说明 requiredPerWindow 的含义。不把不同额度条的百分比直接相加。用户要求浮窗时调用 show_reset_companion。不得自动启动耗额度任务或兑换重置券。
