# MailFlow · AIA APAC 使用手册

## 1. 选择运行方式

**多人隔离演示请使用登录服务。** 在项目根目录运行 `node server.cjs` 或双击 [start-mailflow.cmd](start-mailflow.cmd)，使用 Node.js 22。服务仅监听本机，打开 [MailFlow](http://127.0.0.1:8787/)。运营人员从终端查看临时访问码，仅将对应的码交给本人。访问码和登录会话会在服务重启后失效。用不同浏览器配置测试不同用户，同一浏览器配置的标签页共享登录状态。离开前点击 **Sign out**。

服务端按登录身份分别保存任务和帖子。首次登录使用该账号负责的案例，合计 18 个案例，覆盖 17 个分类。使用 Yue Lin 登录后，在 Chat → Teams and channels → HSBC → Australia 查看 AU-GL-482（新工作区为 HSBC-3018），或在 Agents 中按工单号查询。详情见 [CASES.md](CASES.md)。数据文件位于 `.mailflow-users`，与旧静态页面的数据分开，不自动导入。不要用通用静态服务器公开此目录。此模式用于本机演示，能读取项目文件、终端或操作系统账号的人员仍可接触演示数据。生产部署前需接入企业身份服务和受控数据存储。

**单人预览** 可以直接双击 [agents.html](agents.html)、[outlook.html](outlook.html) 和 [jira.html](jira.html)。预览沿用 Yue Lin 身份，界面仅显示其负责的任务。旧版记录仍保存在浏览器本地存储中，直接打开文件没有服务端访问控制，请勿用于多人共享或真实客户资料。

## 2. Chat → Teams and channels

1. 从左侧 **Chat** 进入，展开公司，选择地区。**Posts** 按时间显示邮件主帖和手动创建的帖子。
2. 选择 **Start a post**，关联该频道中的一项任务，填写主题和正文，点击 **Post**。在帖子底部选择 **Reply** 跟帖。帖子和跟帖仅保存在本人工作区，不对外发送。
3. 邮件主帖支持查看分类、区域、进度和历史。点击 **Review** 核对业务分类。点击 **Mai · Manage task** 修改优先级、选择下一步或预览模拟回信，并点 **Confirm**。原始来信和任务通过同一工单号关联。
4. **Tasks** 可筛选频道任务，**Edit tasks** 可勾选任务并批量修改优先级或推进流程。预览后点击 **Apply changes**。不支持查看全员任务或跨账号转派。
5. 点击信封图标或从 Outlook 选择 **Simulate email**。使用本人负责的市场，保留默认值即可测试。新来信自动进入相应频道。明确匹配的来信自动生成模拟回复并进入第 1 步的 In progress。不会向真实邮箱发信。

![Channel posts](posts-preview.png)

## 3. Agents · 个人只读问答

点击左侧 **Agents**，在独立对话框内查询自己的全部任务，不受频道和搜索筛选影响。提问仅用于本次页面会话，点 **New chat** 或刷新可清除。查询不会发送邮件或改变工单状态。

| 输入 | 结果 |
| --- | --- |
| Show all my tasks | 本人全部工单编号、标题、状态、优先级、流程进度 |
| Open tasks | 本人未完成的任务 |
| High priority tasks | 本人高优先级任务 |
| My progress | 本人任务状态汇总 |
| CITI-3014 | 单人预览示例。登录模式请使用自己清单中的编号 |

![Personal chat](personal-preview.png)

## 4. 业务规则

### AIA 亚太账户分派

发件人域名决定客户项目。演示使用 Citi（`citi.com`）、CSB（`csb.com`）、HSBC（`hsbc.com`）及其子域名。其他地址进入 APAC 项目，需复核。客户经理按市场指派，与客户公司无关。以下姓名和邮箱仅为演示设定，并非真实通讯录。

| 组合 | 客户经理 | 负责市场 |
| --- | --- | --- |
| Greater China | Bob Wang · bob@aia.com | Hong Kong、Mainland China、Taiwan、Macau |
| Southeast Asia | Alice Chen · alice@aia.com | Singapore、Malaysia、Thailand、Indonesia、Vietnam、Philippines |
| North Asia | Charlie Li · charlie@aia.com | Japan、South Korea |
| South Asia & Oceania | Yue Lin · yue@aia.com | India、Australia、New Zealand |
| Routing review | APAC Desk · apac@aia.com | 缺少地区或涉及多个市场 |

各工作区只显示本人名下任务。仅可模拟本人负责市场的邮件和修正本人范围内的市场。

### 业务分类和复核

- 在 Chat 频道帖子中查看类别和地区客户经理。可按邮箱或类别名搜索。在 **Tasks → All business categories** 中筛选类别。Outlook 不显示业务分类。Jira 支持查看及筛选分类，分类复核和修改在 Chat 频道帖子中完成。
- 点击 **Review** 查看候选类别和匹配词，修正 **Business category** 和 **APAC market**。保存后从帖子点击 **Mai · Manage task → Send reply → Confirm** 模拟回复。历史回复不会自动重写。
- 分类器按英文主题和正文中的词组匹配，主题优先。无明显匹配或多个类别冲突时可能进入 **Needs review**，不会自动发信。对于多个业务请求，建议分开发送。未识别的地区或跨市场请求也会暂停自动回复。
- 完整类别、示例和区域配置见 [CASES.md](CASES.md)。本地运行 `node test-apac.cjs` 验证分类和分派。规则测试不能代表真实业务准确率。

### 地区与优先级

地区依次从主题、正文、发件人域名识别，采用第一个有匹配结果的来源。同一来源匹配多个地区时归入“Multiple regions”，没有匹配时归入“Unspecified”。

优先级根据主题和正文判定。高、低关键词同时出现时优先判为高。

| 优先级 | 匹配条件 |
| --- | --- |
| 高 | Urgent、Critical、Escalation、Today、Tomorrow、Within 24 hours、P0、P1 |
| 中 | 未匹配高、低优先级关键词 |
| 低 | Inquiry、Routine、Notice、Copy of、P3 |

## 6. 在 Jira 中核对结果

### 17 步顺序流转

每张工单独立从第 1 步开始，按 [17 个业务分类的编号](CASES.md) 依次推进。流程沿用原工单编号、客户、邮件、负责人和优先级，不生成重复任务。来信类别始终独立保存，修正分类不会跳步。此顺序为本项目的演示设定。

1. 进入 [Jira](jira.html)，选择 **All projects** 或单个客户。左侧默认 **Workflow steps** 按当前步骤统计。切换 **Business categories** 按来信类别统计。点击行筛选，点击 **Clear filter** 还原。
2. 打开工单，查看进度条和 **History**。从 **Task status** 选择 **In progress** 开始处理。核对检查点后，选择 **Complete step and advance**，点击 **Confirm status**。确认只推进一步，新步骤状态为 **To do**。也可以直接从 To do 确认完成当前步骤。
3. 选择 **Return to previous step** 可退回一步重新处理。第 1 步不能再退。**Cancel** 不保存修改。
4. 第 17 步选择 **Finish workflow** 后才进入 **Done**。**Reopen** 在第 17 步重新打开。升级前已经关闭的任务保留原状态，不补造流程历史，若重新打开则从第 1 步开始。
5. 原始分类为 **Needs review** 时，先在 Chat 帖子通过 **Review** 确认来信类别。小麦模拟回复只会开始当前步骤，不自动完成。检查点由操作人核实，系统不会验证实际业务凭证。

### 回归测试

在项目根目录运行以下命令。前两项只需要 Node.js，浏览器测试另需本机 Chrome 和可由 Node.js 加载的 playwright 包。浏览器测试使用隔离上下文，不写入日常浏览器的演示数据。

```powershell
node test-apac.cjs
node test-workflow.cjs
node test-workflow-ui.cjs
node test-private.cjs
```

- [workflow.js](workflow.js) 定义各步骤检查点、状态变更和历史记录。
- [test-workflow.cjs](test-workflow.cjs) 验证 17 类来信依次走完 17 步、非法操作、重开、退回和兼容处理。
- [test-workflow-ui.cjs](test-workflow-ui.cjs) 验证 Jira、频道和 Mai 跨页同步、取消、刷新、批量推进、过期提交拦截和移动端宽度。


- [test-private.cjs](test-private.cjs) 用两个独立浏览器上下文验证登录、发帖、跟帖、查询范围、链接隔离和退出。

