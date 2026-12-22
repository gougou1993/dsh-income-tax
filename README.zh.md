# DSH 个税计算器

一款面向中国个人所得税的个税计算器，从 DSH 左侧栏打开。支持按月预扣、累计预扣和年度汇算三种方式，输入数据保存在本机。

[English document](./README.md)

## 插件信息

| 项目 | 内容 |
| --- | --- |
| 包名 | `@oakzhong/dsh-income-tax` |
| 版本 | `1.0.2` |
| 入口 | `index.js`（Host 半片，空实现）；渲染逻辑在 `client.js` |
| 类型 | DSH 插件 bundle（Cordis patch），ES 模块（`"type": "module"`），私有包 |
| 平台 | `web`，立即加载（`dsh.client.immediately: true`） |
| Bundle patch | `cordis.patch.yml`（插入 bundle `dsh-income-tax`） |
| 语言注入 | `@deepseek-ai/dsh-client-locale` |

## 技术栈

| 技术 | 用途 |
| --- | --- |
| React | 通过 `React.createElement` 渲染界面（无 JSX 构建步骤） |
| DSH 模块加载器 | 通过 `window.__ModuleLoader__.load` 注册客户端模块 |
| Cordis slots 与 locale | `sidebar.panellist` 侧栏图标、`main` 面板及中英文词典 |
| 原生 ES 模块 | 两半片均使用 `"type": "module"` |
| `localStorage` | 将输入值持久化在 `dsh-income-tax.inputs.v1` |
| CSS + DSH 设计变量 | 使用 `--dsw-alias-*` 变量与响应式布局 |
| 内联 SVG | 左侧栏图标 |

## 功能

### 三种计算方式

- **按月计算** — 使用月度税率表（按月换算后的综合所得税率表），基本减除费用 5000 元。
- **累计预扣法** — 使用年度税率表，累计减除费用按 5000 元 × 累计月份计算。结果显示本月应预扣预缴（与上月累计税额之差）以及累计应纳税额。
- **年度汇算** — 使用年度税率表，全年减除费用 60000 元。

月度与年度税率表各有七级累进级距，自动选取适用税率与速算扣除数。

### 专项附加扣除

可展开填写明细，自动汇总为每月扣除额：

- 子女教育 — 孩子数 × 2000 元/月
- 3 岁以下婴幼儿照护 — 孩子数 × 2000 元/月
- 住房 — 无、住房贷款利息 1000 元/月，或按城市类型划分的住房租金 1500 / 1100 / 800 元/月
- 赡养老人 — 无、非独生子女分摊 1500 元/月，或独生子女 3000 元/月
- 继续教育 — 学历继续教育 400 元/月
- 其他专项附加 — 自定义的元/月金额

### 输入项

收入（按月或按年，税前）、三险一金、其他扣除，累计预扣模式下还包括累计月份。

### 计算结果

应纳税所得额、基本减除费用、适用税率、速算扣除数、应纳税额（累计模式下为本月应预扣预缴）、累计应纳税额（仅累计模式）、税后收入和实际税负率。

### 税率表查看

可切换显示当前适用税率表，包含级数、应纳税所得额区间、税率和速算扣除数。

### 本地持久化与双语界面

输入值保存到 `localStorage`，下次打开自动恢复；提供重置按钮清空。界面内置中英文词典并通过语言服务注册，`locale/` 中有对应的语言元数据。底部估算声明提示实际税额以税务机关汇算为准。

## 目录结构

```
dsh-income-tax/
├── index.js            # Host 半片（apply 空实现）
├── client.js           # Client 半片：侧栏入口、面板界面、计算逻辑
├── cordis.patch.yml    # 插入 dsh-income-tax 的 Cordis bundle patch
├── locale/
│   ├── zh.json         # 中文标题与描述元数据
│   └── en.json         # 英文标题与描述元数据
├── icon.svg            # 插件图标资源
├── package.json        # 包清单与 DSH bundle/client 配置
├── README.md           # 本文档（英文）
└── README.zh.md        # 中文文档
```

## 安装与使用

在 DSH 中安装并启用该插件 bundle。Host 半片刻意留空；`cordis.patch.yml` 将 bundle 注册为 `dsh-income-tax`，web 客户端会立即加载。

加载后，从左侧栏图标打开计算器。选择计算方式，填写收入、三险一金和其他扣除，按需展开专项附加扣除明细，右侧即可查看结果。可用税率表切换按钮查看所适用的级距。输入值会在会话之间本地保存，点击「重置」可恢复默认值。
