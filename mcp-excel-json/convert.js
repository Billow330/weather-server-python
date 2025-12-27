/**
 * 简单的 Excel 转 JSON 转换工具
 * 使用方法: node convert.js <Excel文件路径> [输出JSON路径] [工作表名称]
 * 
 * 示例:
 *   node convert.js 数据.xlsx
 *   node convert.js 数据.xlsx output.json
 *   node convert.js 数据.xlsx output.json Sheet1
 */

import xlsx from "xlsx";
import fs from "fs/promises";
import path from "path";

async function convertExcelToJson(excelPath, outputPath, sheetName) {
  try {
    console.log("🔄 开始转换...\n");
    
    // 1. 检查文件是否存在
    const resolvedExcelPath = path.resolve(excelPath);
    await fs.access(resolvedExcelPath);
    console.log(`📂 Excel 文件: ${resolvedExcelPath}`);
    
    // 2. 读取 Excel 文件
    const workbook = xlsx.readFile(resolvedExcelPath, { cellDates: true });
    console.log(`📊 工作表列表: ${workbook.SheetNames.join(", ")}`);
    
    // 3. 选择工作表
    const targetSheet = sheetName || workbook.SheetNames[0];
    if (!workbook.Sheets[targetSheet]) {
      throw new Error(`工作表 "${targetSheet}" 不存在`);
    }
    console.log(`📋 使用工作表: ${targetSheet}`);
    
    // 4. 转换为 JSON
    const worksheet = workbook.Sheets[targetSheet];
    const jsonData = xlsx.utils.sheet_to_json(worksheet, { defval: null });
    console.log(`✅ 读取到 ${jsonData.length} 行数据\n`);
    
    // 5. 确定输出路径
    const resolvedOutputPath = outputPath
      ? path.resolve(outputPath)
      : path.join(
          path.dirname(resolvedExcelPath),
          `${path.parse(resolvedExcelPath).name}.json`
        );
    
    // 6. 保存 JSON 文件
    await fs.mkdir(path.dirname(resolvedOutputPath), { recursive: true });
    await fs.writeFile(
      resolvedOutputPath,
      JSON.stringify(jsonData, null, 2),
      "utf-8"
    );
    
    console.log("=".repeat(60));
    console.log("✅ 转换完成！");
    console.log("=".repeat(60));
    console.log(`📁 输出文件: ${resolvedOutputPath}`);
    console.log(`📊 数据行数: ${jsonData.length}`);
    console.log(`💾 文件大小: ${(JSON.stringify(jsonData).length / 1024).toFixed(2)} KB`);
    console.log();
    
    // 7. 显示前几行数据预览
    if (jsonData.length > 0) {
      console.log("📋 数据预览（前 3 行）:");
      console.log("-".repeat(60));
      console.log(JSON.stringify(jsonData.slice(0, 3), null, 2));
      console.log("-".repeat(60));
    }
    
  } catch (error) {
    console.error("❌ 错误:", error.message);
    if (error.code === "ENOENT") {
      console.error(`   文件不存在: ${excelPath}`);
    }
    process.exit(1);
  }
}

// 解析命令行参数
const args = process.argv.slice(2);

if (args.length === 0) {
  console.log("Excel 转 JSON 转换工具");
  console.log("=".repeat(60));
  console.log();
  console.log("使用方法:");
  console.log("  node convert.js <Excel文件路径> [输出JSON路径] [工作表名称]");
  console.log();
  console.log("示例:");
  console.log("  node convert.js 数据.xlsx");
  console.log("  node convert.js 数据.xlsx output.json");
  console.log("  node convert.js 数据.xlsx output.json Sheet1");
  console.log();
  console.log("当前目录的 Excel 文件:");
  process.exit(0);
}

const [excelPath, outputPath, sheetName] = args;
convertExcelToJson(excelPath, outputPath, sheetName);

