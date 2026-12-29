# Codex Reset Reminder & Planner

中文名称：Codex 重置提醒与用量规划。提前获知额外 reset，规划下一次 reset 前的额度使用节奏。桌面浮窗是可选的呈现方式。

当前为 Windows 本机内测初版 0.2.0，独立社区项目，与 OpenAI 无隶属关系。数据来源：[codex-reset.com](https://codex-reset.com/)。

## 功能

分别展示五小时限额常规刷新、每周限额常规刷新、额外赠送 reset。自动读取已登录 Codex 的额度，基于预告范围和本地观测估计可利用容量。预告截止范围不是准确执行时刻；来源公告时间也不是个人账户到账时刻。

监测进程在插件服务加载后启动。关闭浮窗只隐藏，Codex 关闭时暂停采集。有效新预告尝试发送系统通知并保留黄色未读标记；点击“我已知晓”后变绿，重启保留。时间或内容更新会重新提醒。

## 安装

需要 Windows、Node.js 26+、npm、已登录的 Codex 桌面和 PATH 中可用的 codex CLI。下载源码后在目录运行 npm ci，再执行 .\install-local.ps1。打开 Codex，确认插件启用，等待约一分钟，再执行 .\check-monitor.ps1。不要先手动打开浮窗，以免干扰自动启动验收。

[完整安装与重装步骤](../INSTALL.md)。本地源码目录不能删除，安装配置会指向它。内部插件 ID 保持 reset-planner@reset-planner-local，避免重命名造成重复安装。

## 当前状态

开发机重装及后台运行检查已通过；19 项单元测试覆盖容量、预告和确认状态逻辑。系统通知实际送达、跨机器自动启动、拖动位置恢复及宿主面板仍需扩大测试。不能承诺休眠、离线或插件未加载时实时通知。

上传 GitHub 请使用 Git 的忽略规则，或者运行 npm run release:source 使用整理后的源码 ZIP。不要上传 .cache、node_modules 或包含个人绝对路径的生成配置。项目采用 [MIT 许可证](../LICENSE)。
