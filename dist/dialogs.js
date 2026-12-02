let actions;
let dialog;
let dialogEvents;
let returnFocus;

const cuisines = ["川湘菜", "中式快餐", "日式料理", "粉面", "轻食", "东南亚菜", "粤式点心", "韩式料理"];
const tastes = ["不辣", "微辣", "香辣"];

export function initDialogs(callbacks) {
  actions = callbacks;
  dialog = document.getElementById("dialog");
  dialog.classList.add("meal-dialog");
  dialog.setAttribute("aria-labelledby", "meal-dialog-title");
  dialogEvents?.abort();
  dialogEvents = new AbortController();
  const options = { signal: dialogEvents.signal };
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  }, options);
  dialog.addEventListener("close", () => {
    if (!dialog.open && returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  }, options);
}

const esc = value => actions.esc(String(value ?? ""));
const icon = name => actions.icon(name);

function show(title, content, kind) {
  if (!dialog.open) returnFocus = document.activeElement;
  dialog.innerHTML = `<div class="meal-panel" data-kind="${kind}">
    <header class="meal-header">
      <h2 id="meal-dialog-title" tabindex="-1">${esc(title)}</h2>
      <button type="button" class="meal-close" aria-label="关闭弹窗">${icon("x")}</button>
    </header>
    <div class="meal-body">${content}</div>
  </div>`;
  dialog.querySelector(".meal-close").addEventListener("click", () => dialog.close());
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector("h2").focus({preventScroll: true});
  return dialog.querySelector(".meal-body");
}

function photo(dish, className) {
  if (!dish.image) return "";
  return `<img class="${className}" src="${esc(dish.image)}" alt="${esc(dish.name)}" loading="lazy">`;
}

function sourceNote(state) {
  return state.dataSource === "meituan"
    ? "当前菜单来自美团附近餐厅。"
    : "当前使用上海示例菜单，距离以示例地点为准。";
}

export function openDetails(dish, isResult = false) {
  const state = actions.getState();
  const saved = state.favorites.some(item => item.id === dish.id);
  const tags = [dish.category, dish.taste, dish.vegetarian && "素食"].filter(Boolean);
  const metadata = [
    dish.rating != null && `★ ${esc(Number(dish.rating).toFixed(1))}`,
    dish.distance != null && `${esc(dish.distance)} km`,
    dish.minutes != null && `约 ${esc(dish.minutes)} 分钟`
  ].filter(Boolean);
  const body = show(isResult ? "今天就吃它！" : "菜品详情", `
    <div class="meal-feature">
      ${photo(dish, "meal-feature-image")}
      <div class="meal-feature-info">
        <p class="meal-store">${esc(dish.store)}</p>
        <h3>${esc(dish.name)}</h3>
        <div class="meal-tags">${tags.map(tag => `<span>${esc(tag)}</span>`).join("")}</div>
        <strong class="meal-price"><small>¥</small>${esc(dish.price)}</strong>
      </div>
    </div>
    ${metadata.length ? `<p class="meal-metadata">${metadata.map(item => `<span>${item}</span>`).join("")}</p>` : ""}
    ${dish.description ? `<p class="meal-description">${esc(dish.description)}</p>` : ""}
    <div class="meal-actions">
      <button type="button" class="meal-button meal-save" aria-pressed="${saved}">${icon("heart")}<span>${saved ? "已收藏" : "收藏"}</span></button>
      <button type="button" class="meal-button meal-primary" data-action="choose">就吃这家</button>
    </div>
    ${isResult ? '<button class="meal-text-button meal-spin" type="button">再转一次</button>' : ""}`, "detail");
  const favorite = body.querySelector(".meal-save");
  favorite.onclick = () => {
    const nowSaved = actions.onToggleFavorite(dish);
    favorite.setAttribute("aria-pressed", String(nowSaved));
    favorite.querySelector("span").textContent = nowSaved ? "已收藏" : "收藏";
  };
  body.querySelector('[data-action="choose"]').onclick = () => {
    dialog.close();
    actions.onConfirm(dish);
  };
  const spin = body.querySelector(".meal-spin");
  if (spin) spin.onclick = () => {
    dialog.close();
    actions.onSpin();
  };
}

function limitOptions(values, current, unit) {
  const number = current == null || current === "" ? NaN : Number(current);
  const options = new Set(values);
  if (Number.isFinite(number)) options.add(number);
  return '<option value="">不限</option>' + [...options].sort((a, b) => a - b).map(value =>
    `<option value="${value}"${value === number ? " selected" : ""}>${value} ${unit}以内</option>`
  ).join("");
}

function namedOptions(values, current) {
  return '<option value="all">不限</option>' + values.map(value =>
    `<option value="${esc(value)}"${value === current ? " selected" : ""}>${esc(value)}</option>`
  ).join("");
}

