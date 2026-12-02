// Fictional Shanghai restaurant menus, with distances relative to the demo pickup point.
// Menu tuples contain the dish, base price, heat level, description and vegetarian flag.
const menus = [
  {
    category: "川湘菜",
    stores: ["川巷小炒", "椒香里", "巷子川味", "小竹湘厨", "青瓦小炒", "阿湘家常菜", "川南饭铺", "蓉城小馆"],
    dishes: [
      ["招牌辣子鸡", 28, "香辣", "鸡丁炸至金黄，再与干辣椒、花椒一起炒出焦香。"],
      ["花椒小炒鸡", 29, "微辣", "嫩鸡丁配青花椒和杭椒，锅气十足。"],
      ["豆豉青椒鸡", 26, "微辣", "青椒和豆豉爆香后快炒鸡块，咸香下饭。"],
      ["香菇滑鸡饭", 24, "不辣", "鸡肉与香菇焖出浓汁，配一碗热米饭。"],
      ["家常麻婆豆腐", 19, "香辣", "嫩豆腐以豆瓣、花椒和肉末烧入味。"],
      ["鱼香杏鲍菇", 21, "微辣", "杏鲍菇切丝爆炒，糖醋和泡椒提鲜。", true],
      ["干煸四季豆", 20, "微辣", "四季豆煸出焦边，加蒜末和干辣椒翻炒。", true],
      ["小炒黄牛肉", 36, "香辣", "黄牛肉薄切，配香菜、鲜椒和蒜片快炒。"],
      ["蒜香排骨饭", 32, "不辣", "蒜香排骨搭清炒时蔬和米饭。"],
      ["仔姜鸡丁饭", 27, "微辣", "仔姜、鸡丁和青椒鲜炒，清香带辣。"]
    ]
  },
  {
    category: "中式快餐",
    stores: ["阿满卤肉饭", "福里台味", "巷尾饭铺", "小灶便当", "台南饭桌", "稻田小厨", "红瓦便当", "禾记饭铺"],
    dishes: [
      ["古早味卤肉饭", 22, "不辣", "慢卤肉燥浇在米饭上，配半颗卤蛋和青菜。"],
      ["卤肉双拼便当", 29, "不辣", "细切肉燥、卤鸡腿和爽口小菜一盒配齐。"],
      ["香菇肉燥饭", 23, "不辣", "卤汁裹住肉丁与香菇，再铺在热饭上。"],
      ["蒜酥鸡排饭", 25, "不辣", "酥炸鸡排撒蒜酥，配现炒蔬菜。"],
      ["黑椒猪柳饭", 26, "微辣", "黑椒猪柳与洋葱同炒，带一点辛香。"],
      ["素烧双菇饭", 20, "不辣", "双菇红烧收汁，配清炒时蔬和米饭。", true],
      ["红烧狮子头饭", 27, "不辣", "手作肉丸慢火红烧，酱汁浓郁。"],
      ["九层塔三杯鸡", 31, "不辣", "香油、酱油和米酒收汁，再加九层塔提香。"],
      ["香辣肉燥饭", 24, "香辣", "肉燥搭手炒辣酱和酸菜，咸香开胃。"],
      ["葱油手撕鸡饭", 24, "不辣", "鸡腿肉撕成细条，加热葱油拌匀。"]
    ]
  },
  {
    category: "日式料理",
    stores: ["小町食堂", "一叶丼屋", "朝日小灶", "木禾食堂", "山岚定食", "白米食所", "深巷丼饭", "四季饭屋"],
    dishes: [
      ["日式肥牛丼", 29, "不辣", "薄切肥牛和洋葱在甜咸酱汁里炖煮，再铺满米饭。"],
      ["温泉蛋牛丼", 32, "不辣", "软嫩牛肉搭温泉蛋，拌饭时更滑顺。"],
      ["七味葱盐牛丼", 32, "微辣", "牛肉薄片拌葱盐汁，撒少许七味粉。"],
      ["照烧鸡腿丼", 27, "不辣", "鸡腿煎出焦边，再裹上照烧酱。"],
      ["泡菜肥牛饭", 31, "微辣", "酸辣泡菜搭甜口肥牛，配日式米饭。"],
      ["味噌茄子丼", 23, "不辣", "茄子刷甜味噌烤软，配芝麻和葱花。", true],
      ["黄油玉米鸡肉饭", 29, "不辣", "鸡块配玉米粒和黄油，甜咸鲜香。"],
      ["姜烧猪肉饭", 28, "不辣", "猪梅花肉与姜汁、洋葱炒香。"],
      ["菌菇豆腐丼", 24, "不辣", "煎豆腐搭酱烧蘑菇，盖在热米饭上。", true],
      ["辛味牛肉丼", 33, "香辣", "牛肉拌辛口酱汁，再加芝麻和葱丝。"]
    ]
  },
  {
    category: "粉面",
    stores: ["巷口牛肉面", "弄堂面馆", "麦香面社", "一碗好面", "汤面小局", "桥边面坊", "清汤面铺", "手擀面房"],
    dishes: [
      ["红烧牛肉面", 26, "微辣", "大块红烧牛肉配筋道面条，浇上浓汤。"],
      ["清汤牛肉面", 24, "不辣", "清炖牛肉汤搭细面、香菜和薄切牛肉。"],
      ["番茄牛腩面", 28, "不辣", "番茄炖软牛腩，汤头酸甜浓郁。"],
      ["香辣牛杂粉", 25, "香辣", "牛杂慢炖入味，配红油和米粉。"],
      ["葱油拌面", 16, "不辣", "细面拌自制葱油和酱油，撒焦香葱段。", true],
      ["雪菜肉丝面", 20, "不辣", "雪菜与嫩肉丝熬汤，清鲜爽口。"],
      ["菌菇青菜面", 19, "不辣", "菌菇汤搭上海青和细面。", true],
      ["川味担担面", 22, "香辣", "肉臊、芽菜和花椒红油拌匀细面。"],
      ["酸汤肥牛面", 29, "微辣", "酸汤搭肥牛与脆笋，微酸爽辣。"],
      ["麻酱鸡丝凉面", 23, "微辣", "鸡丝、小黄瓜配酱香凉面。"]
    ]
  },
  {
    category: "轻食",
    stores: ["青野轻食", "谷物日记", "叶子厨房", "青禾沙拉", "小绿餐桌", "一隅轻食", "田野碗", "午间谷仓"],
    dishes: [
      ["香煎鸡胸沙拉", 29, "不辣", "香煎鸡胸搭鲜蔬、玉米和清爽油醋汁。"],
      ["黑椒鸡肉谷物碗", 31, "微辣", "鸡肉切片配杂粮和脆生菜。"],
      ["柠檬鸡肉沙拉", 30, "不辣", "柠檬汁和香草腌鸡肉，搭爽脆鲜蔬。"],
      ["牛油果藜麦碗", 34, "不辣", "牛油果搭藜麦、番茄和烤南瓜。", true],
      ["鹰嘴豆蔬菜沙拉", 24, "不辣", "鹰嘴豆、紫甘蓝和小番茄拌柠檬汁。", true],
      ["香料鸡腿能量碗", 32, "微辣", "烤鸡腿肉配糙米和缤纷蔬菜。"],
      ["烤南瓜芝士沙拉", 27, "不辣", "南瓜烤出甜香，搭芝士碎和羽衣甘蓝。", true],
      ["香辣金枪鱼饭碗", 33, "香辣", "金枪鱼搭脆黄瓜，淋香辣酱汁。"],
      ["油醋虾仁沙拉", 36, "不辣", "去壳虾仁搭嫩叶菜，淋意式油醋汁。"],
      ["芝麻豆腐谷物碗", 26, "不辣", "煎豆腐搭糙米、毛豆和芝麻酱。", true]
    ]
  },
  {
    category: "东南亚菜",
    stores: ["椰里南洋", "南洋食记", "小岛咖喱", "蕉叶厨房", "香茅小馆", "一勺南洋", "椰林小厨", "金姜饭屋"],
    dishes: [
      ["椰香咖喱鸡饭", 30, "微辣", "鸡块、土豆和椰浆咖喱炖至软嫩，搭香米。"],
      ["泰式红咖喱牛肉", 36, "香辣", "牛肉与红咖喱同煮，椰奶让汤汁更顺滑。"],
      ["绿咖喱鸡肉饭", 32, "香辣", "新鲜香草与绿咖喱带出清新的辣味。"],
      ["南洋咖喱蔬菜饭", 25, "微辣", "土豆、胡萝卜与花椰菜炖入椰浆咖喱。", true],
      ["香茅鸡扒饭", 29, "不辣", "香茅腌鸡腿煎至金黄，搭香米和小黄瓜。"],
      ["马来牛腩咖喱饭", 35, "微辣", "牛腩慢煮酥软，咖喱汁浓郁。"],
      ["泰式打抛猪肉饭", 28, "香辣", "猪肉末、罗勒与鲜椒快炒，配煎蛋。"],
      ["沙爹鸡肉饭", 30, "不辣", "鸡肉烤至焦香，配花生沙爹酱。"],
      ["菠萝蔬果炒饭", 24, "不辣", "菠萝丁、腰果和时蔬炒香米。", true],
      ["黄咖喱虾仁饭", 37, "微辣", "虾仁和南瓜裹上黄咖喱汁，鲜甜微辣。"]
    ]
  },
  {
    category: "粤式点心",
    stores: ["喜禾点心", "春记茶室", "南窗点心", "好蒸坊", "一盅茶楼", "竹笼小馆", "粤来早茶", "茶楼仔"],
    dishes: [
      ["水晶鲜虾饺", 25, "不辣", "薄透澄皮裹整颗虾仁，竹笼现蒸。"],
      ["鲜虾烧卖双拼", 29, "不辣", "虾饺和猪肉烧卖搭配，鲜甜弹牙。"],
      ["鲜虾红米肠", 26, "不辣", "红米皮裹虾仁和脆网，配甜口酱油。"],
      ["豉汁蒸凤爪", 23, "微辣", "凤爪软糯脱骨，有豆豉和蒜香。"],
      ["香菇素蒸饺", 19, "不辣", "新鲜香菇、胡萝卜和青菜做馅。", true],
      ["蜜汁叉烧包", 18, "不辣", "松软包皮裹蜜汁叉烧粒。"],
      ["糯米鸡", 22, "不辣", "荷叶包裹糯米、香菇与鸡肉蒸熟。"],
      ["芋丝春卷", 18, "不辣", "芋丝、胡萝卜丝卷入薄皮炸香。", true],
      ["艇仔粥配油条", 24, "不辣", "绵滑粥底搭鱼片、花生和油条。"],
      ["豉汁蒸排骨", 26, "微辣", "鲜排骨用豆豉、蒜蓉和鲜椒蒸香。"]
    ]
  },
  {
    category: "韩式料理",
    stores: ["首尔小灶", "汉江饭桌", "暖石拌饭", "金家小厨", "米粒韩食", "小城韩屋", "杏仁韩餐", "米香石锅"],
    dishes: [
      ["石锅烤肉拌饭", 32, "微辣", "烤肉、时蔬和煎蛋铺满米饭，拌上韩式辣酱。"],
      ["韩式肥牛拌饭", 30, "微辣", "肥牛、豆芽和菠菜拌饭，味道咸鲜。"],
      ["酱烧鸡肉拌饭", 26, "不辣", "鸡肉以甜酱油腌烤，配时令蔬菜。"],
      ["泡菜五花肉拌饭", 32, "香辣", "五花肉和泡菜炒香，盖在热饭上。"],
      ["山野素拌饭", 25, "不辣", "蕨菜、胡萝卜和豆芽拌入芝麻油。", true],
      ["芝士辣鸡饭", 32, "香辣", "辣酱鸡肉上铺芝士，趁热拌匀。"],
      ["烤蘑菇拌饭", 24, "不辣", "微焦口蘑搭菠菜、海苔与米饭。", true],
      ["酱香烤牛肉饭", 35, "不辣", "梨汁腌牛肉炒洋葱，搭海苔碎。"],
      ["韩式鱿鱼拌饭", 34, "香辣", "鱿鱼与韩式辣椒酱快炒，鲜辣开胃。"],
      ["泡菜吞拿鱼炒饭", 28, "微辣", "金枪鱼和微酸泡菜同炒，撒上海苔。"]
    ]
  }
];

