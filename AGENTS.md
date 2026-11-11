# 博客站点 Agent 规则

适用范围：`D:\myblog` 个人博客（GitHub Pages：`teast1234.github.io`）。与 `generated_image/` 里的生图流水线分工不同：本文件管**站点发布与博物馆展厅**。

更新日期：2026-11-11。

## 站点边界

- 首页与英文页：`index.html`、`en/index.html`，共用 `css/site.css`、`js/site.js`、像素海滩等。
- **奶蛙博物馆**是独立展厅：目录 `museum/`，入口 `/museum/`，不把大图和馆藏逻辑塞进首页。
- 未完成的名画创作、工作区草稿、同步脚本（`_repo_sync*.py` 等）默认不进 Pages；博物馆只上架已验收完成作品。

## 改动铁律（禁止再犯）

**新增或修改功能时，不得破坏原有功能。** 博物馆、导航、模型分页、灯箱、像素海滩等是并存的；动一块必须证明别的还活着。

### 1. 共享脚本要防无效选择器

- `js/site.js` 同时服务导航滚动高亮、外链、**角色模型分页**。
- 导航里允许有站外路径（如 `museum/`）。**禁止**把任意 `href` 直接丢进 `document.querySelector(href)`。
- 滚动监听只处理以 `#` 开头的页内锚点；路径型链接必须跳过。否则一次 `SyntaxError` 会让**整份 site.js 中断**，模型分页立刻全挂（2026-10-13 已发生）。
- 改 `site.js` / 顶栏导航后，必须在首页确认：角色模型仍显示「上一页 / 下一页」与页码，且每页只露出约定张数。

### 2. 共享样式要隔离，禁止用万能选择器误伤

- `css/site.css` 是全站样式。改博物馆入口、模型卡、封面时，选择器要落到具体模块（`.museum-teaser`、`.model-card`、`.model-cover`），**不要**用裸 `img {}`、宽泛 `figure img` 去「顺手」压尺寸。
- 竖图预览（角色 LoRA 约 2:3）禁止再用 `width:100%` + 死 `max-height` 硬压成横条；那会把脸裁成只剩头顶（2026-10-13 已发生）。比例用 `aspect-ratio` 对齐素材，用列数/卡片宽度控制体量。
- 改模型区后，目视确认：脸完整可见、分页仍工作、卡片不是只显示头发。

### 3. 用户说「删某字段」≠「删整块 UI」

- 只删点名的内容（如「原作资料外链」「艺术家佚名」），保留详情灯箱、故事、切换按钮、元数据其余项。
- 删完后必须点开至少一张作品，确认灯箱仍弹出，且「奶蛙改编 / 原作参考」可切换。

### 4. 原作对照是切图，不是丢外链

- 灯箱「原作参考」必须切到本地/构建进站的原作图；**禁止**用「来源 1 / 来源 2」外链顶替切图。
- 上架前跑 `museum/build_collection.py`，确认 `collection.json` 里每件 `original` 有路径；缺本地 `01_参考资料` 时用脚本 fallback（公版 Wikimedia 等）补图进 `museum/assets/original/`，而不是禁用切换。
- 详情里不要展示「原作资料 · 来源」类链接；艺术家为「佚名 / Unknown」时不显示艺术家行，有真实作者名则保留。

### 5. 改完必做回归（上线前）

至少快速检查这几项（本地或线上均可，但要真点）：

1. 首页导航可点；`museum/` 能进展厅。
2. 角色模型：分页可见，每页张数正确，预览脸完整。
3. 博物馆：网格、筛选、分页正常；点开详情有大图；改编/原作可切换；无来源外链堆砌；佚名不显示。
4. 像素海滩动画仍在封面底部动。
5. 改了 CSS/JS 已 bump HTML 的 `?v=`。

## 本次事故摘要（经验）

| 现象 | 根因 | 以后怎么避免 |
|------|------|----------------|
| 角色模型「分页没了」、模型全展开 | 导航加了 `href="museum/"`，`querySelector("museum/")` 抛错，site.js 后续分页代码未执行 | 只对 `#锚点` 做 querySelector；改导航必测模型分页 |
| 模型图只剩头顶、比例难受 | 给竖图加 `max-height` 却仍 `width:100%` + `object-fit:cover`，容器变成扁横条 | 用 `aspect-ratio: 2/3` + 合理列宽；禁止死 max-height 压竖图 |
| 详情「原作」变成外链 | 史前等缺本地参考图时退化成来源链接 | 构建时补原作图；灯箱只切图 |
| 用户觉得详情被删了 | 只想去掉外链和佚名，沟通上像「整页没了」 | 最小删除；改完立刻点进灯箱验收 |

## 奶蛙博物馆（`museum/`）

- 唯一上架源：`generated_image/04_名画创作清单/已完成档案.json`（`status=已完成`）。
- 构建脚本：`py -3.12 museum/build_collection.py`（在仓库根目录执行）
  - 压缩奶蛙成图 → `museum/assets/art/`
  - 压缩原作参考 → `museum/assets/original/`（本地 `01_参考资料`；缺图时用脚本内公版 fallback）
  - 写出 `museum/data/collection.json`
