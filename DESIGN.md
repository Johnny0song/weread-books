---
# 设计规范的机器可读部分：界面上所有颜色、字体、版式的取值只从这里来。
# 改完运行 pnpm design 重新生成 src/styles/tokens.gen.css；
# pnpm check 会检查生成文件是否过期，以及下面 checks 里列出的每一组颜色对比度（每套主题的亮、暗两版都查）。
# 主题：读者可在页头切换，选择存在浏览器里；每套都有亮、暗两版，跟随系统设置。
# 第一套 paper 是默认主题。所有颜色都取自注明的开源配色，不自造颜色；
# 与官方映射不同的地方逐条标了「偏离」，原因都是官方值达不到下面 checks 的对比度要求。
themes:
  paper:
    name: 纸墨
    source: Flexoki 纸墨灰阶（github.com/kepano/flexoki）+ 中国传统色（github.com/zerosoul/chinese-colors）
    light:
      bg: "#FFFCF0"          # Flexoki paper
      surface: "#F2F0E5"     # Flexoki base-50
      surface-2: "#E6E4D9"   # Flexoki base-100
      ink: "#100F0F"         # Flexoki black
      ink-muted: "#575653"   # Flexoki base-700（偏离：官方 tx-2 为 base-600）
      border: "#DAD8CE"      # Flexoki base-150
      accent: "#9D2933"      # 中国传统色·胭脂
      accent-soft: "#FCEFE8" # 中国传统色·鱼肚白
      focus: "#425066"       # 中国传统色·黛蓝
    dark:
      bg: "#100F0F"          # Flexoki black
      surface: "#1C1B1A"     # Flexoki base-950
      surface-2: "#282726"   # Flexoki base-900
      ink: "#CECDC3"         # Flexoki base-200
      ink-muted: "#9F9D96"   # Flexoki base-400（偏离：官方 tx-2 为 base-500）
      border: "#343331"      # Flexoki base-850
      accent: "#DB5A6B"      # 中国传统色·海棠红（胭脂在暗底上太暗）
      accent-soft: "#24131D" # Flexoki magenta-950
      focus: "#A1AFC9"       # 中国传统色·蓝灰色
  forest:
    name: 森林
    source: Everforest medium（github.com/sainnhe/everforest，"designed to have soft contrast for eye protection"）
    light:
      bg: "#FDF6E3"          # light bg0
      surface: "#F4F0D9"     # light bg1
      surface-2: "#EFEBD4"   # light bg_dim
      ink: "#3D484D"         # dark bg2（偏离：官方 fg #5C6A72 在纸底上对比度只有 5.2）
      ink-muted: "#5C6A72"   # light fg（偏离：官方灰 #829181 对比度只有 3.1）
      border: "#E0DCC7"      # light bg4
      accent: "#425047"      # dark bg_green（偏离：亮色强调色 #8DA101 为代码高亮设计，作文字对比度只有 2.7）
      accent-soft: "#F0F1D2" # light bg_green
      focus: "#3A515D"       # dark bg_blue（偏离：#3A94C5 在卡片上对比度不足 3）
    dark:
      bg: "#2D353B"          # dark bg0
      surface: "#232A2E"     # dark bg_dim（偏离：官方 bg1 上正文对比度只有 6.4）
      surface-2: "#272E33"   # hard 档 bg0
      ink: "#D3C6AA"         # dark fg
      ink-muted: "#9DA9A0"   # dark grey2
      border: "#475258"      # dark bg3
      accent: "#A7C080"      # dark green
      accent-soft: "#272E33" # hard 档 bg0（偏离：bg_green 上次要文字对比度不足）
      focus: "#7FBBB3"       # dark blue
  warm:
    name: 暖黄
    source: Gruvbox（github.com/morhetz/gruvbox，"contrast enough and still pleasant for the eyes"）
    light:
      bg: "#FBF1C7"          # light0
      surface: "#F2E5BC"     # light0_soft
      surface-2: "#EBDBB2"   # light1
      ink: "#3C3836"         # dark1
      ink-muted: "#665C54"   # dark3（偏离：官方 dark4 在卡片上对比度只有 3.9）
      border: "#D5C4A1"      # light2
      accent: "#AF3A03"      # faded_orange
      accent-soft: "#F2E5BC" # light0_soft
      focus: "#076678"       # faded_blue
    dark:
      bg: "#282828"          # dark0
      surface: "#3C3836"     # dark1
      surface-2: "#504945"   # dark2
      ink: "#EBDBB2"         # light1
      ink-muted: "#D5C4A1"   # light2（偏离：官方 light4 在卡片上对比度只有 4.2）
      border: "#665C54"      # dark3
      accent: "#FE8019"      # bright_orange
      accent-soft: "#3C3836" # dark1
      focus: "#83A598"       # bright_blue
