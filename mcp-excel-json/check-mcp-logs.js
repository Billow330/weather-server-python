/**
 * 检查 Cursor MCP 日志和错误信息
 */
import fs from "fs/promises";
import path from "path";

const appData = process.env.APPDATA || process.env.HOME;
const possibleLogPaths = [
  path.join(appData, "Cursor", "logs"),
  path.join(appData, "Cursor", "User", "globalStorage"),
  path.join(process.env.LOCALAPPDATA || "", "Cursor", "logs"),
];

async function checkLogs() {
  console.log("=".repeat(70));
  console.log("Cursor MCP 日志检查工具");
  console.log("=".repeat(70));
  console.log();

  // 检查日志目录
  console.log("🔍 检查日志目录...\n");
  
  for (const logPath of possibleLogPaths) {
    try {
      await fs.access(logPath);
      console.log(`✅ 找到目录: ${logPath}`);
      
      const entries = await fs.readdir(logPath, { withFileTypes: true });
      const logFiles = entries
        .filter(entry => entry.isFile() && (entry.name.endsWith('.log') || entry.name.includes('mcp') || entry.name.includes('error')))
        .map(entry => entry.name);
      
      if (logFiles.length > 0) {
        console.log(`   📄 日志文件: ${logFiles.join(", ")}`);
      } else {
        console.log(`   ℹ️  未找到日志文件`);
      }
      
      // 检查子目录
      const subdirs = entries.filter(entry => entry.isDirectory());
      if (subdirs.length > 0) {
        console.log(`   📁 子目录: ${subdirs.map(d => d.name).join(", ")}`);
      }
      console.log();
    } catch (e) {
      // 目录不存在
    }
  }

  // 检查最近的日志文件
  console.log("📋 查找最近的日志文件...\n");
  
  async function findLogFiles(dir, depth = 0) {
    if (depth > 3) return [];
    const files = [];
    try {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isFile() && (entry.name.endsWith('.log') || entry.name.includes('mcp'))) {
          try {
            const stats = await fs.stat(fullPath);
            files.push({ path: fullPath, name: entry.name, size: stats.size, mtime: stats.mtime });
          } catch (e) {}
        } else if (entry.isDirectory() && !entry.name.startsWith('.')) {
          files.push(...await findLogFiles(fullPath, depth + 1));
        }
      }
    } catch (e) {}
    return files;
  }

  const allLogFiles = [];
  for (const logPath of possibleLogPaths) {
    try {
      allLogFiles.push(...await findLogFiles(logPath));
    } catch (e) {}
  }

  // 按修改时间排序
  allLogFiles.sort((a, b) => b.mtime - a.mtime);

  if (allLogFiles.length > 0) {
    console.log(`找到 ${allLogFiles.length} 个日志文件，显示最近 10 个:\n`);
    for (const file of allLogFiles.slice(0, 10)) {
      console.log(`📄 ${file.name}`);
      console.log(`   路径: ${file.path}`);
      console.log(`   大小: ${(file.size / 1024).toFixed(2)} KB`);
      console.log(`   修改时间: ${file.mtime.toLocaleString()}`);
      console.log();
    }

    // 检查最新的日志文件中是否有 MCP 相关内容
    console.log("🔍 检查最新日志文件中的 MCP 相关内容...\n");
    for (const file of allLogFiles.slice(0, 3)) {
      try {
        const content = await fs.readFile(file.path, 'utf-8');
        const lines = content.split('\n');
        const mcpLines = lines.filter(line => 
          line.toLowerCase().includes('mcp') || 
          line.toLowerCase().includes('excel-json') ||
          line.toLowerCase().includes('model context') ||
          line.toLowerCase().includes('error') ||
          line.toLowerCase().includes('failed')
        );
        
        if (mcpLines.length > 0) {
          console.log(`📄 ${file.name} 中的相关行 (最近 20 行):`);
          console.log("-".repeat(70));
          mcpLines.slice(-20).forEach(line => {
            if (line.trim()) {
              console.log(line.substring(0, 200)); // 限制长度
            }
          });
          console.log("-".repeat(70));
          console.log();
        }
      } catch (e) {
        console.log(`⚠️  无法读取 ${file.name}: ${e.message}\n`);
      }
    }
  } else {
    console.log("❌ 未找到日志文件\n");
  }

  // 检查 MCP 服务器是否能正常启动
  console.log("🧪 测试 MCP 服务器启动...\n");
  try {
    const { spawn } = await import('child_process');
    const serverPath = path.join(process.cwd(), 'server.js');
    
    console.log(`尝试启动: node ${serverPath}`);
    const proc = spawn('node', [serverPath], {
      stdio: ['pipe', 'pipe', 'pipe'],
      timeout: 2000
    });

    let output = '';
    proc.stdout.on('data', (data) => {
      output += data.toString();
    });
    proc.stderr.on('data', (data) => {
      output += data.toString();
    });

    // 发送一个简单的请求来测试
    setTimeout(() => {
      proc.stdin.write(JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {}
      }) + '\n');
    }, 100);

    await new Promise(resolve => setTimeout(resolve, 1500));
    proc.kill();

    if (output) {
      console.log("服务器输出:");
      console.log(output.substring(0, 500));
    } else {
      console.log("✅ 服务器可以启动（无错误输出）");
    }
  } catch (e) {
    console.log(`❌ 测试失败: ${e.message}`);
  }

  console.log("\n" + "=".repeat(70));
  console.log("检查完成");
  console.log("=".repeat(70));
  console.log("\n💡 提示:");
  console.log("   1. 如果看到错误信息，请检查:");
  console.log("      - Node.js 是否正确安装");
  console.log("      - server.js 文件是否存在");
  console.log("      - 依赖是否已安装 (npm install)");
  console.log("   2. 重启 Cursor 后，MCP 服务器应该会自动启动");
  console.log("   3. 如果仍有问题，可以在 Cursor 中查看开发者工具 (Help > Toggle Developer Tools)");
}

checkLogs().catch(console.error);

