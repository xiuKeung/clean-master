import { mount } from "./src";
import { copy } from "./src/locale";
const root = document.querySelector("main")!;
root.textContent = copy.loading;
mount(root).catch((e) => {
  console.error(e);
  const retry = document.createElement("button");
  retry.textContent = copy.error;
  retry.onclick = () => location.reload();
  root.replaceChildren(retry);
});
