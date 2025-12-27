/**
 * 检查 MCP 配置状态
 */
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function checkMCPConfig() {
  console.log("=".repeat(70));
  console.log("MCP 配置检查工具");
  console.log("=".repeat(70));
  console.log();

  const appData = process.env.APPDATA || process.env.HOME;
  const possiblePaths = [
    // Cursor MCP 配置路径
    path.join(appData, "Cursor", "User", "globalStorage", "saoudrizwan.claude-dev", "settings", "cline_mcp_settings.json"),
    path.join(appData, "Cursor", "User", "settings.json"),
    // Claude Desktop 配置路径
    path.join(appData, "Claude", "claude_desktop_config.json"),
    // 其他可能的位置
    path.join(appData, ".cursor", "mcp_config.json"),
  ];

  console.log("🔍 正在检查 MCP 配置文件...\n");

  let found = false;
  const serverPath = path.join(__dirname, "server.js");
  const expectedConfig = {
    mcpServers: {
      "excel-json": {
        command: "node",
        args: [serverPath.replace(/\\/g, "\\\\")]
      }
    }
  };

  for (const configPath of possiblePaths) {
    try {
      await fs.access(configPath);
      const content = await fs.readFile(configPath, "utf-8");
      console.log(`✅ 找到配置文件: ${configPath}`);
      
      try {
        const config = JSON.parse(content);
        
        // 检查是否包含 excel-json 配置
        if (config.mcpServers && config.mcpServers["excel-json"]) {
          const excelJsonConfig = config.mcpServers["excel-json"];
          console.log("\n📋 当前配置:");
          console.log(JSON.stringify({ mcpServers: { "excel-json": excelJsonConfig } }, null, 2));
          
          // 检查路径是否正确
          const configuredPath = excelJsonConfig.args?.[0]?.replace(/\\\\/g, "\\");
          if (configuredPath === serverPath) {
            console.log("\n✅ 配置正确！MCP 服务器已正确配置。");
            found = true;
          } else {
            console.log("\n⚠️  配置路径不匹配:");
            console.log(`   当前配置: ${configuredPath}`);
            console.log(`   期望路径: ${serverPath}`);
            console.log("\n💡 建议更新配置路径。");
          }
        } else {
          console.log("\n❌ 配置文件中未找到 'excel-json' 服务器配置");
          console.log("\n📝 需要添加的配置:");
          console.log(JSON.stringify(expectedConfig, null, 2));
        }
      } catch (e) {
        console.log(`\n⚠️  配置文件格式错误: ${e.message}`);
      }
      console.log();
      break;
    } catch (e) {
      // 文件不存在，继续检查下一个
    }
  }

  if (!found) {
    console.log("❌ 未找到 MCP 配置文件或配置未完成\n");
    console.log("📝 配置步骤:");
    console.log("   1. 在 Cursor 中，按 Ctrl+Shift+P 打开命令面板");
    console.log("   2. 搜索 'MCP' 或 'Model Context Protocol'");
    console.log("   3. 打开 MCP 设置");
    console.log("   4. 添加以下配置:\n");
    console.log(JSON.stringify(expectedConfig, null, 2));
    console.log("\n   或者手动编辑配置文件（如果知道位置）");
    console.log("\n💡 提示: 配置完成后需要重启 Cursor");
  }

  console.log("\n" + "=".repeat(70));
  console.log("检查完成");
  console.log("=".repeat(70));
}

checkMCPConfig().catch(console.error);

