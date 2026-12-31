# 礼物派

用预算、关系和兴趣挑生日礼物。可以先逛图册，也可以和选礼助手一起缩小范围，最后把选中的具体型号保存成清单。

**[在线打开礼物派](https://danmily.github.io/select-gifts/)**　手机和电脑均可直接访问。

[下载离线版](https://github.com/Danmily/select-gifts/raw/refs/heads/main/release/select-gifts.html) 后用浏览器打开，无需安装。图片、筛选和选礼助手可离线使用。查看商家价格需要联网。

![礼物派首页](docs/preview.webp)

## 四种开始方式

| 你已经知道什么 | 从哪里开始 | 下一步 |
| --- | --- | --- |
| 只知道要送谁 | 点「帮我选礼物」，选关系，也可以跳过问题 | 先看推荐，按结果页提示补充预算、兴趣或想避开的类型 |
| 知道预算和偏好 | 在选礼助手输入「送男朋友，300 元以内，喜欢听歌，不要香水」 | 确认识别到的标签，选「实用」，对比头戴式与真无线耳机 |
| 已经想好品类或型号 | 在首页搜索「拍立得」「键盘」或具体型号，结合品类和预算 | 展开详情，核对参考款、注意事项和京东来源，再去商家确认 |
| 想给对方一个惊喜 | 打开[惊喜方案](https://danmily.github.io/select-gifts/#surprises)，按花费选择 | 16 份三步安排可直接下载，含 3 份零采购方案。有采购项的组合可以一起收藏，保留此前选过的款式 |

在[鲜花绿植](https://danmily.github.io/select-gifts/#flowers)中可以按花材找礼物。选礼助手可直接输入「给妈妈送花，100 元以内」「想和朋友上陶艺课，预算 200」或「闺蜜喜欢拼豆」。点开预算菜单，勾选「只看有商品参考价的礼物」可跳过需要自行询价的项目。

点爱心默认收藏当前匹配的最低价样本。也可以先选择具体款式再加入清单。清单中可以更换型号、查看合计、复制带链接的文字、打印或导出 CSV。每个礼物方向保留一个选中的型号。

## 给游戏玩家挑礼物

[全部游戏](https://danmily.github.io/select-gifts/#games) · [Steam](https://danmily.github.io/select-gifts/#steam) · [Switch](https://danmily.github.io/select-gifts/#switch) · [Switch 2](https://danmily.github.io/select-gifts/#switch2)

可以选择单人、同屏双人、在线联机、多人聚会或体感，想要能装进礼盒的游戏可以选「只看实体卡」。例如，告诉助手「100 元以内的 Steam 双人游戏」或「好友有 Switch 2，想买聚会游戏」。卡片的图是原创主题示意图，点开游戏查看对应平台、系统、玩法和注意事项。

- 16 款 Steam 游戏记录中国商店人民币标价与采集时的价格。筛选、合计使用采集价。限时折扣可能结束，价格不自动更新。请看[Steam 赠礼说明](https://help.steampowered.com/zh-cn/faqs/view/2C02-3563-B72F-F117)核对是否可赠送，也可考虑[数字礼物卡](https://store.steampowered.com/digitalgiftcards/selectgiftcard?l=schinese)。
- 任天堂游戏按所列版本分为 14 款 Switch 和 2 款 Switch 2 专用游戏。11 款有京东实体卡或套装样本，15 款有港服下载价，两组有重叠。下载版仅供自购比价。人民币金额以[2026 年 12 月 30 日汇率中间价](https://www.chinamoney.com.cn/chinese/ccprnoticecontent/index.html?searchDate=2026-12-30)每港元折 0.85445 元人民币计算，保留港元原价。请先核对[主机版本与地区](https://support.nintendo.com/hk/switch/support/usage_soft/index.html)和[国行网络服务调整](https://www.nintendoswitch.com.cn/topics/57ea6913-1a17-4afa-b325-a1a1a8596e15)。
- 「游戏装备」包括主机配件、掌机、电脑外设和桌游。其他新增方向覆盖汽车出行、办公学习、阳台种植、烘焙、卧室和运动。新增的四份惊喜方案可以在「惊喜方案」中下载或加入清单。

## 预算和商品

本版于 2026 年 12 月整理。共 19 类、335 个礼物方向，覆盖 20 种兴趣标签。页面底部可以导出整库 CSV，1,138 条记录均包含参考金额、推荐理由、提醒、来源和示意图链接。导出项按每一款或预算方案分别计数，同一方向可能跨价位。

| 人民币价位 | 礼物方向 | 商品记录 | 预算方案 | 举例 |
| --- | ---: | ---: | ---: | --- |
| 不足 50 元 | 142 | 262 | 19 | 拼豆、照片书、立体贺卡 |
| 50 元至不足 100 元 | 143 | 194 | 21 | 向日葵、康乃馨、漆扇体验 |
| 100 元至不足 300 元 | 194 | 342 | 33 | 双人陶艺、耳机、咖啡器具 |
| 300 元至不足 500 元 | 90 | 126 | 11 | 簇绒体验、拍立得、照片打印机 |
| 500 元至不足 1,000 元 | 45 | 61 | 4 | 手绣肖像、阅读器、运动相机 |
| 1,000 元及以上 | 25 | 65 | 0 | 扫地机器人、平板、无人机 |

### 来源与筛选

- [原商品库](src/gifts.json)、[扩展库](src/expanded.json)及[游戏与生活](src/play-life.json)合计有 291 个方向提供 1,050 条商品参考记录，其中 Steam 和任天堂商店共 31 条，京东 1,019 条来自 283 个公开选购页。例如[生日花束](https://dir.jd.com/guide/jd-geo-guide-sheng-ri-xian-hua-hua-shu-v1)、[运动相机](https://dir.jd.com/guide/jd-geo-guide-fetana-mu-zhi-yun-dong-xiang-ji-v1)和[拍立得](https://dir.jd.com/guide/jd-geo-guide-pai-li-de-fang-shui-v1)。京东 1,016 条带商品直链，涉及 1,013 个独立编号。两款鲜花和一款手柄各出现在两个相关方向中，3 款棒球手套使用商品搜索。详情另有淘宝搜索入口。
- 其余 44 个方向各有两档编辑预算，包括 16 项本地体验、28 项定制或筹备项目。卡片、详情、清单和导出均区分估算与商品参考价。报价需按地区、日期、人数、材料与配送重新确认。可从[花礼网](https://www.hua.com/product/9012830.html)参考配花，或从[天文馆](https://www.bjp.org.cn/cgzn/pwxx/index.shtml)、[国家大剧院](https://www.chncpa.org/ycgp/index.htm)等场馆了解排期。案例不代表所在城市提供同款或当前有票。地图搜索使用[高德 URI](https://lbs.amap.com/api/uri-api/guide/search/search)。
- [惊喜方案](src/surprises.tsx)结合[澎湃号的拼豆报道](https://www.thepaper.cn/newsDetail_forward_33290640)、[新华网的文创观察](https://cq.news.cn/20240617/aece7aaf37ad401daf7442620a55ff28/c.html)、[人民网的体验消费报道](https://ent.people.com.cn/n1/2025/1126/c1012-40611654.html)与[照片礼物选题](https://www.goodhousekeeping.com/what-to-buy/a73729478/5-photo-gifts-that-look-like-you-planned-way-ahead/)等公开资料，独立撰写了情境和执行步骤。组合总额只计算列出的项目。
- 人工选取有公开信息的代表款，剔除与目标无关的配件、错类商品和不合适的场景。网站没有全网在售索引或实时比价接口。库存、促销、节日溢价、运费和规格以商家为准。

- 先按关系、品类、关键词、预算和排除项筛选。预算逐个匹配型号。即使价格区间覆盖预算，如果没有型号实际落在预算内，该方向也不会入选。
- 兴趣、心意和可选的性别偏好用于排序。兴趣优先，性别仅作同分时的参考。关系建议与推荐理由由编辑整理，没有销量排名或性别消费统计的含义。
- 助手使用浏览器本地关键词规则，支持常见关系、数字区间、兴趣和排除项。复杂句子可能识别不全，所有条件都能调整。推荐不匹配时会提示并保留硬性条件。
- 不需要账号和 API 密钥。收藏仅写入当前浏览器的本地存储，隐私窗口、清理浏览数据或移动离线文件可能影响保存。复制、打印或导出可保留清单。
- [示意图和横幅](public/images) 使用内置 image_gen 工具生成。[提示词记录](docs/image-prompts.md) 列出全部图组。图片按礼物方向配图，并非具体 SKU 的商家实拍。

## 开发和交付

使用 Node.js 22、React、TypeScript 和 esbuild。在仓库根目录运行以下命令。

```sh
npm ci
npm run dev
```

本地开发地址为 [http://127.0.0.1:5173](http://127.0.0.1:5173)。源码变更后刷新浏览器即可查看。更换静态图片或 HTML 模板后重启开发服务。

```sh
npm test
npm run build
npm run test:ui
```

- 构建生成 `dist/` 静态站点和 [release/select-gifts.html](release/select-gifts.html) 单文件离线版。托管时发布整个 `dist/`，也支持子目录。根目录的 `index.html` 是构建模板。
- GitHub Pages 从 [gh-pages 分支](https://github.com/Danmily/select-gifts/tree/gh-pages) 的根目录发布。更新网站时，在 `main` 上完成测试和构建后，把 `dist/` 的内容同步到 `gh-pages` 根目录，保留 `.nojekyll` 并推送该分支。仅推送 `main` 不会更新线上页面。
- 浏览器测试使用本机 Chrome 的临时配置，在 1366、390 和 320 像素宽度验证选礼、筛选、换款、收藏持久化、CSV 和离线图片。截图保存在 `test-results/`。
- 维护商品请编辑 `src/gifts.json`、`src/expanded.json` 或 `src/play-life.json`。扩展数据中 `kind` 为 `plan` 或 `experience` 的项目显示估算，商品若有不同来源可在对应款式添加 `reference`。请保留稳定的数字 ID、型号名、价格来源、推荐理由和选购提示，按价格升序排列 offers。没有确定商品编号时省略 sku，系统自动使用搜索链接。配图放在 `public/images/编号.webp`。更新后重新测试、构建并提交离线版。
- 选礼规则在 `src/catalog.ts`，清单存储与导出在 `src/list.ts`，问答、款式和清单界面分别见 `src/guide.tsx`、`src/details.tsx`。运行时依赖许可见 [第三方声明](THIRD_PARTY_NOTICES.txt)。