- **登记完成 ≠ 自动上线**。新增已完成作品后，必须重跑构建脚本，再提交构建产物并推送。
- 不要把 `generated_image/03_艺术方向库` 整目录推上 Pages；只提交构建产物。
- 首页博物馆入口要有视觉（作品拼贴或代表作）和 `ab` / abbuibuibui 署名，不要只丢一行枯燥简介。
- 展厅顶栏/页脚保留 abbuibuibui 品牌；灯箱保留切图，不堆资料外链。
- 页面能力（本期）：序言、年代筛选、分页网格、深色灯箱、奶蛙改编/原作参考切换、夜间模式。不包含鉴定所、BGM、意见箱、完整双语站。
- 快速手册：`museum/README.md`。

## 例行馆藏更新（名画持续上架）

用户会持续往博物馆加新奶蛙名画。**默认只做数据/资源刷新，不动共享站点壳。**

### 标准流程（只上架新完成作品时）

1. 确认目标作品已在 `generated_image/04_名画创作清单/已完成档案.json` 且 `status=已完成`（由生图侧 `管理创作清单.py complete` 登记）。
2. 尽量备好对应方向 `01_参考资料` 原作图；没有也不要手写外链，交给构建脚本 fallback。
3. 在仓库根目录执行：`py -3.12 museum/build_collection.py`。
4. 检查脚本输出与 `museum/data/collection.json`：件数增加；每件有 `art`；每件有可切换的 `original` 路径。
5. **只提交**这些产物（及确有必要的博物馆页微调）：
   - `museum/assets/art/`（新增/更新 JPEG）
   - `museum/assets/original/`（新增/更新 JPEG）
   - `museum/data/collection.json`
6. 用户要求推送时再 `git push`；Pages 构建完成后强刷 `/museum/` 验收。

### 例行上架时允许改

- `museum/build_collection.py`（仅当构建逻辑缺图/路径/压缩有 bug）
- `museum/assets/**`、`museum/data/collection.json`
- `museum/index.html` / `museum/css/*` / `museum/js/*`（仅博物馆独有 UI，且改后只测博物馆）

### 例行上架时禁止改（除非用户点名要改站点）

- `js/site.js`、`css/site.css`（共享；一改就要做全站回归）
- `index.html` / `en/index.html` 导航结构、模型区、像素海滩（除非要换首页入口拼贴图）
- 整棵 `generated_image/03_艺术方向库` 进 git / Pages
- 灯箱改成外链「来源」、删掉详情灯箱、关掉原作切换
- 为上架去「顺手重构」分页、筛选、夜间模式

### 例行上架后的最小验收

不必重测整站所有历史功能，但至少：

1. `/museum/` 打开，网格里能看到新作品（或总数对得上）。
2. 点开至少 1 件新作：大图加载；「奶蛙改编 / 原作参考」可切换且原作是图不是链接。
3. 年代筛选与分页仍可用。
4. **若本次改动了** `site.js` / `site.css` / 首页 HTML：必须额外跑上文「改完必做回归」全表（尤其角色模型分页与竖图露脸）。若只动了 `museum/assets` + `collection.json`，可跳过模型区全测，但仍建议点一下首页「博物馆」入口能跳进展厅。

### 首页入口拼贴（可选）

- 馆藏大变或用户要求换门面时，可更新首页 `.museum-teaser` 用图；选择器必须落在博物馆入口模块，禁止裸 `img` 规则。
- 改首页后仍要确认模型分页与封面比例未坏。

## 角色模型区（首页）

- 分页由 `js/site.js` 的 `[data-pager]` 驱动；壳层结构是 `.shelf` > `.model-card` + `.pager`。
- 每页张数以 HTML 的 `data-page-size` 为准（当前为 `6`）；新增卡片时不要擅自改这个数字，除非用户点名。
- 预览图素材约为竖版 2:3；展示保持竖版露脸，桌面三列、平板两列、窄屏一列。封面落在 `assets/models/{civitaiId}.jpg`，英文页用 `../assets/models/...`。
- **同一角色的 Illustrious / Pony 血脉合并为一张卡**，用卡片内 `.lineage-switch` 点击切换：换封面图，并把 Civitai 链到对应 `modelVersionId`。分页按「角色卡」计数，不要把两个血脉拆成两张卡占两格。
  - Illustrious 封面：`assets/models/{civitaiId}.jpg`
  - Pony 封面：`assets/models/{civitaiId}-pony.jpg`
  - 仅有单一血脉时不放切换条。
- 动模型区 HTML/CSS/JS 后，按上文「改完必做回归」第 2 条验收；若加了血脉切换，再点几张卡确认 Illustrious↔Pony 封面与 Civitai 链接会变。
- 新增 LoRA 卡片：只加卡片与 `assets/models/` 预览图到货架最前，不要改分页脚本逻辑；加完确认每页张数与「上一页 / 下一页」仍正常。

## 发布约定

- 静态站，推 `main` 即 GitHub Pages；大资源推送后 Pages 可能需一两分钟，验收以构建完成且强刷后为准。
- 改 CSS/JS 时同步 bump 对应 HTML 上的 `?v=`（博物馆页 bump `museum/index.html`；全站 bump 根/`en` 的 HTML）。
- 提交信息用中文简述「为什么」（例：上架新完成奶蛙名画至博物馆）；除非用户要求，不把 `.env`、密钥、同步凭证提交进库。
- 用户未明确要求时不要 `git push --force`，不要改 git config；也**不要**在用户未要求时主动 commit。

## 相关文档

- 博物馆快速手册：`museum/README.md`
- 生图与验收：`generated_image/AGENTS.md`、`generated_image/奶蛙艺术生图Agent手册.md`
- 角色设定：`docs/奶蛙AI视频生成手册.md`
