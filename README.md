# 周末上桌 · The Weekend Table

[看最新菜单](https://cyk1337.github.io/recipe/) · 每周六早上 9:17（北京时间）更新，选 2–3 道适合周末做的菜。食谱有用量、份量、时间和步骤，已发布的菜单可以在「往期菜单」里找到。

使用 Node.js 24 构建，无需安装依赖：

```sh
node scripts/build.mjs
python3 -m http.server 8000 --directory _site
```

菜单放在 `data/weeks.json`。每期使用连续的周六日期，当前日期之后的菜单不会进入 Pages 站点。可以在新的目录里用 `node scripts/build.mjs 2027-01-02 /tmp/recipe-preview/_site` 预览指定日期。首批菜单的插图由 `scripts/art.mjs` 绘制。

GitHub Actions 负责构建和部署。预排菜单用完后，用 `scripts/pantry.mjs` 里的家常食谱自动搭配一道主菜或主食和一道配菜、汤或甜点。食谱库有 48 种做法，前 24 个自动刊期不重复菜谱；之后轮换搭配，同一道菜继续使用原来的食谱链接。整个发布过程无需模型或第三方 API。每次发出新刊期后，工作流把日期写入 `data/published.json`，形成发布记录并保持该仓库的定时任务活跃。
