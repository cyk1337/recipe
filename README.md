# 周末上桌 · The Weekend Table

[看最新菜单](https://cyk1337.github.io/recipe/) · 每周六早上 9:17（北京时间）更新，选 2–3 道适合周末做的菜。食谱有用量、份量、时间和步骤，已发布的菜单可以在「往期菜单」里找到。

使用 Node.js 24 构建，无需安装依赖：

```sh
node scripts/build.mjs
python3 -m http.server 8000 --directory _site
```

菜单放在 `data/weeks.json`。每期使用连续的周六日期，当前日期之后的菜单不会进入 Pages 站点。可以在新的目录里用 `node scripts/build.mjs 2027-01-02 /tmp/recipe-preview/_site` 预览指定日期。首批菜单的插图由 `scripts/art.mjs` 绘制。

GitHub Actions 负责构建和部署。预排菜单用完后，工作流调用 GitHub Models 续刊；生成的内容通过检查后写回目录，并在站点上标注「AI 编排」。可在 Actions 手动触发「只试生成一期」检查模型访问；测试不会保存内容或重新发布。默认模型为 `openai/gpt-4.1-mini`，可以通过仓库变量 `RECIPE_MODEL` 更换。
