# 周末上桌 · The Weekend Table

[打开网站](https://cyk1337.github.io/recipe/)

健康优先的家常菜单：本周计划、确认做过的餐桌记录、真实菜谱照片、原创手绘、按配方用量绘制的方格对比，以及可换算人数、保留勾选状态的采购清单。

当前记录：

- 2026-11-21：费大厨辣椒炒肉、干煸杏鲍菇，已做过；当时的用量未知。
- 2026-12-05：滑蛋牛肉、辣椒炒肉、黄豆酱炒生菜，计划菜单；以两人共享、双荤小份、大份蔬菜为设计基础。
- 日期未记录：地三鲜、新加坡松发肉骨茶、蒜香排骨、辣椒炒鸡、炒胡萝卜丝、干煸辣肉丝。每道菜独立留档，不视为同一餐或同一天；数据保存在 `data/history.json`。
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
