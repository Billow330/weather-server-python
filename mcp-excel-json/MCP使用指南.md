# MCP Excel to JSON 使用指南

## 🎯 什么是 MCP？

MCP (Model Context Protocol) 是一个协议，允许 AI 助手（如 Cursor）通过工具来扩展功能。你的 `excel-json` MCP 服务器就是一个工具，可以将 Excel 文件转换为 JSON。

---

## ✅ 使用前检查

### 1. 确认配置已完成

你的 MCP 配置已经在 `c:\Users\billo\.cursor\mcp.json` 中：

```json
{
  "mcpServers": {
    "excel-json": {
      "command": "node",
      "args": ["D:\\AIagent\\mcp-excel-json\\server.js"]
    }
  }
}
```

### 2. 重启 Cursor

**重要**：配置后必须重启 Cursor 才能生效！

---

## 🚀 如何使用

### 方式一：直接在对话中使用（推荐）

在 Cursor 的对话中，直接告诉我你要转换的 Excel 文件，我会自动使用 MCP 工具。

**示例对话：**

```
你：帮我把 "D:\FILM\社工\研团\立言计划\入校人员列表 (集体预约).xls" 转成 JSON

AI：好的，我来帮你转换...
（AI 会自动调用 excel_to_json 工具）
```

### 方式二：明确指定使用工具

你也可以明确要求使用工具：

```
你：使用 excel_to_json 工具转换这个文件：数据.xlsx

AI：好的，正在使用 excel_to_json 工具转换...
```

---

## 📝 实际使用示例

### 示例 1：转换单个文件

**你说：**
> "帮我把 D:\data\销售数据.xlsx 转成 JSON"

**AI 会：**
1. 自动调用 `excel_to_json` 工具
2. 读取 Excel 文件
3. 转换为 JSON
4. 保存到同目录下（如：`销售数据.json`）
5. 告诉你转换结果

### 示例 2：指定输出路径

**你说：**
> "把 数据.xlsx 转成 JSON，保存到 D:\output\result.json"

**AI 会：**
- 使用 `excel_to_json` 工具
- 指定 `outputPath` 参数
- 保存到指定位置

### 示例 3：转换特定工作表

**你说：**
> "转换 数据.xlsx 的 Sheet2 工作表"

**AI 会：**
- 使用 `sheet` 参数指定工作表
- 只转换 Sheet2 的数据

---

## 🔍 如何验证 MCP 是否工作？

### 方法 1：直接测试

在 Cursor 对话中试试：

```
你：帮我转换一个 Excel 文件测试一下，用示例数据.xlsx
```

如果 MCP 正常工作，AI 会调用工具并返回结果。

### 方法 2：查看开发者工具

1. 按 `Ctrl+Shift+P`
2. 输入 "Developer: Toggle Developer Tools"
3. 打开控制台（Console）
4. 查看是否有 MCP 相关的日志

### 方法 3：检查工具是否可用

在对话中问：

```
你：你现在可以使用哪些工具？
```

如果 `excel_to_json` 在列表中，说明配置成功。

---

## ❓ 常见问题

### Q: 为什么我说话后没有反应？

**A:** 可能的原因：
1. **没有重启 Cursor** - 配置后必须重启
2. **文件路径错误** - 确保 Excel 文件存在
3. **MCP 服务器启动失败** - 检查 Node.js 是否正确安装

### Q: 如何知道工具是否被调用？

**A:** 
- 在对话中，AI 会明确说明"正在使用 excel_to_json 工具"
- 或者查看开发者工具的控制台日志

### Q: 转换后的 JSON 文件在哪里？

**A:** 
- 默认：与 Excel 文件同目录，文件名相同但扩展名为 `.json`
- 如果指定了输出路径，则在指定位置

### Q: 支持哪些 Excel 格式？

**A:** 
- `.xlsx` (Excel 2007+)
- `.xls` (Excel 97-2003)

### Q: 如果 Excel 有多个工作表怎么办？

**A:** 
- 默认转换第一个工作表
- 可以指定工作表名称：`转换 数据.xlsx 的 Sheet2`

---

## 🛠️ 工具参数说明

`excel_to_json` 工具支持以下参数：

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `excelPath` | string | ✅ | Excel 文件路径（绝对或相对路径） |
| `sheet` | string | ❌ | 工作表名称，默认第一个工作表 |
| `outputPath` | string | ❌ | 输出 JSON 路径，默认同目录同名.json |

---

## 💡 使用技巧

1. **使用绝对路径**：更可靠，避免路径问题
   ```
   "D:\data\文件.xlsx"
   ```

2. **处理中文路径**：直接使用，MCP 支持中文路径

3. **批量转换**：可以一次说多个文件，AI 会逐个处理

4. **查看结果**：转换后可以直接问 AI 查看 JSON 内容

---

## 🎓 下一步

1. **重启 Cursor**（如果还没重启）
2. **测试使用**：在对话中试试转换一个 Excel 文件
3. **享受便利**：以后需要转换 Excel 时，直接告诉 AI 即可！

---

## 📞 需要帮助？

如果遇到问题：
1. 检查配置文件是否正确
2. 查看开发者工具的错误信息
3. 确认 Node.js 和依赖都已安装
4. 尝试手动运行 `node server.js` 看是否有错误
