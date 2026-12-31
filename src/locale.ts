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
  if (url.searchParams.has("lang")) {
    url.searchParams.set("lang", language);
    history.replaceState(history.state, "", url);
  }
}
