/**
 * 检查所有可能的 MCP 配置文件位置
 */
import fs from "fs/promises";
import path from "path";

const appData = process.env.APPDATA || process.env.HOME;
const homeDir = process.env.HOME || process.env.USERPROFILE || "";

const possibleConfigPaths = [
  // Cursor 专用 MCP 配置
  path.join(homeDir, ".cursor", "mcp.json"),
  // Cursor settings.json
  path.join(appData, "Cursor", "User", "settings.json"),
  // Claude Desktop 配置
  path.join(appData, "Claude", "claude_desktop_config.json"),
];

async function checkAllConfigs() {
  console.log("=".repeat(70));
  console.log("MCP 配置文件全面检查");
  console.log("=".repeat(70));
  console.log();

  const serverPath = path.join(process.cwd(), "server.js").replace(/\\/g, "\\\\");
  const expectedConfig = {
    command: "node",
    args: [serverPath]
  };

  let foundConfig = false;
  let excelJsonFound = false;

  for (const configPath of possibleConfigPaths) {
    try {
      await fs.access(configPath);
      const content = await fs.readFile(configPath, "utf-8");
      console.log(`✅ 找到配置文件: ${configPath}\n`);
      
      try {
        const config = JSON.parse(content);
        
        // 检查是否有 mcpServers
        if (config.mcpServers) {
          console.log(`📋 配置的 MCP 服务器:`);
          Object.keys(config.mcpServers).forEach(name => {
            const serverConfig = config.mcpServers[name];
            console.log(`   - ${name}`);
            if (name === "excel-json") {
              excelJsonFound = true;
              console.log(`     ✅ excel-json 已配置`);
              console.log(`     命令: ${serverConfig.command}`);
              console.log(`     参数: ${JSON.stringify(serverConfig.args)}`);
              
              // 检查路径是否正确
              const configuredPath = serverConfig.args?.[0]?.replace(/\\\\/g, "\\");
              const expectedPath = serverPath.replace(/\\\\/g, "\\");
              if (configuredPath === expectedPath) {
                console.log(`     ✅ 路径正确`);
              } else {
                console.log(`     ⚠️  路径可能不匹配`);
                console.log(`        当前: ${configuredPath}`);
                console.log(`        期望: ${expectedPath}`);
              }
            }
          });
          console.log();
          
          if (!excelJsonFound) {
            console.log(`❌ 未找到 'excel-json' 服务器配置\n`);
            console.log(`📝 需要添加的配置:`);
            console.log(JSON.stringify({ "excel-json": expectedConfig }, null, 2));
            console.log();
          }
        } else {
          console.log(`⚠️  配置文件中没有 'mcpServers' 字段\n`);
        }
        
        foundConfig = true;
      } catch (e) {
        console.log(`⚠️  配置文件格式错误: ${e.message}\n`);
      }
    } catch (e) {
      // 文件不存在
    }
  }

  if (!foundConfig) {
    console.log("❌ 未找到任何 MCP 配置文件\n");
  }

  console.log("=".repeat(70));
  console.log("检查完成");
  console.log("=".repeat(70));
  
  if (!excelJsonFound && foundConfig) {
    console.log("\n💡 建议:");
    console.log("   在找到的配置文件中添加 'excel-json' 服务器配置");
  }
}

checkAllConfigs().catch(console.error);
