# MailFlow · AIA APAC 使用手册

## 1. 选择运行方式

**多人隔离演示请使用登录服务。** 在项目根目录运行 `node server.cjs` 或双击 [start-mailflow.cmd](start-mailflow.cmd)，使用 Node.js 22。服务仅监听本机，打开 [MailFlow](http://127.0.0.1:8787/)。运营人员从终端查看临时访问码，仅将对应的码交给本人。访问码和登录会话会在服务重启后失效。用不同浏览器配置测试不同用户，同一浏览器配置的标签页共享登录状态。离开前点击 **Sign out**。

服务端按登录身份分别保存任务和帖子。首次登录使用该账号负责的案例，合计 18 个案例，覆盖 17 个分类。使用 Yue Lin 登录后，在 Chat → Teams and channels → HSBC → Australia 查看 AU-GL-482（新工作区为 HSBC-3018），或在 Agents 中按工单号查询。详情见 [CASES.md](CASES.md)。数据文件位于 `.mailflow-users`，与旧静态页面的数据分开，不自动导入。不要用通用静态服务器公开此目录。此模式用于本机演示，能读取项目文件、终端或操作系统账号的人员仍可接触演示数据。生产部署前需接入企业身份服务和受控数据存储。

**单人预览** 可以直接双击 [agents.html](agents.html)、[outlook.html](outlook.html) 和 [jira.html](jira.html)。预览沿用 Yue Lin 身份，界面仅显示其负责的任务。旧版记录仍保存在浏览器本地存储中，直接打开文件没有服务端访问控制，请勿用于多人共享或真实客户资料。

## 2. Chat → Teams and channels

1. 从左侧 **Chat** 进入，展开公司，选择地区。**Posts** 按时间显示邮件主帖和手动创建的帖子。
2. 选择 **Start a post**，关联该频道中的一项任务，填写主题和正文，点击 **Post**。在帖子底部选择 **Reply** 跟帖。帖子和跟帖仅保存在本人工作区，不对外发送。
3. 邮件主帖支持查看分类、区域、进度和历史。点击 **Review** 核对业务分类。点击 **Mai · Manage task** 修改优先级、调整案例状态或预览模拟回信，并点 **Confirm**。原始来信和任务通过同一工单号关联。
4. **Tasks** 可筛选频道任务，**Edit tasks** 可勾选任务并批量修改优先级或推进流程。预览后点击 **Apply changes**。不支持查看全员任务或跨账号转派。
5. 点击信封图标或从 Outlook 选择 **Simulate email**。使用本人负责的市场，保留默认值即可测试。新来信自动进入相应频道。明确匹配的来信自动生成模拟回复并进入 In progress。不会向真实邮箱发信。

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

### Jira 子任务与案例关闭

17 个业务分类相互独立。系统用本地规则识别邮件，为该类别创建基础子任务，并从主题和正文中匹配条款、日期、金额比例、请求编号等信息，补充具体待办。未能分类的来信需要先在 Teams 频道点击 **Review** 确认类别。

1. 在 [Jira](jira.html) 的 **Business categories** 中选择分类，打开案例查看子任务编号和完成进度。
2. 每个子任务可以独立选择 **To do**、**In progress** 或 **Done**。选择后立即保存，底部 **Cancel** 仅取消未确认的案例状态变更。首次处理子任务会启动案例。
3. 全部子任务完成后，选择 **Case status → Close case → Confirm status**。Teams 单项和批量关闭也要求所有选中案例各自满足条件。模拟回复不会完成子任务。
4. **Reopen** 保留已完成子任务，可单独退回需复核的项目。修正分类会重新生成子任务，有进度时会提示确认。旧版开放案例保留原状态并生成子任务，旧版已关闭案例重新打开时才生成。

例如 HSBC Australia 的 AU-GL-482 来信属于第 10 类，生成 6 项待办，包含核对第 12.3 条、确认通知期修改和生效日期、提供修订稿等。处理人应结合原邮件核对规则未识别的细节。

### 团队分派

Jira 看板中每张案例卡片逐项显示子任务、负责人和状态。长标题可悬停查看，点击卡片进入详情。每项的 **Assignee** 和 **Status** 独立保存，默认负责人为案例负责人。已关闭案例须重新打开才可调整。

本地静态页面可演示分派。多人协作请启动登录服务，使用不同浏览器配置登录 APAC 团队账号。被分派人可在 Jira 顶部 **Subtasks assigned to me** 更新自己收到的子任务。此区域独立于下方的个人案例筛选。分派仅共享子任务编号、标题、状态和案例负责人等必要信息，原始来信和其他子任务仍归案例负责人。转派或关闭案例后，该项会从原接收人的列表移除。

### 回归测试

在项目根目录运行以下命令。前两项只需要 Node.js，浏览器测试另需本机 Chrome 和可由 Node.js 加载的 playwright 包。浏览器测试使用隔离上下文，不写入日常浏览器的演示数据。

```powershell
node test-apac.cjs
node test-workflow.cjs
node test-workflow-ui.cjs
node test-private.cjs
node test-australia-ui.cjs
```

- [workflow.js](workflow.js) 定义子任务进度、关闭条件和历史记录。
- [test-workflow.cjs](test-workflow.cjs) 验证 17 类来信的子任务生成、关闭限制、重开和旧数据兼容。
- [test-workflow-ui.cjs](test-workflow-ui.cjs) 验证 Jira 子任务更新、刷新、重开、Teams 单项和批量关闭限制及移动端宽度。


- [test-private.cjs](test-private.cjs) 用两个独立浏览器上下文验证登录、发帖、跟帖、查询范围、链接隔离和退出。