const nearbyDistances = [0.8, 0.6, 1.2, 0.9, 1.4, 1.6, 1.1, 1.3];

export const catalog = menus.flatMap((menu, categoryIndex) =>
  menu.stores.flatMap((store, storeIndex) => {
    const storeId = `shop-${categoryIndex + 1}-${storeIndex + 1}`;
    const distance = storeIndex === 0
      ? nearbyDistances[categoryIndex]
      : Number((0.35 + ((storeIndex * 41 + categoryIndex * 19) % 45) / 10).toFixed(1));
    const rating = Number((4.6 + ((categoryIndex + storeIndex + 2) % 4) / 10).toFixed(1));
    const minutes = 15 + Math.round(distance * 4) + (storeIndex % 3) * 2;
    return Array.from({length: 6}, (_, index) => {
      const dishIndex = (index + storeIndex * 3) % menu.dishes.length;
      const [name, basePrice, taste, description, vegetarian = false] = menu.dishes[dishIndex];
      return {
        id: `${storeId}-${dishIndex + 1}`, storeId, store, shortStore: store,
        name, category: menu.category, price: basePrice + storeIndex % 4, distance,
        taste, rating, minutes, vegetarian, image: `assets/food-${categoryIndex}.webp`,
        description
      };
    });
  })
);

