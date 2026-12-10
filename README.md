<div align="center">

<img src="assets/logo.svg" alt="Self-Evolving Workflow Logo" width="72" height="72" />

# Self-Evolving Workflow

**面向代码助手的自进化工作流引擎**：用可恢复的 **Session / Run** 编排工程任务，融合本地 **代码图谱 + 受治 Wiki + 工作记忆**，并基于执行证据回放持续改进 Skill。

[![npm version](https://img.shields.io/npm/v/self-evolving-workflow?color=cb3837&logo=npm)](https://www.npmjs.com/package/self-evolving-workflow)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22.16.0-339933?logo=node.js&logoColor=white)](package.json)
[![Hosts](https://img.shields.io/badge/Hosts-Codex%20%C2%B7%20Claude%20%C2%B7%20Antigravity-111827)](docs/install.md)
[![Changelog](https://img.shields.io/badge/Changelog-v0.12.0-2563eb)](CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[快速开始](#快速开始) · [核心能力](#核心能力) · [工作流 Skills](#工作流-skills) · [安装与升级](docs/install.md) · [更新日志](CHANGELOG.md)

</div>

![Self-Evolving Workflow 总览，展示从任务到 Session、Run、验证封存及知识复用的流程](docs/images/workflow-overview.png)

## 核心能力

| 维度 | 设计机制 |
| --- | --- |
| **可恢复编排** | 每个 `Run` 固定绑定 Git Commit、Skill 目录校验和与产物契约，支持 CAS 并发控制、断点续跑与目标闭环。 |
| **三合一上下文底座** | 将本地代码图谱（`.codegraph/`）、受治 Markdown Wiki（`wiki/entries/`）与工作记忆（`.evolve/`）合流检索，每次读取生成 `knowledge-reads.json` 审计回执，并记录查询热点、冲突生命周期、替换血缘与增量导出同步状态（`.evolve/telemetry.db`）。 |
| **多宿主开箱即用** | 统一支持 **Codex CLI**、**Claude Code** 与 **Antigravity**；项目级默认采用 `.agents/skills/`，并支持 `.evolve/` 团队隔离软链与三平台原生插件。 |
| **证据驱动自进化** | 会话收尾自动采集执行信号与记忆候选，经 `skill draft` → 沙盒 `skill replay` 对比验证后再 `skill apply` 或 `rollback`。 |

---

## 快速开始

> 需要 `Node.js >= 22.16.0` 与 `Git`。完整宿主路径映射、隔离软链与升级用法见 [安装与升级指南](docs/install.md)。

```sh
# 1. 全局安装 CLI
npm install -g self-evolving-workflow

# 2. 在项目根目录安装（默认写入 .agents/skills/、.agents/agents/ 与 AGENTS.md）
evolve skill install --scope project --yes

# 3. 写入并检索一条工作记忆，验证 CLI 与本地存储
evolve kb add --kind episodic "发布前运行回归测试。" --id quickstart-regression --type work_method --session quickstart
evolve search "回归测试" --mode context --session quickstart
```

<details>
<summary>更多安装方式：团队隔离软链 / 原生插件（Claude · Codex · Antigravity） / 一键升级</summary>

- **团队隔离与按需软链（团队协作推荐）**：安装到 `.evolve/` 并仅在本机软链到宿主目录（自动写入 `.git/info/exclude`）：
  ```sh
  evolve skill install --scope project --host evolve --yes
  evolve skill link --host agy --install-hook
  ```
- **通过 CLI 安装或导出原生插件包**：
  ```sh
  evolve skill install --plugin --scope project --host all --yes
  evolve skill install --plugin --path ./dist-plugin --yes   # 仅导出干净插件包
  ```
- **从 GitHub / 本地仓库添加到宿主 Marketplace**（请确保全局已安装 `self-evolving-workflow` CLI）：
  ```sh
  claude plugin marketplace add catlog22/self-evolving-workflow
  claude plugin install self-evolving-workflow@self-evolving-workflow --scope user

  codex plugin marketplace add catlog22/self-evolving-workflow
  codex plugin add self-evolving-workflow@self-evolving-workflow

  agy plugin install <path-to-exported-plugin-or-repo>
  ```
- **状态检查与一键增量更新**：
  ```sh
  evolve skill status        # 查看项目级与宿主同步状态
  evolve update              # 自动检测已安装目标并升级、清理退役旧包
  ```

</details>

---

## 工作流 Skills

![编排、知识与自进化核心工作流 Skill](docs/images/workflow-skills.png)

| Skill | 定位与适用场景 |
| --- | --- |
| [ew-orchestrate](skills/ew-orchestrate/SKILL.md) | 串行编排初始化、规划、执行、验证与评审；轻量单步任务自动走内置 `ew-companion`。 |
| [ew-knowledge](skills/ew-knowledge/SKILL.md) | 统一承担 Knowledge Gate 检索、工作记忆同步、收尾沉淀、候选审查与 Wiki 发布/迁移。 |
| [ew-knowledge-curate](skills/ew-knowledge-curate/SKILL.md) | 基于查询热点、零命中缺口、冲突台账与替换血缘执行知识整理，并支持 Notion、Markdown、JSON IR 及自定义插件增量导出。 |
| [ew-odyssey](skills/ew-odyssey/SKILL.md) | 独立多轮迭代排查（`debug`）、质量/架构深化（`improve`/`arch`）、多维评审（`review`）与安全/UI 审计。 |
| [ew-swarm](skills/ew-swarm/SKILL.md) | 对复杂或竞争性方案派出多路探索者并行实验、独立评分筛选与收敛。 |
| [ew-prototype](skills/ew-prototype/SKILL.md) | 双轨原型工作流（`session-mode: run`）：架构选型与量化评估（`arch`）及前端风格/交互原型（`frontend`），随包内置离线 UI/架构数据集与 Node 工具并输出 `DESIGN.md` / ADR 契约。 |
| [ew-skill-design](skills/ew-skill-design/SKILL.md) | 设计或迁移 Skill 包，定义输入/输出契约并校验结构完整性。 |
| [workflow-evolve](skills/workflow-evolve/SKILL.md) | 基于执行日志与记忆提取 Skill 改进草案，经沙盒回放对比后再应用或回滚。 |
| [ew-impeccable](skills/ew-impeccable/SKILL.md) | 继承原型批准的 `DESIGN.md` / `PRODUCT.md`，负责 Web 与原生移动界面的结构对齐、质量审计、细节打磨与收尾文档化。 |

### Impeccable 界面设计引擎

![Impeccable 的四个入口，分别用于定义方向、设计评审、检查质量和打磨细节](docs/images/impeccable-skill.png)

内置 **Impeccable 4.9.2** 设计手册与检测引擎（`impeccable.mjs`），核心链路覆盖 `shape` → `critique` → `audit` → `polish`：

```sh
evolve skill workflows show ew-impeccable
```

---

## 知识检索、代码图谱与常用命令

- **代码图谱（`.codegraph/`）**：在 Git 仓库中按变更增量建库与解析调用关系：
  ```sh
  evolve code search "<symbol>"
  evolve code graph "<symbol-id>" --direction callers --depth 2
  evolve code trace "<from-id>" "<to-id>"
  ```
- **会话与运行恢复**：`evolve session list`、`evolve session get --session <id>`、`evolve run get <run-id> --session <id>`、`evolve run read artifact <run-id> <alias> --session <id>`。
- **知识遥测、整理与可扩展导出**（详见 [知识遥测与可扩展导出指南](docs/knowledge-telemetry-export.md)）：
  ```sh
  evolve kb analytics --since 30d --format compact                # 查询热点、零命中缺口与待晋升记忆
  evolve kb conflicts --status unresolved                         # 查看未决冲突台账
  evolve kb lineage <id>                                          # 查看替换/合并/晋升血缘链
  evolve kb export --target notion --database-id <id> --dry-run   # 预演 Notion 增量导出（支持 markdown / json / 自定义插件）
  ```
- **多宿主同步与进化**：`evolve kb config --host all` / `evolve kb sync --host all` 采集 Codex、Claude Code 与 Antigravity 历史记录，再通过 `kb harvest` → `skill draft` → `skill replay` → `skill apply` 完成迭代。

## 本地 CodeGraph 构建

默认依赖固定为 CodeGraph 1.6.4。需要使用自有 SDK 时，将 `EVOLVE_CODEGRAPH_PATH`
设为已构建的 `@colbymchenry/codegraph` 包根目录的绝对路径，再运行 `evolve`。
也可在项目本机 `.evolve/config.json` 中设置 `codegraphPath`；环境变量优先，
否则按实际 `--root` 读取项目设置，不依赖宿主传递环境变量。
通过 `evolve code backend` 可查看实际来源、版本和入口；配置无效会明确报错，
不会悄悄改用默认版本。一个进程加载 SDK 后不能切换路径，须重启进程。

独立组件不自动进入宿主索引。核实当前依赖声明与任务环境后，可在宿主本机
`.evolve/config.json` 的 `components` 中登记入口：

```json
{
  "components": {
    "Camera": {
      "root": "../Camera",
      "context": "App-local-Debug",
      "guards": [
        { "path": "App/Podfile.lock", "sha256": "<锁定文件的 SHA-256，64 位小写十六进制>" },
        { "path": "App/Podfile", "sha256": "<声明文件的 SHA-256，64 位小写十六进制>" }
      ]
    }
  }
}
```

`guards` 应包含实际锁定依赖的文件（如 Podfile.lock），并覆盖声明文件及其引用配置；指纹只证明
核验材料未变化，不负责解析依赖或判断任务环境。不得自动重算指纹来绕过重新核验。
`evolve code roots` 列出入口与当前可用性；宿主 `search` 的 JSON 也会提示入口。
使用 `--component Camera --component-context App-local-Debug` 显式选择后，
`search`、`code` 与 `kb get/search/list` 均在组件根目录执行，使用该组件自己的 SDK 配置、
索引与项目知识；不会合并宿主知识或递归遍历依赖。JSON 附带 `component_root`，
compact 输出通过 stderr 标明根目录。可用相同参数执行 `code build/sync`；
组件的业务规则仍须先读，组件本身的本地配置与索引无需提交 Git。
不同仓库的 `--reads` 回执分别保存，后续 `kb get`、图查询沿用相同组件参数。

本 fork 可在忽略的 `ref/codegraph/` 下复现 Apple/Swift/Objective-C 适配：

```sh
npm ci
npm run prepare:local-codegraph
npm run build
npm run local -- code backend
npm run local -- --root /path/to/project code search ExampleType
```

准备脚本固定本 fork 的 CodeGraph 集成提交，包含 Apple 外部类型、生成头识别和 Swift/Objective-C 图解析适配；已有 checkout 必须匹配该提交且没有本地改动。脚本不修改全局安装；本机 SDK、构建产物和
业务索引不提交到仓库。项目的 Apple 外部父类解析仍需在 `codegraph.json` 中显式选择
SDK/target，或配置离线 Symbol Graph。使用 SDK 的读取与同步接口仍遵守原来的项目锁。

只使用知识功能时，可运行 `evolve search "关键词" --mode context --from kb --scope project`，
避免代码索引及用户级知识参与此次查询。旧知识先用 `evolve kb import <source> --root <copy>`
预览；验证副本时再追加 `--apply`。`--knowhow-only` 不包含 Spec。正式项目的规则和 hooks
应在副本验收后再切换。空 Learnings 初始化模板不会被当作约束导入；已有 Wiki 条目不会
因重新导入而自动删除。Context 会结合查询匹配和中英文分类提示（如“测试”对应 `test`）优先展示适用约束；
分类提示仅调整顺序，不自动过滤规则。预算溢出时仍须读取
`constraints_omitted` 中的条目；排序不改变规则的适用范围。

记忆抽取需单独配置模型并启用宿主 hooks。显式 `kb add` 或合成 Stop 事件的联调成功，
不等于 Codex 自动事件已经接入；应在隔离项目验证真实宿主触发后再切换正式配置。

---

## 文档与开发

- **指南与参考**：[安装与升级](docs/install.md) · [知识遥测与可扩展导出](docs/knowledge-telemetry-export.md) · [Session 与 Run 控制循环](skills/ew-orchestrate/references/orchestrator-run-loop.md) · [知识路由与治理](skills/ew-knowledge/references/knowledge-route.md) · [更新日志](CHANGELOG.md)
- **从 Maestro Flow 迁移**：`evolve kb import --knowhow-only` 预览旧版知识，确认后追加 `--apply` 导入 Wiki；支持 `--root <target>` 与 `--repository "<UUID>"`。
- **源码构建与验证**：
  ```sh
  npm ci && npm test          # 编译 TypeScript 并运行全量单测与集成测试
  npm run test:ew-layout      # 校验 Skill 包结构、文档链接与前端契约
  node dist/workflow-cli.js skill validate --all
  ```

## 致谢与许可

- 工作流设计与代码图谱钩子延续/参考自 [Maestro Flow](https://github.com/catlog22/maestro-flow)（[图谱初始化](https://github.com/catlog22/maestro-flow/blob/master/src/hooks/kg-auto-init.ts) · [图谱同步](https://github.com/catlog22/maestro-flow/blob/master/src/hooks/kg-sync-hook.ts)）。
- 记忆与 Wiki 引擎复用了 [TencentDB Agent Memory](https://github.com/TencentCloud/TencentDB-Agent-Memory/tree/42d4cde50c5a83182fced8c584f9ddb32a620615) 的部分 MIT 实现。
- `ew-impeccable` 保留 Paul Bakaus / Maestro Flow 适配版 Apache-2.0 声明（[来源](skills/ew-impeccable/UPSTREAM.md) · [许可](skills/ew-impeccable/LICENSE) · [说明](skills/ew-impeccable/NOTICE.md)）；其余代码基于 [MIT 许可证](LICENSE) 开源。
