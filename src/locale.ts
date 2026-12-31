import { selectLocale } from "mini-game-framework";
import zhLogo from "./assets/title.webp";
import enLogo from "./assets/title-en.svg";
const zh = {
  name: "万物清洁大师",
  logo: zhLogo,
  loading: "准备清洁工具…",
  error: "加载失败，点此重试",
  change: "EN",
  changeLabel: "Switch to English",
  meter: "清洁度",
  levelNames: ["小鱼运动鞋", "机械键盘", "小鱼硬币", "毛绒水獭"],
  levelMenu: "选择关卡",
  coin: {
    label: "小鱼硬币，拖动工具清洁",
    tools: ["刷洗", "冲水", "抛光"],
    steps: [
      "刷开浮雕上的铜绿",
      "冲掉泡沫，露出小鱼",
      "打圈抛光，擦亮年份",
      "闪闪发亮！按住看原样",
    ],
    again: "再洗一次",
    confirm: "重新清洁硬币？",
  },
  otter: {
    label: "毛绒水獭，拖动工具清洁",
    tools: ["刷洗", "冲水", "梳毛"],
    steps: [
      "轻刷绒毛上的泥点",
      "冲净水獭身上的泡沫",
      "从头到尾顺毛梳开",
      "蓬松如新！按住看原样",
    ],
    again: "再洗一次",
    confirm: "重新清洁水獭？",
  },
  next: "下一关",
  back: "回到第一关",
  cancel: "取消",
  keyboard: {
    label: "机械键盘，拖动工具清洁",
    tools: ["扫灰", "吸尘", "擦拭"],
    steps: [
      "沿键缝轻扫，把灰扫出来",
      "按住吸走四周的碎屑",
      "滑动软布，擦亮键帽",
      "清洁完成！按住看原样",
    ],
    again: "再清一次",
    confirm: "重新清洁键盘？",
  },
  restart: "重新开始",
  shoe: "小鱼运动鞋，拖动工具清洁",
  tools: ["刷洗", "冲水", "擦干"],
  again: "再洗一次",
  confirm: "重新清洗这双鞋？",
  resume: "继续清洁",
  unmute: "开启声音",
  mute: "静音",
  steps: [
    "来回刷洗鞋面",
    "按住喷水，冲掉泡沫",
    "滑动毛巾，擦干水珠",
    "焕然一新！按住鞋子看原样",
  ],
  wait: "先完成当前步骤，自动换工具",
  done: "这一步已经完成啦",
};
const en: typeof zh = {
  name: "Clean Master",
  logo: enLogo,
  loading: "Getting your tools ready…",
  error: "Couldn’t load the game. Tap to retry.",
  change: "中文",
  changeLabel: "切换到中文",
  meter: "Progress",
  levelNames: ["Fish sneaker", "Keyboard", "Goldfish coin", "Plush otter"],
  levelMenu: "Choose a level",
  coin: {
    label: "Drag to clean the coin",
    tools: ["Scrub", "Rinse", "Polish"],
    steps: [
      "Scrub off the tarnish",
      "Rinse away the suds",
      "Polish in circles",
      "Shiny! Hold to compare",
    ],
    again: "Play again",
    confirm: "Restart the coin?",
  },
  otter: {
    label: "Drag to clean the plush otter",
    tools: ["Scrub", "Rinse", "Fluff"],
    steps: [
      "Brush off the mud",
      "Rinse the otter",
      "Brush from head to tail",
      "So soft! Hold to compare",
    ],
    again: "Play again",
    confirm: "Restart the otter?",
  },
  next: "Next level",
  back: "Level 1",
  cancel: "Cancel",
  keyboard: {
    label: "Drag to clean the mechanical keyboard",
    tools: ["Brush", "Vacuum", "Wipe"],
    steps: [
      "Brush between the keys",
      "Vacuum the edges",
      "Wipe the keycaps clean",
      "Spotless! Hold to compare",
    ],
    again: "Play again",
    confirm: "Restart the keyboard?",
  },
  restart: "Restart",
  shoe: "Drag the tool to clean the goldfish sneaker",
  tools: ["Scrub", "Rinse", "Dry"],
  again: "Wash again",
  confirm: "Start over?",
  resume: "Keep cleaning",
  unmute: "Unmute",
  mute: "Mute",
  steps: [
    "Scrub back and forth",
    "Hold and drag to rinse",
    "Swipe to dry the shoe",
    "Spotless! Hold to compare",
  ],
  wait: "Finish this step to switch tools",
  done: "Already done!",
};
const strings = { zh, en };
const key = "clean-master:language";
let saved = null;
try {
  saved = localStorage.getItem(key);
} catch {}
const url = new URL(location.href);
let language = selectLocale(
  ["zh", "en"] as const,
  "en",
  url.searchParams.get("lang"),
  saved,
  navigator.language,
);
export let copy = strings[language];
function apply() {
  copy = strings[language];
  document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
  document.title = copy.name;
}
apply();
export function switchLanguage() {
  language = language === "zh" ? "en" : "zh";
  apply();
  try {
    localStorage.setItem(key, language);
  } catch {}
  const url = new URL(location.href);
  if (url.searchParams.has("lang")) {
    url.searchParams.set("lang", language);
    history.replaceState(history.state, "", url);
  }
}