export const initialBatch = menus.map((_, index) =>
  catalog.find(dish => dish.id === `shop-${index + 1}-1-1`)
);

function numericLimit(value) {
  if (value == null || value === "") return Infinity;
  const number = Number(value);
  return Number.isFinite(number) ? number : Infinity;
}

function acceptsOption(selection, value) {
  return !selection || selection === "all" || selection === "不限" ||
    (Array.isArray(selection) ? !selection.length || selection.includes(value) : selection === value);
}

export function filterCatalog(list, filter = {}) {
  const distance = numericLimit(filter.distance);
  const price = numericLimit(filter.maxPrice);
  return list.filter(dish =>
    dish.distance <= distance && dish.price <= price &&
    acceptsOption(filter.cuisine, dish.category) && acceptsOption(filter.taste, dish.taste) &&
    (!filter.vegetarian || dish.vegetarian)
  );
}

function shuffled(items, rng) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function chooseBatch(list, previousIds = [], rng = Math.random) {
  const previous = new Set(previousIds);
  const stores = new Map();
  for (const dish of list) {
    if (!stores.has(dish.storeId)) stores.set(dish.storeId, []);
    stores.get(dish.storeId).push(dish);
  }

  const categories = new Map();
  for (const dishes of shuffled(stores.values(), rng)) {
    const fresh = dishes.filter(dish => !previous.has(dish.id));
    const choices = fresh.length ? fresh : dishes;
    const dish = choices[Math.floor(rng() * choices.length)];
    const seenStore = previous.has(dish.storeId) || fresh.length !== dishes.length;
    if (!categories.has(dish.category)) categories.set(dish.category, []);
    categories.get(dish.category).push({dish, seenStore});
  }

  // Prefer new restaurants within a cuisine. Sample cuisines in rounds so a large
  // chain or a restaurant with a long menu cannot take over the wheel.
  const groups = shuffled(categories.values(), rng);
  for (const group of groups) group.sort((a, b) => Number(a.seenStore) - Number(b.seenStore));
  const result = [];
  for (let round = 0; result.length < 8; round++) {
    let added = false;
    for (const group of groups) {
      if (group[round]) {
        result.push(group[round].dish);
        added = true;
        if (result.length === 8) break;
      }
    }
    if (!added) break;
  }
  return result;
}
