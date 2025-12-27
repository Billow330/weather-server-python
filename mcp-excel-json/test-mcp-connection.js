/**
 * 测试 MCP 服务器连接
 */
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log("=".repeat(70));
console.log("MCP 服务器连接测试");
console.log("=".repeat(70));
console.log();

const serverPath = path.join(__dirname, "server.js");
console.log(`启动服务器: ${serverPath}\n`);

const proc = spawn("node", [serverPath], {
  stdio: ["pipe", "pipe", "pipe"],
});

let stdout = "";
let stderr = "";

proc.stdout.on("data", (data) => {
  stdout += data.toString();
});

proc.stderr.on("data", (data) => {
  stderr += data.toString();
});

proc.on("error", (error) => {
  console.error(`❌ 启动失败: ${error.message}`);
  process.exit(1);
});

// 等待服务器启动
setTimeout(() => {
  console.log("📤 发送初始化请求...\n");
  
  const initRequest = {
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: {
        name: "test-client",
        version: "1.0.0",
      },
    },
  };

  proc.stdin.write(JSON.stringify(initRequest) + "\n");

  setTimeout(() => {
    console.log("📥 服务器响应:");
    if (stdout) {
      console.log(stdout);
    } else {
      console.log("(无输出)");
    }

    if (stderr) {
      console.log("\n⚠️  错误输出:");
      console.log(stderr);
    }

    // 测试工具列表
    console.log("\n📤 请求工具列表...\n");
    const toolsRequest = {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/list",
    };

    proc.stdin.write(JSON.stringify(toolsRequest) + "\n");

    setTimeout(() => {
      console.log("📥 工具列表响应:");
      if (stdout) {
        const lines = stdout.split("\n").filter((l) => l.trim());
        lines.slice(-5).forEach((line) => {
          try {
            const json = JSON.parse(line);
            if (json.result && json.result.tools) {
              console.log(`✅ 找到 ${json.result.tools.length} 个工具:`);
              json.result.tools.forEach((tool) => {
                console.log(`   - ${tool.name}: ${tool.description}`);
              });
            } else {
              console.log(line.substring(0, 200));
            }
          } catch (e) {
            console.log(line.substring(0, 200));
          }
        });
      }

      proc.kill();
      console.log("\n✅ 测试完成");
      process.exit(0);
    }, 1000);
  }, 1000);
}, 500);

