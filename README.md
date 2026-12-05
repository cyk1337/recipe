# 周末上桌 · The Weekend Table

[打开网站](https://cyk1337.github.io/recipe/)

健康优先的家常菜单：本周计划、确认做过的餐桌记录、真实菜谱照片、原创手绘、按配方用量绘制的方格对比，以及可换算人数、保留勾选状态的采购清单。

当前记录：

- 2026-11-21：费大厨辣椒炒肉、干煸肉末杏鲍菇，已做过；当时的用量未知。
- 2026-12-05：滑蛋牛肉、辣椒炒肉、黄豆酱炒生菜，计划菜单；以两人共享、双荤小份、大份蔬菜为设计基础。
- 日期未记录：地三鲜、新加坡松发肉骨茶、蒜香排骨、辣椒炒鸡、蒜香胡萝卜、干煸辣肉丝。每道菜独立留档，不视为同一餐或同一天；数据保存在 `data/history.json`。
- 没有确认过的周次不自动补写。原先的未来菜单保存在 `data/future-menu-ideas.json`，作为草稿，不自动发布。

使用 Node.js 24，无运行时依赖：

```sh
node scripts/build.mjs 2026-12-05
node scripts/verify.mjs
python3 -m http.server 8000 --directory _site
```

`data/recipes.json` 保存做法、配方和来源；`data/weeks.json` 保存菜单记录。`scripts/menu-art.mjs` 绘制原创 SVG。`site/photos/` 保存署名菜谱的成品参考缩略图（原作者及来源在网站和 `data/research/photo-sources.json` 中列出，未移除原图水印；第三方图片权利归原作者）。检索快照保存在 `data/research/`。实物图与本站调整版做法不一定有相同外观。

方格比较的是原料生重、添加油、预计用时，以及明确标为编辑判断的操作复杂度、辣度。肉蛋原料克数不等于蛋白质克数；添加油不等于总脂肪，食盐不等于含生抽在内的总盐。不计算历史餐桌未记录的营养。

## 直接发布到 GitHub Pages

本地构建后，把静态产物直接推送 `gh-pages`，Pages 使用该分支根目录（含 `.nojekyll`）。不需要仓库 GitHub Actions 工作流，不做定时自动发刊。

先提交并推送源代码，再执行：

```sh
node scripts/deploy.mjs 2026-12-05
```

部署脚本要求源代码工作区干净，检查目标仓库和提交身份，在临时仓库追加部署提交（不强推），并设置 Pages 分支来源。`deployment.json` 记录源提交，便于在线核对。需要已认证的 `gh` 和 Git 推送权限。

修改菜谱或新一期菜单时，需同步更新对应配方分析、页面文案及验证断言，再构建并直接发布。旧版自动配菜库 `scripts/pantry.mjs` 和旧插图 `scripts/art.mjs` 保留作素材，当前构建不调用。

本周生菜使用用户指定的[多咪厨房小红书视频](https://xhslink.cn/o/2bjlnMO40a)：蒜末与黄豆酱炒香后下生菜。原视频未标克数，本站仍单独提供两人建议用量。辣椒炒肉配图来自[大众点评 Samantha 的费大厨门店实拍](https://m.dianping.com/discovery/616998123)，图片来源与家常配方参考分别署名。

历史菜区的六道未注明日期菜品均配有可追溯的实物参考图，松发肉骨茶使用品牌官网单品图。原作者、原图 URL 与本地文件对应记录见 `data/research/history-photo-sources.json`。这些图片不代表自家当次成品，不据此推断历史用量。

## 菜谱档案与分类

`collection/` 提供完整档案，首页仅展示本周菜单与备餐入口。`data/catalog.json` 管理类别、主要食材、烹饪技法和菜系／风味标签；`scripts/catalog.mjs` 负责合并菜谱、历史与刊期状态，生成分组卡片与统计。分类筛选、食材／技法／风味／状态筛选和搜索取交集；统计随结果更新，每格代表一道菜，复合菜的食材标签可重叠。技法与主要食材按当前站内 SOP 标注，风味归属是检索标签；不据此回填历史实际做法。

当前共 10 道去重菜谱，8 道做过，3 道本周计划；辣椒炒肉兼具两种状态。统计不代表摄入量或每周营养达标率。日期不明的菜不再作为独立的“未记录”列表展示，原始日期信息仍保留在数据中。

指定来源：辣椒炒肉采用[村驴视频](https://xhslink.cn/o/8R1rqFNdbJN)，保留费大厨门店配图；干煸肉末杏鲍菇采用[nono的美食厨房笔记](https://xhslink.cn/o/AcKfNdpUgKQ)，核对作者评论区的更正版步骤图并归入荤菜。原方与本站建议配方分别展示，参考图与核对记录见 `data/research/specified-recipe-notes.json`。

界面采用简洁图片卡片：图片来源统一显示为“图片出处”链接，不在卡片显示作者名、平台名或参考图角标；来源元数据仍保留。未知日期不展示占位文字。高级筛选放在侧边弹层，统计使用独立 Tab，已选条件可直接移除。

## 页面导航与浏览

顶部固定导航分为本周菜单、菜谱档案、搭配分析、采购清单四个独立页面。首页不再重复堆叠档案、统计和购物内容；原有 `#balance`、`#compare`、`#shopping`、`#archive`、`#undated-history` 入口会跳到对应新页面。

档案每页展示 6 道菜，桌面使用网格、手机使用紧凑缩略图列表。“找菜谱 / 看统计”使用 ARIA Tabs，支持方向键与 Home/End。筛选面板使用原生 dialog，按下 Escape 可取消；选择只在“查看结果”时应用。筛选、搜索、Tab、统计维度和页码存入 URL，可刷新和返回恢复。统计基于全部符合筛选的菜谱，分页只控制列表展示。

`insights/` 将本周搭配与菜品对比分成 Tab；`shopping/` 保留人数换算、勾选保存和复制清单。`site/navigation.css` 提供页面布局与固定导航样式。

## 料理 SOP 与矢量操作图

全部 10 道菜都有本地 `/recipes/<id>/` 页面，不再仅依赖外站。`data/sop/` 为每道菜保存备料规格、五个详细工序、时间／火候、输入输出状态、完成标准、补救、保存说明与参考来源。历史未知用量仍未知，SOP 是明确标注的家庭复做版本。

每道菜配有 3 张切配图、5 张工序状态图、1 张完整支路流程图。总图使用 FigureSpec 渲染，原始规格在 `figures/specs/`，生成素材在 `site/sop/`；可放大、下载 SVG 或打印整份 SOP。重建素材：

```sh
node scripts/build-sop-art.mjs
node scripts/build.mjs 2026-12-06
node scripts/verify.mjs
```

`build-sop-art.mjs` 默认使用本机 ARIS 的 FigureSpec renderer；其他机器可设置 `RECIPE_FIGURE_RENDERER` 指向 `figure_renderer.py`。站点普通构建不依赖此 renderer，已生成的 SVG 随源码保存。

人数选择统一使用 1–4 人分段按钮。只缩放食材，不缩放切配尺寸和每批烹调时间；松发固定香料包配方按官方 1–2 人指南展示，另写 3–4 人比例，不机械翻倍香料。步骤勾选进度存于本地浏览器。

地三鲜、蒜香胡萝卜、辣椒炒鸡、干煸辣肉丝的照片重新比较与选择，见 `data/research/editorial-photo-selection.json`。照片上的新标题由 HTML/CSS 绘制，原图水印不移除；来源只在 Reference 中集中列出，列表保留简洁“图片出处”链接。网站页脚不再显示 GitHub 链接。

食品安全参考采用 FoodSafety.gov 的熟度、剩菜保存与复热说明，检索审计见 `data/research/sop-reference-audit.json`。本站没有声称菜谱经过厨房实测；时间为参考窗口，以安全熟度和观察标准为准。
