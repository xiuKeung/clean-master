import kitchen from "./assets/kitchen.webp";
import garden from "./assets/garden.webp";
import studio from "./assets/studio.webp";
import heirlooms from "./assets/heirlooms.webp";
import finale from "./assets/finale.webp";
export const albums = { kitchen, garden, studio, heirlooms, finale };
type Album = keyof typeof albums;
// Reuse the same contact point, icon and animation whenever a tool comes back.
export const actions = {
  mud: ["brush", "刷洗", "Scrub", "来回刷开泥斑", "Scrub the muddy spots"],
  tea: ["brush", "去渍", "Scrub", "打圈刷掉茶垢", "Circle the tea rings"],
  rust: ["brush", "除锈", "Scrub", "反复刷开锈斑", "Scrub the rust spots"],
  grit: ["soft", "扫灰", "Dust", "沿缝扫开积灰", "Sweep the dusty seams"],
  pollen: ["soft", "掸粉", "Dust", "轻扫黄色花粉", "Sweep off the pollen"],
  lint: ["roller", "粘毛", "Roll", "上下滚走绒屑", "Roll up and down"],
  hair: ["roller", "除丝", "Roll", "横滚粘起细线", "Roll from side to side"],
  crumbs: ["vac", "吸尘", "Vac", "按住吸走碎屑", "Hold to lift crumbs"],
  sand: ["vac", "吸沙", "Vac", "吸走金色细沙", "Vacuum the sand"],
  chip: ["knife", "铲除", "Lift", "推起凝固的残渣", "Lift the dried crust"],
  sticker: [
    "knife",
    "揭贴",
    "Peel",
    "贴着边揭开旧贴纸",
    "Peel off the stickers",
  ],
  scale: ["hammer", "敲除", "Chip", "点敲坚硬的结块", "Tap the hard deposits"],
  soap: ["jet", "冲水", "Rinse", "按住冲掉泡沫", "Rinse the suds"],
  jet: ["jet", "冲洗", "Jet", "冲掉缝里的淤泥", "Blast away the silt"],
  dry: ["towel", "吸干", "Dry", "按住吸干大水珠", "Blot the droplets"],
  glass: ["blade", "刮水", "Swipe", "上下刮去水雾", "Swipe up and down"],
  buff: ["cloth", "抛光", "Buff", "打圈擦亮表面", "Buff in circles"],
  body: ["towel", "擦身", "Wipe", "擦净机身上的指纹", "Wipe the camera body"],
  lens: ["cloth", "擦镜", "Lens", "打圈擦净镜面", "Circle the glass"],
  polish: ["towel", "擦亮", "Shine", "擦亮金属边缘", "Shine the metal rim"],
  wipe: ["cloth", "擦净", "Wipe", "擦掉指纹", "Wipe off fingerprints"],
  grain: ["towel", "顺纹", "Wipe", "沿横纹擦净", "Wipe along the grain"],
  oil: ["paint", "养护", "Oil", "顺着纹理刷护理油", "Brush on a fresh coat"],
  paint: [
    "paint",
    "补色",
    "Paint",
    "沿掉色处刷上新漆",
    "Brush over faded areas",
  ],
  nap: ["soft", "梳理", "Fluff", "从上往下梳顺绒毛", "Brush the pile down"],
  breeze: ["soft", "轻扫", "Brush", "从中心往外扫", "Sweep outwards"],
} as const;
export type Action = keyof typeof actions;
export type Tool = (typeof actions)[Action][0];
type Rect = [number, number, number, number];
export interface Recipe {
  album: Album;
  bounds: Rect;
  names: [string, string];
  steps: Action[];
  // Optional local detail in fractions of the fitted artwork.
  detail?: [number, number, number, number];
}
function item(
  album: Album,
  bounds: Rect,
  zh: string,
  en: string,
  steps: Action[],
  detail?: Recipe["detail"],
): Recipe {
  return { album, bounds, names: [zh, en], steps, detail };
}
export const catalog = {
  kettle: item("kitchen", [37, 42, 397, 381], "花茶壶", "Teapot", [
    "tea",
    "soap",
    "dry",
  ]),
  pan: item("kitchen", [442, 75, 817, 358], "小铜锅", "Copper pan", [
    "chip",
    "rust",
    "polish",
  ]),
  block: item("kitchen", [849, 75, 1212, 365], "胡萝卜砧板", "Cutting board", [
    "crumbs",
    "grain",
    "oil",
  ]),
  dish: item("kitchen", [36, 443, 379, 791], "锦鲤瓷盘", "Koi plate", [
    "tea",
    "soap",
    "buff",
  ]),
  toaster: item(
    "kitchen",
    [435, 450, 808, 789],
    "面包机",
    "Toaster",
    ["grit", "crumbs", "wipe"],
    [0.5, 0.15, 0.43, 0.13],
  ),
  lemon: item("kitchen", [881, 445, 1185, 782], "柠檬糖罐", "Sugar jar", [
    "chip",
    "soap",
    "dry",
  ]),
  lunch: item("kitchen", [21, 905, 404, 1189], "小兔饭盒", "Bento box", [
    "sticker",
    "mud",
    "soap",
    "dry",
  ]),
  waffle: item("kitchen", [483, 833, 761, 1222], "华夫饼机", "Waffle iron", [
    "chip",
    "grit",
    "crumbs",
    "wipe",
  ]),
  balance: item(
    "kitchen",
    [870, 842, 1191, 1222],
    "厨房秤",
    "Kitchen scale",
    ["grit", "rust", "lens", "polish"],
    [0.5, 0.66, 0.34, 0.3],
  ),
  ball: item("garden", [63, 55, 369, 366], "篮球", "Basketball", [
    "mud",
    "jet",
    "dry",
  ]),
  goggles: item(
    "garden",
    [445, 96, 804, 338],
    "潜水镜",
    "Goggles",
    ["sand", "glass", "lens"],
    [0.5, 0.57, 0.45, 0.36],
  ),
  pack: item("garden", [869, 34, 1213, 379], "登山包", "Daypack", [
    "lint",
    "grit",
    "sand",
    "nap",
  ]),
  deck: item("garden", [34, 479, 400, 793], "阳光滑板", "Skateboard", [
    "sticker",
    "mud",
    "jet",
    "grain",
  ]),
  glove: item("garden", [458, 452, 802, 784], "棒球手套", "Ball glove", [
    "grit",
    "sand",
    "oil",
    "buff",
  ]),
  helmet: item("garden", [854, 454, 1218, 789], "骑行头盔", "Bike helmet", [
    "sticker",
    "jet",
    "dry",
    "buff",
  ]),
  can: item("garden", [19, 877, 407, 1204], "向日葵水壶", "Watering can", [
    "scale",
    "rust",
    "jet",
    "dry",
  ]),
  plant: item(
    "garden",
    [460, 854, 782, 1216],
    "多肉盆栽",
    "Succulent",
    ["pollen", "wipe", "breeze"],
    [0.5, 0.33, 0.48, 0.34],
  ),
  picnic: item("garden", [842, 858, 1230, 1211], "野餐篮", "Picnic basket", [
    "hair",
    "pollen",
    "crumbs",
    "grain",
  ]),
  camera: item(
    "studio",
    [30, 75, 409, 354],
    "胶片相机",
    "Film camera",
    ["grit", "sand", "body", "lens"],
    [0.57, 0.63, 0.24, 0.33],
  ),
  phones: item("studio", [448, 53, 806, 374], "耳机", "Headphones", [
    "lint",
    "crumbs",
    "grit",
    "wipe",
  ]),
  handheld: item(
    "studio",
    [845, 88, 1227, 347],
    "掌机",
    "Handheld",
    ["sticker", "grit", "crumbs", "lens"],
    [0.49, 0.48, 0.24, 0.31],
  ),
  typewriter: item(
    "studio",
    [37, 468, 404, 777],
    "打字机",
    "Typewriter",
    ["hair", "grit", "crumbs", "paint", "wipe"],
    [0.5, 0.7, 0.47, 0.26],
  ),
  uke: item("studio", [441, 436, 815, 799], "尤克里里", "Ukulele", [
    "grit",
    "wipe",
    "oil",
    "buff",
  ]),
  record: item(
    "studio",
    [867, 428, 1209, 798],
    "黑胶唱机",
    "Turntable",
    ["lint", "breeze", "polish", "buff"],
    [0.46, 0.6, 0.4, 0.25],
  ),
  projector: item(
    "studio",
    [42, 844, 399, 1209],
    "放映机",
    "Projector",
    ["grit", "crumbs", "rust", "polish", "lens"],
    [0.88, 0.66, 0.12, 0.18],
  ),
  radio: item(
    "studio",
    [437, 880, 803, 1194],
    "老收音机",
    "Radio",
    ["grit", "sand", "rust", "paint", "grain"],
    [0.5, 0.4, 0.36, 0.25],
  ),
  sub: item(
    "studio",
    [843, 855, 1227, 1187],
    "玩具潜艇",
    "Submarine",
    ["scale", "jet", "paint", "lens"],
    [0.5, 0.62, 0.37, 0.16],
  ),
  pig: item("heirlooms", [35, 61, 384, 371], "小猪储蓄罐", "Piggy bank", [
    "sticker",
    "tea",
    "soap",
    "buff",
  ]),
  bunny: item("heirlooms", [451, 17, 789, 394], "绒毛兔", "Plush bunny", [
    "hair",
    "crumbs",
    "mud",
    "dry",
    "nap",
  ]),
  train: item("heirlooms", [837, 41, 1232, 371], "木头火车", "Toy train", [
    "grit",
    "sticker",
    "grain",
    "paint",
    "buff",
  ]),
  butterfly: item(
    "heirlooms",
    [46, 421, 386, 791],
    "彩玻蝴蝶",
    "Glass butterfly",
    ["grit", "rust", "glass", "polish", "lens"],
    [0.5, 0.54, 0.46, 0.42],
  ),
  pearl: item(
    "heirlooms",
    [442, 431, 806, 790],
    "珍珠贝",
    "Pearl shell",
    ["scale", "sand", "jet", "dry", "buff"],
    [0.5, 0.63, 0.2, 0.2],
  ),
  compass: item(
    "heirlooms",
    [879, 416, 1190, 790],
    "航海罗盘",
    "Compass",
    ["grit", "sand", "rust", "lens", "polish"],
    [0.5, 0.57, 0.38, 0.31],
  ),
  case: item("heirlooms", [23, 837, 405, 1210], "旅行箱", "Suitcase", [
    "sticker",
    "grit",
    "wipe",
    "oil",
    "polish",
  ]),
  cat: item("heirlooms", [461, 828, 781, 1217], "陶瓷招财猫", "Lucky cat", [
    "pollen",
    "tea",
    "soap",
    "dry",
    "buff",
  ]),
  musicbox: item(
    "heirlooms",
    [866, 821, 1211, 1215],
    "天鹅八音盒",
    "Music box",
    ["hair", "grit", "paint", "polish", "lens"],
    [0.5, 0.25, 0.39, 0.23],
  ),
  cushion: item("finale", [41, 72, 473, 453], "月亮靠垫", "Moon pillow", [
    "lint",
    "pollen",
    "crumbs",
    "wipe",
    "nap",
  ]),
  gumball: item(
    "finale",
    [622, 31, 909, 483],
    "糖果机",
    "Candy machine",
    ["sticker", "crumbs", "rust", "paint", "lens"],
    [0.5, 0.34, 0.48, 0.3],
  ),
  carousel: item("finale", [1102, 16, 1470, 487], "旋转木马", "Carousel", [
    "grit",
    "crumbs",
    "paint",
    "wipe",
    "polish",
  ]),
  sailboat: item("finale", [40, 541, 472, 976], "帆船模型", "Model ship", [
    "hair",
    "sand",
    "grain",
    "oil",
    "polish",
  ]),
  watch: item(
    "finale",
    [533, 604, 1002, 897],
    "日晷手表",
    "Sun watch",
    ["grit", "sand", "oil", "polish", "lens"],
    [0.5, 0.53, 0.22, 0.36],
  ),
} satisfies Record<string, Recipe>;
export type NewLevel = keyof typeof catalog;
export const added = Object.keys(catalog) as NewLevel[];
export function isNew(id: string): id is NewLevel {
  return Object.hasOwn(catalog, id);
}
export function translations(id: NewLevel, zh: boolean) {
  const entry = catalog[id],
    lang = zh ? 0 : 1;
  return {
    label: entry.names[lang] + (zh ? "，拖动工具清洁" : " · Drag to clean"),
    tools: entry.steps.map((a) => actions[a][lang + 1]),
    steps: [
      ...entry.steps.map((a) => actions[a][lang + 3]),
      zh ? "焕然一新！按住看原样" : "Spotless! Hold to compare",
    ],
    again: zh ? "再清一次" : "Play again",
    confirm: zh ? "重新清洁这件物品？" : "Start over?",
  };
}
export function frameOf(item: Recipe) {
  const [left, top, right, bottom] = item.bounds,
    w = right - left + 11,
    h = bottom - top + 11;
  const scale = Math.min(956 / w, 578 / h),
    width = w * scale,
    height = h * scale;
  return {
    left: left - 5,
    top: top - 5,
    w,
    h,
    width,
    height,
    x: (1100 - width) / 2,
    y: (720 - height) / 2,
  };
}
export function drawNew(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement,
  recipe: Recipe,
) {
  const f = frameOf(recipe);
  c.drawImage(img, f.left, f.top, f.w, f.h, f.x, f.y, f.width, f.height);
}
