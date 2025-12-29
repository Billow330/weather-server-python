# MCP Excel to JSON

一个 MCP (Model Context Protocol) 服务器，可以将 Excel 文件（.xlsx 或 .xls）转换为 JSON 格式。

## ✨ 特性

- ✅ 支持 `.xlsx` 和 `.xls` 格式
- ✅ 自动检测工作表
- ✅ 支持指定工作表名称
- ✅ 自动过滤空列和空值
- ✅ 提供优化工具，减少文件大小
- ✅ 完整的 MCP 集成

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 作为 MCP 服务器使用

1. **配置 MCP 客户端**（如 Cursor、Claude Desktop）

在 MCP 配置文件中添加：

```json
{
  "mcpServers": {
    "excel-json": {
      "command": "node",
      "args": ["path/to/mcp-excel-json/server.js"]
    }
  }
}
```

2. **重启客户端**，然后就可以在对话中直接使用 `excel_to_json` 工具了。

### 直接使用转换工具

```bash
# 基本用法
node convert.js 你的文件.xlsx

# 指定输出路径
node convert.js 你的文件.xlsx output.json

# 指定工作表
node convert.js 你的文件.xlsx output.json Sheet1
```

## 📖 工具说明

### `excel_to_json` 工具参数

- `excelPath` (必需): Excel 文件路径（绝对或相对路径）
- `sheet` (可选): 工作表名称，默认为第一个工作表
- `outputPath` (可选): 输出 JSON 路径，默认为同目录下的同名 .json 文件

## 🛠️ 其他工具

### 优化 JSON 文件

如果转换后的 JSON 文件包含大量空列，可以使用优化工具：

```bash
node optimize-json-v2.js
```

这将：
- 移除所有空列
- 移除 null 值
- 过滤空记录
- 大幅减少文件大小（通常可减少 99%+）

### 测试工具

```bash
# 测试转换功能
node test-excel-to-json.js

# 测试 MCP 连接
node test-mcp-connection.js
```

## 📚 文档

项目文件位于 `mcp-excel-json/` 目录下：
- [快速开始指南](mcp-excel-json/快速开始.md) - 详细的使用说明
- [MCP 使用指南](mcp-excel-json/MCP使用指南.md) - MCP 服务器使用说明
- [使用说明](mcp-excel-json/使用说明.md) - 完整的功能说明

## 📋 项目结构

```
mcp-excel-json/
├── server.js              # MCP 服务器主文件
├── convert.js             # 命令行转换工具
├── optimize-json-v2.js    # JSON 优化工具
├── test-excel-to-json.js  # 测试脚本
├── package.json           # 项目配置
└── README.md              # 项目说明
```

## 🔧 依赖

- `@modelcontextprotocol/sdk` - MCP SDK
- `xlsx` - Excel 文件处理库

## 📝 许可证

MIT

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**注意**: Excel 文件和生成的 JSON 文件不会被提交到仓库（已在 .gitignore 中排除）。
