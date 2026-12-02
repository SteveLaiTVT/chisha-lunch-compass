# 吃啥罗盘

吃啥罗盘按距离、预算、菜系、辣度和素食要求筛选菜品，从不同餐厅中最多选出八道放入转盘。项目内置上海示例菜单，共 64 家虚构餐厅、384 道菜。收藏、抽签记录和用餐偏好保存在当前浏览器。

## 本地启动

使用 Node.js 22 或更高版本。在解压后的目录运行以下命令，然后访问 `http://localhost:3000`。

```sh
npm run dev
```

项目使用 Node 内置模块，可以直接启动。指定监听地址与端口时，可运行 `npm run dev -- --host 127.0.0.1 --port 3200`。

## 在线服务配置

通过服务端环境变量配置真实菜单和模型。使用本地 `.env` 时，运行 `node --env-file=.env scripts/dev.mjs`。托管环境可使用相同名称的 Worker 绑定。

| 变量 | 用途 |
| --- | --- |
| `MEITUAN_CATALOG_URL` | 已接入美团授权渠道的菜单适配服务 HTTPS 地址 |
| `MEITUAN_API_TOKEN` | 调用该适配服务的 Bearer 凭据 |
| `DEEPSEEK_API_KEY` | 调用 DeepSeek 的服务端 API 密钥 |
| `DEEPSEEK_MODEL` | 可选，账户可用且支持 JSON 输出的模型名称 |

两项美团配置均就绪时，服务端向适配服务发起 `POST`，使用 `Content-Type: application/json` 与 `Authorization: Bearer <token>`。适配服务负责美团渠道侧的应用授权、签名、地址解析和菜单转换。浏览器定位经用户操作后获取，手动输入时只提供地址文字。

请求示例

```json
{"location":{"label":"上海 · 静安寺","latitude":31.224,"longitude":121.445}}
```

响应示例

```json
{
  "items": [{
    "id": "sku-101",
    "storeId": "shop-8",
    "store": "示例食堂",
    "name": "红烧牛肉面",
    "category": "粉面",
    "price": 26,
    "distance": 0.8,
    "taste": "微辣",
    "vegetarian": false,
    "rating": 4.7,
    "minutes": 28,
    "description": "炖牛肉搭配手工面"
  }]
}
```

每道菜需要稳定的菜品与店铺 ID、店名、菜名、菜系、人民币价格和公里距离。可选字段还包括 `shortStore` 与 HTTPS 图片地址 `image`。辣度支持“不辣”“微辣”“香辣”。菜系值见 `dist/catalog.js`。字段值应与前端筛选选项一致。

服务端先应用全部硬性条件，再将符合要求的候选菜品和用户填写的偏好交给 DeepSeek。模型响应只接受候选范围内的菜品 ID，并按店铺去重。未配置模型或模型调用失败时，使用本地随机筛选。未配置授权菜单或菜单请求失败时，界面展示内置示例菜单并标明数据来源。

## 源码与构建

- `dist/index.html`、`dist/*.css`、`dist/*.js` 和 `dist/assets/` 包含前端源码及静态资源。
- `server/api.mjs` 提供服务状态和菜单推荐接口。
- `npm run build` 生成 `dist/server/index.js`，并将包含构建成果及 Sites 清单的压缩包写入系统临时目录。此步骤使用系统 `tar` 工具。
- `licenses/` 包含所用标题字体的许可。
