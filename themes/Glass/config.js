/**
 * Glass 主题配置
 * 液态玻璃风格的 NotionNext 主题，渲染效果参考
 * martin65536/liquid-glass-webgl（Kyant0/AndroidLiquidGlass 的 WebGL 移植）。
 * 折射采用 SVG feDisplacementMap（backdrop-filter: url()），零 WebGL 开销。
 */
const CONFIG = {

  // 玻璃主题色 —— 石墨（graphite），不再是彩色。
  //
  // 玻璃材质本身就是这个主题的辨识度；再压一个高饱和的彩色（之前是赤陶红）
  // 只会和壁纸照片抢戏。整页唯一的颜色留给壁纸，链接/选中/焦点用墨色深浅表达。
  //
  // LIQUID_GLASS_ACCENT 填色值则固定使用；留空 '' 表示自动取壁纸主色
  //   —— 从 Notion 封面 / LIQUID_BG_IMAGE 里提取主色，玻璃与照片同族。
  //   注意：壁纸是日落/暖调照片时，自动取色会取样出橙红，想保持石墨就关掉 AUTO。
  // LIQUID_GLASS_ACCENT_AUTO 关掉则永远用固定色，不做取色请求。
  // PRIMARY / SECONDARY 已废弃：主色/辅色现在都由 ACCENT 一个值推导
  //   （--glass-accent-rgb / -strong / -alt / -deep），见 themes/Glass/style.js。
  LIQUID_GLASS_ACCENT: process.env.NEXT_PUBLIC_THEME_LIQUID_GLASS_ACCENT || '#241d17',
  LIQUID_GLASS_ACCENT_AUTO: false,
  LIQUID_GLASS_FALLBACK_ACCENT: '#241d17',

  // 菜单配置
  LIQUID_MENU_CATEGORY: true,
  LIQUID_MENU_TAG: true,
  LIQUID_MENU_ARCHIVE: true,
  LIQUID_MENU_SEARCH: true,

  // 侧边栏
  LIQUID_RIGHT_BAR: true,

  // 导航类型
  LIQUID_NAV_TYPE: process.env.NEXT_PUBLIC_THEME_LIQUID_NAV_TYPE || 'autoCollapse',

  // 文章列表封面
  LIQUID_POST_LIST_COVER: true,

  // 文章列表预览
  LIQUID_POST_LIST_PREVIEW: true,

  // 推荐文章
  LIQUID_ARTICLE_RECOMMEND_POSTS: true,

  // 玻璃模糊强度
  LIQUID_BLUR_INTENSITY: '16px',

  // 玻璃透明度
  LIQUID_GLASS_OPACITY: '0.65',

  // ===== 折射（SVG 透镜）=====
  LIQUID_LENS_TOUCH: true, // 触屏是否启用折射（低端机掉帧可设 false，退回 CSS blur）
  LIQUID_LENS_RASTER_SCALE: 0.5, // 位移图光栅倍率，0.5 → 像素数 1/4，视觉无损
  LIQUID_LENS_FLOOR: 0, // 内部位移下限；0 = 原版（只有边缘折射、中间不动）

  // ===== 全站背景壁纸（themes/Glass/style.js 里的 #theme-glass background）=====
  // 默认直接拿 Notion 站点封面当全站壁纸（和 Hexo 主题的 banner 一个路子）：
  // 取值优先级 = Notion 数据库 cover > 数据库页面 page_cover > HOME_BANNER_IMAGE。
  // 关掉它才回退到内置渐变壁纸。
  LIQUID_BG_FROM_NOTION: true,
  // 手动指定壁纸 URL，优先级高于 Notion 封面（留空 = 用 Notion 封面）。
  // 注意：透镜折射采样的是这块背景，纯色/纯渐变背景本身没有细节可折射，
  // 只有文字和卡片边缘能看出折射；有纹理的图能让整条底栏的折射更明显。
  LIQUID_BG_IMAGE: process.env.NEXT_PUBLIC_THEME_LIQUID_BG_IMAGE || '',
  // 壁纸蒙版：图片模式下叠在图片之上，压低图片对比度，保证纸面上的文字仍然可读。
  // 之前 0.28 的冷白蒙版 + 冷蓝天空壁纸 = 整页发白、卡片像 A4 纸贴在阴天里。
  // 改成偏暖的米色蒙版（数值提高）：照片变成"窗外的暖光"，纸面才有落点。
  LIQUID_BG_VEIL: process.env.NEXT_PUBLIC_THEME_LIQUID_BG_VEIL || 'rgba(238,229,215,0.26)',
  LIQUID_BG_VEIL_DARK: process.env.NEXT_PUBLIC_THEME_LIQUID_BG_VEIL_DARK || 'rgba(8,7,6,0.74)',

  // 翻页模式每页文章数（优先级：Notion 配置 > 此处 > conf/post.config.js）
  // 站点文章较少时把它调小，保证能翻页（例如 12 篇 → 6/页 → 2 页）
  POSTS_PER_PAGE: 6,

  // 文章列表默认排列：'list' 纵向列表 | 'hover' 网格悬停展开（其余卡片模糊）
  POST_LIST_LAYOUT: 'list',

  // 首页滚动容器（玻璃卡片列表，实时折射页面背景）
  LIQUID_SCROLL_CONTAINER: true,

  // 滚动容器高度（px）
  LIQUID_SCROLL_CONTAINER_HEIGHT: 360
}
export default CONFIG
