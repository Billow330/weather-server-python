/**
 * 立即转换指定的 Excel 文件
 */
import xlsx from "xlsx";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 使用当前目录下的文件
const excelPath = path.join(__dirname, '"立言计划"第九期（秋季学期）分班名单final.xlsx');

async function convert() {
  try {
    console.log("🔄 开始转换...\n");
    console.log(`📂 Excel 文件: ${excelPath}`);
    
    // 先列出目录中的文件，找到正确的文件名
    const files = await fs.readdir(__dirname);
    const targetFile = files.find(f => f.includes('分班名单') && f.endsWith('.xlsx'));
    
    if (!targetFile) {
      console.log("❌ 未找到文件，当前目录中的 .xlsx 文件：");
      files.filter(f => f.endsWith('.xlsx')).forEach(f => console.log(`   - ${f}`));
      process.exit(1);
    }
    
    const actualPath = path.join(__dirname, targetFile);
    console.log(`✅ 找到文件: ${targetFile}`);
    console.log(`📂 完整路径: ${actualPath}\n`);
    
    // 检查文件是否存在
    await fs.access(actualPath);
    
    // 读取 Excel 文件
    console.log("📖 读取 Excel 文件...");
    const workbook = xlsx.readFile(actualPath, { cellDates: true });
    console.log(`✅ 成功读取文件`);
    console.log(`📊 工作表数量: ${workbook.SheetNames.length}`);
    console.log(`📋 工作表列表: ${workbook.SheetNames.join(", ")}\n`);
    
    // 处理每个工作表
    for (let i = 0; i < workbook.SheetNames.length; i++) {
      const sheetName = workbook.SheetNames[i];
      console.log(`📄 处理工作表 "${sheetName}"...`);
      
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = xlsx.utils.sheet_to_json(worksheet, { defval: null });
      
      console.log(`   ✅ 读取到 ${jsonData.length} 行数据`);
      
      // 显示列信息
      if (jsonData.length > 0) {
        const firstRow = jsonData[0];
        const columns = Object.keys(firstRow);
        console.log(`   📊 列数: ${columns.length}`);
        console.log(`   📝 列名: ${columns.slice(0, 10).join(", ")}${columns.length > 10 ? "..." : ""}`);
      }
      
      // 保存 JSON 文件
      const baseName = path.parse(targetFile).name;
      const outputPath = path.join(
        __dirname,
        `${baseName}_${sheetName}.json`
      );
      
      console.log(`\n💾 保存 JSON 文件...`);
      await fs.writeFile(
        outputPath,
        JSON.stringify(jsonData, null, 2),
        "utf-8"
      );
      console.log(`   ✅ 已保存: ${outputPath}`);
      console.log(`   📊 数据行数: ${jsonData.length}`);
      
      const fileStats = await fs.stat(outputPath);
      console.log(`   💾 文件大小: ${(fileStats.size / 1024).toFixed(2)} KB\n`);
      
      // 显示数据预览
      if (jsonData.length > 0) {
        console.log(`📋 数据预览（前 3 行）:`);
        console.log("-".repeat(70));
        const preview = jsonData.slice(0, 3);
        console.log(JSON.stringify(preview, null, 2));
        console.log("-".repeat(70));
        console.log();
      }
    }
    
    console.log("=".repeat(70));
    console.log("🎉 转换完成！");
    console.log("=".repeat(70));
    
  } catch (error) {
    if (error.code === "ENOENT") {
      console.error("❌ 错误: 文件不存在");
      console.error(`   路径: ${excelPath}`);
      console.error("\n💡 请检查文件路径是否正确");
    } else {
      console.error("❌ 错误:", error.message);
      console.error(error.stack);
    }
    process.exit(1);
  }
}

convert();