font:
  serif: "'Songti SC', 'STSong', 'Noto Serif CJK SC', 'Source Han Serif SC', 'Noto Serif SC', 'SimSun', serif"
  sans: "-apple-system, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans CJK SC', sans-serif"
type:
  body-size: 1.125rem      # 18px 正文
  body-size-mobile: 1.0625rem
  line-height: 1.9         # 中文长文的舒适行高
  measure: 40rem           # 正文栏宽，约每行 35 字
  heading-tracking: 0.06em # 标题字距，略疏朗
checks:
  # [前景, 背景, 最低对比度]。正文按 AAA（7），其他文字按 AA（4.5），焦点环等图形按 3。
  - [ink, bg, 7]
  - [ink, surface, 7]
  - [ink-muted, bg, 4.5]
  - [ink-muted, surface, 4.5]
  - [ink-muted, surface-2, 4.5]
  - [ink-muted, accent-soft, 4.5]
  - [accent, bg, 4.5]
  - [accent, surface, 4.5]
  - [accent, accent-soft, 4.5]
  - [focus, bg, 3]
  - [focus, surface, 3]
---

# weread-books 设计规范（DESIGN.md）

站名「从头读起」写在 `src/lib/site.ts`，页面上不出现项目代号 `weread-books`。

改界面之前先读这份文件。上面的 YAML 是唯一的取值来源，正文说明这些值怎么用。和代码冲突时，先改这里，再改代码。

## 1. 气质

像读一本纸书：安静、耐看，在要紧处有一抹胭脂。

- **底子是纸和墨，直接用成熟方案。** 中性色取自 Flexoki，这是一套专为长文阅读和写作设计的配色，纸色温暖、墨色接近油墨而不是纯黑，亮暗两套由作者成对调校过。不自己调灰阶。
- **东方的气质来自强调色。** 强调色从中国传统色里取：白天用胭脂，夜里用海棠红，焦点用黛蓝。颜色都有出处和名字，和「中国历史脉络」这个专题相称。
- **一处点睛。** 强调色只用在「这里重要」的地方：转折点、标题下的一道短线、链接悬停。用得少，才有分量。不用渐变、插画、花纹、阴影或入场动画。
- **夜读不刺眼。** 暗色用 Flexoki 的墨底配米灰字（对比度 12），不是纯黑配纯白。

## 2. 颜色角色

下表以默认主题「纸墨」为例，另外两套主题的对应取值见文件头 YAML。

| 变量 | 亮色 | 暗色 | 用途 |
|---|---|---|---|
| `--bg` | Flexoki paper | Flexoki black | 页面底色 |
| `--surface` | base-50 | base-950 | 事件和人物卡片、书架卡片 |
| `--surface-2` | base-100 | base-900 | 普通角标、出处框 |
| `--ink` | black | base-200 | 标题和正文 |
| `--ink-muted` | base-700 | base-400 | 年份、说明、出处等次要文字 |
| `--border` | base-150 | base-850 | 卡片边线、分隔线、时间轴竖线 |
| `--accent` | 胭脂 | 海棠红 | 转折点的圆点和角标、标题下短线、链接悬停、展开卡片的边框 |
| `--accent-soft` | 鱼肚白 | Flexoki magenta-950 | 转折点角标底色、存疑说明底色、文字选中底色 |
| `--focus` | 黛蓝 | 蓝灰色 | 键盘焦点环（2px，外扩 2px） |

规则：
- 强调色不铺大面积底色，也不用作正文颜色。
- 换颜色时只在该主题来源的调色板里找，并在 YAML 注释里写明出处；和官方映射不同的，注明「偏离」及原因。
- 不单靠颜色传达信息：转折点同时有「转折点」文字角标，存疑同时有「存疑」字样。
- 亮暗默认跟随系统设置（`prefers-color-scheme`），读者也可以在页头固定为浅色或深色，见下一节。

## 3. 三套主题与护眼

页头右侧可以在三套主题之间切换，选择存在浏览器里（`localStorage` 的 `weread-theme`），下次打开仍然有效。

主题按钮旁边是明暗按钮，依次切换「自动 → 浅色 → 深色」，存在 `weread-mode`（自动时不存）。之所以要这个按钮：系统或浏览器设成深色的读者，原本只能看到三套主题的深色版，三者都是深灰底，差别不明显，想要纸色、暖黄底色读书就做不到。明暗写在 `<html>` 的 `data-mode` 上，生成的 CSS 让暗色规则比同主题的亮色规则多一个属性条件，所以「主题 × 明暗设置 × 系统明暗」的每种组合都落到对应的值上。

主题和明暗都在页面首次绘制前就套用，不会先闪一下默认配色；没有 JavaScript 时按钮隐藏，页面用默认主题、跟随系统。