export function openPreferences() {
  const state = actions.getState();
  const filters = state.filters;
  const deepseek = Boolean(state.capabilities?.deepseek);
  const body = show("用餐偏好", `<form class="meal-form">
    <div class="meal-fields">
      <label class="meal-field"><span>距离范围</span><select name="distance">${limitOptions([1, 3, 5], filters.distance, "km")}</select></label>
      <label class="meal-field"><span>单份预算</span><select name="maxPrice">${limitOptions([20, 30, 40, 50], filters.maxPrice, "元")}</select></label>
      <label class="meal-field"><span>菜系</span><select name="cuisine">${namedOptions(cuisines, filters.cuisine)}</select></label>
      <label class="meal-field"><span>口味</span><select name="taste">${namedOptions(tastes, filters.taste)}</select></label>
    </div>
    <label class="meal-vegetarian"><span>只看素食</span><input type="checkbox" role="switch" name="vegetarian" ${filters.vegetarian ? "checked" : ""}></label>
    ${deepseek ? `<label class="meal-field meal-extra"><span>告诉 DeepSeek 你的偏好</span>
      <textarea name="preference" maxlength="400" rows="2" placeholder="比如，想吃有汤的，今天不太想吃米饭">${esc(state.preference)}</textarea>
    </label>` : ""}
    <p class="meal-note">${sourceNote(state)}</p>
    <div class="meal-actions"><button class="meal-button" type="button" data-action="reset">重置</button><button class="meal-button meal-primary" type="submit">应用偏好</button></div>
  </form>`, "preferences");
  const form = body.querySelector("form");
  form.querySelector('[data-action="reset"]').onclick = () => {
    for (const element of form.querySelectorAll("select")) element.selectedIndex = 0;
    form.elements.vegetarian.checked = false;
    if (deepseek) form.elements.preference.value = "";
  };
  form.onsubmit = event => {
    event.preventDefault();
    const fields = form.elements;
    const next = {
      ...filters,
      distance: fields.distance.value === "" ? null : Number(fields.distance.value),
      maxPrice: fields.maxPrice.value === "" ? null : Number(fields.maxPrice.value),
      taste: fields.taste.value,
      cuisine: fields.cuisine.value,
      vegetarian: fields.vegetarian.checked
    };
    dialog.close();
    actions.onPreferences({ filters: next, preference: deepseek ? fields.preference.value.trim() : "" });
  };
}

export function openLocation() {
  const state = actions.getState();
  const original = state.location || {};
  let coordinates = Number.isFinite(original.latitude) && Number.isFinite(original.longitude)
    ? { latitude: original.latitude, longitude: original.longitude } : {};
  const body = show("设置用餐位置", `<form class="meal-form">
    <label class="meal-field"><span>地址或附近地标</span><input type="text" name="address" required maxlength="100" autocomplete="street-address" value="${esc(original.label)}" placeholder="例如：上海市静安区静安寺"></label>
    <button type="button" class="meal-button meal-locate">${icon("map-pin")}使用当前位置</button>
    <p class="meal-location-status" role="status"></p>
    <p class="meal-note">${sourceNote(state)}</p>
    <div class="meal-actions"><button class="meal-button" type="button" data-action="cancel">取消</button><button class="meal-button meal-primary" type="submit">确认位置</button></div>
  </form>`, "location");
  const form = body.querySelector("form");
  const input = form.elements.address;
  const locate = body.querySelector(".meal-locate");
  const status = body.querySelector(".meal-location-status");
  let attempt = 0;
  input.oninput = () => {
    attempt++;
    coordinates = {};
    locate.disabled = false;
    status.textContent = "";
    input.setCustomValidity("");
  };
  locate.onclick = () => {
    if (!navigator.geolocation) {
      status.textContent = "浏览器未提供定位，请输入地址或地标。";
      input.focus();
      return;
    }
    const currentAttempt = ++attempt;
    locate.disabled = true;
    status.textContent = "正在获取位置…";
    const active = () => body.isConnected && dialog.open && currentAttempt === attempt;
    navigator.geolocation.getCurrentPosition(({coords}) => {
      if (!active()) return;
      coordinates = {latitude: coords.latitude, longitude: coords.longitude};
      input.value = "当前位置";
      input.setCustomValidity("");
      locate.disabled = false;
      status.textContent = `已定位（${coords.latitude.toFixed(3)}°, ${coords.longitude.toFixed(3)}°），确认后使用。`;
    }, error => {
      if (!active()) return;
      locate.disabled = false;
      status.textContent = error.code === 1 ? "未获得定位授权，可以手动输入地址。" : "暂时无法获取位置，请输入地址或重试。";
    }, { timeout: 10000, maximumAge: 60000 });
  };
  form.querySelector('[data-action="cancel"]').onclick = () => dialog.close();
  form.onsubmit = event => {
    event.preventDefault();
    const label = input.value.trim();
    if (!label) {
      input.setCustomValidity("请输入地址或地标。");
      input.reportValidity();
      return;
    }
    dialog.close();
    actions.onLocation({label, ...coordinates});
  };
}

export function openLibrary(kind) {
  const viewingHistory = kind === "history";
  const state = actions.getState();
  const items = viewingHistory ? state.history : state.favorites;
  const title = viewingHistory ? "抽签记录" : "我的收藏";
  const rows = items.map((dish, index) => `<button type="button" class="meal-library-row" data-index="${index}">
    ${photo(dish, "meal-thumb")}
    <span class="meal-row-info"><strong>${esc(dish.name)}</strong><span>${esc(dish.store)} · ¥${esc(dish.price)}</span></span>
    ${viewingHistory && dish.chosen ? '<span class="meal-chosen">已选定</span>' : ""}
  </button>`).join("");
  const body = show(title, rows ? `<div class="meal-library">${rows}</div>` : `
    <div class="meal-empty">${icon(viewingHistory ? "history" : "heart")}
      <h3>${viewingHistory ? "还没有抽签记录" : "还没有收藏的菜品"}</h3>
      <p>${viewingHistory ? "转动罗盘，抽到的菜品会出现在这里。" : "打开菜品详情，点一下收藏就能在这里找到。"}</p>
      <button type="button" class="meal-button meal-primary">回到罗盘</button>
    </div>`, "library");
  body.onclick = event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.hasAttribute("data-index")) {
      const dish = items[Number(button.dataset.index)];
      if (dish) (actions.onDetail || openDetails)(dish);
    } else {
      dialog.close();
    }
  };
}
