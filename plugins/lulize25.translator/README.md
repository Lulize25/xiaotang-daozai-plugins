# AI翻译

在岛仔状态页里粘贴原文，一键翻译成目标语言；原文与译文各有一个文本框，译文可选中、可复制。

## 功能

- 「译自 / 译为」语言芯片：自动检测、中文、英文、日文、韩文、法文、德文。
- 原文框在上、译文框在下；有译文时可点「复制译文」。
- 模型名称可在插件设置里修改。
- 译文上限 1000 字，入库前会去掉 Markdown 加粗、标题等标记，只保留纯文本。

## 前置：本机中转服务

插件**不直接访问公网**，翻译请求发给用户本机的中转服务（OpenAI 兼容 `/v1/chat/completions` 的桥接）：

- 默认读地址：`http://127.0.0.1:18990/poll`
- 写路径：`/translate`（由清单 `writeSources` 声明）
- 中转服务需要用户自行准备并启动，不随插件打包。
- 参考实现（MIT，单文件 Python 标准库脚本）：https://gist.github.com/Lulize25/72fcf3224d90736eec5e58f97f07d239

### 授权数据源

设置 → 插件 → 已安装 → AI翻译 → 授权数据源：

- 读地址：`http://127.0.0.1:18990/poll`
- 写路径：`/translate`
- 配对凭据：填写上游服务的 API Key（由岛仔保存在 Windows 凭据管理器，请求时以 `Authorization: Bearer` 发送给本机中转）

### 数据交换

- 插件向 `POST http://127.0.0.1:18990/translate` 发送 JSON：`text`、`model`、`src_lang`、`target_lang`，返回任务 `id`。
- 插件每 5 秒读取 `GET http://127.0.0.1:18990/poll`，从回执中读取 `id`、`state`（`idle` / `pending` / `done` / `error`）、`text`、`error`、`truncated` 字段。

## 权限与隐私

- 权限：`source.read: loopback`、`source.write: loopback`，仅访问本机回环地址。
- 原文、API Key 只发往用户本机中转，再由中转转发到用户自己配置的上游服务；插件不收集、不上传其他数据。
- 存储上限：原文 1000 字符、译文 1000 字符。

## 设置

| 键 | 名称 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `model` | 模型名称 | `gpt-4o-mini` | 改成上游服务实际可用的模型名 |

## 文件

- `plugin.json` 清单
- `main.js` 逻辑
- `cover.png` 封面
- `LICENSE` MIT