| 主题 | 来源 | 适合 |
|---|---|---|
| 纸墨（默认） | Flexoki + 中国传统色 | 白天、光线充足时读长文；对比度最高（亮色正文 18.6） |
| 森林 | Everforest，作者以护眼为设计目标 | 喜欢偏绿、偏柔和底色的读者；亮色底色带淡绿黄，蓝光成分比纸墨少 |
| 暖黄 | Gruvbox，作者强调「对比足够又让眼睛舒服」 | 傍晚和灯光偏暖时；底色是暖黄，最接近旧书纸 |

关于「护眼」，说清楚依据和边界：
- **有依据的做法**：避免纯白底（亮度过高、刺眼），也避免纯黑底配纯白字（暗色下笔画会发散，散光读者更明显）；正文对比度保持足够高，读起来不费力；行高放宽，栏宽限制在每行约 35 字。三套主题都按这些要求核对过：正文对比度最低 7.4（达到 WCAG AAA 级），次要文字最低 5.1。
- **没有定论的说法**：「绿色护眼」「暖色护眼」主要是舒适感上的偏好，目前没有可靠证据表明某种底色能防止近视或眼疲劳。所以这里提供选择，而不是替读者决定。
- **Everforest 的「软对比」没有照搬**：它原本把亮色正文对比度压到约 5.2，这对代码编辑器尚可，长文阅读偏淡；这里在同一家族内换成更深的墨绿，底色保持不变。
- 真正影响眼睛的还有屏幕亮度和环境光是否匹配、连续阅读的时长，这些不是配色能解决的。

## 4. 字体与版式

- 全部使用系统字体，不加载网络字体：国内访问稳定，也省掉一次请求。
- **宋体**（`--font-serif`）：标题和正文。宋体是中文书籍的正文字体，读长文不累。
- **黑体**（`--font-sans`）：年份、角标、出处、按钮等辅助信息，和正文拉开层次。
- 正文 18px（手机 17px），行高 1.9，栏宽 40rem（约每行 35 字）。行高比一般网页更松，接近纸书的版心。
- 标题字距 0.06em，略疏朗；一级标题下方有一道 2rem 长的强调色短线。

## 5. 组件

- **时间轴**：左侧 2px `--border` 竖线；普通节点是空心圆点，转折点是实心强调色圆点。专题首页上连着几个没写的时期收成一行（名称加「待撰写」角标，点开看各自的一句话），时期页的上一篇、下一篇也跳过它们。
- **配色切换**：页头右侧一组按钮，每个按钮有色块（该主题当前明暗版本的底色、墨色描边、强调色半边）和名称；当前主题用 `aria-pressed` 标出，点击区域不小于 44px。最后是明暗按钮，图标半圆为自动、空心圆为浅色、实心圆为深色，旁边写文字，`aria-label` 说明当前状态。
- **卡片**（事件、人物、书架）：`--surface` 底、1px `--border`、圆角 6px，不用投影。悬停或被链接定位时边框变 `--accent`。
- **展开收起**：原生 `<details>`，键盘和读屏都能用。
- **出处框**：`--surface-2` 底，黑体小字。
- **存疑说明**：左侧 3px `--accent` 竖线，`--accent-soft` 底。
- **角标**：黑体 12px，普通用 `--surface-2` 底，转折点用 `--accent-soft` 底、`--accent` 字。
- **地图**：构建时生成的静态 SVG，不用地图瓦片，不加载地图库。宽高比 3:2，`--bg` 为海、`--surface-2` 为陆地、半透明 `--focus` 为河流，线宽不随缩放变化。地点是叠在图上的 HTML：普通地点为 `--ink-muted` 圆点，都城为 `--ink` 方块，区域为虚线圈，当前地点用 `--accent`。地名字号 11–13px，按最窄屏幕估算避让，放不下就只画点（点仍可点击，`title` 显示名称）。每张图都有图注说明底图是今日地形、不画疆域线。
- **地名链接**：正文里的地名用 `--focus` 色虚线下划线，和人物、事件的实线链接区分。点击弹出地点弹窗（原生 `<dialog>`），Esc 或「关闭」按钮关闭，焦点回到原链接；没有 JavaScript 时跳到页面下方的地点卡片。

## 6. 动效

- 只保留锚点跳转的平滑滚动，并且在系统开启「减少动态效果」时关闭。
- 不做入场动画、视差滚动或悬停放大。

## 7. 改配色的流程

1. 改上面 YAML 里的颜色。
2. 运行 `pnpm design`，生成 `src/styles/tokens.gen.css`（样式变量）和 `src/lib/themes.gen.ts`（切换按钮用的主题清单）。
3. 运行 `pnpm check`。对比度不达标或生成文件过期都会报错，构建会失败。
