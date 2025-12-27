/**
 * Excel 转 JSON 测试脚本
 * 这个脚本演示了如何使用 xlsx 库将 Excel 文件转换为 JSON
 */

import xlsx from "xlsx";
import fs from "fs/promises";
import path from "path";

console.log("=".repeat(60));
console.log("Excel 转 JSON 功能测试");
console.log("=".repeat(60));
console.log();

async function testExcelToJson() {
  try {
    // 步骤 1: 创建测试 Excel 文件
    console.log("📝 步骤 1: 创建测试 Excel 文件...");
    
    const testData = [
      { 姓名: "张三", 年龄: 25, 城市: "北京", 职位: "工程师" },
      { 姓名: "李四", 年龄: 30, 城市: "上海", 职位: "设计师" },
      { 姓名: "王五", 年龄: 28, 城市: "广州", 职位: "产品经理" },
      { 姓名: "赵六", 年龄: 32, 城市: "深圳", 职位: "数据分析师" }
    ];
    
    // 创建工作表
    const worksheet = xlsx.utils.json_to_sheet(testData);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, "员工信息");
    
    // 保存 Excel 文件
    const excelPath = path.join(process.cwd(), "示例数据.xlsx");
    xlsx.writeFile(workbook, excelPath);
    console.log(`   ✅ 已创建: ${excelPath}`);
    console.log(`   📊 包含 ${testData.length} 行数据\n`);
    
    // 步骤 2: 读取 Excel 文件
    console.log("📖 步骤 2: 读取 Excel 文件...");
    const readWorkbook = xlsx.readFile(excelPath, { cellDates: true });
    const sheetName = readWorkbook.SheetNames[0];
    console.log(`   ✅ 工作表名称: ${sheetName}`);
    console.log(`   ✅ 共有 ${readWorkbook.SheetNames.length} 个工作表\n`);
    
    // 步骤 3: 转换为 JSON
    console.log("🔄 步骤 3: 转换为 JSON...");
    const worksheetData = readWorkbook.Sheets[sheetName];
    const jsonData = xlsx.utils.sheet_to_json(worksheetData, { defval: null });
    console.log(`   ✅ 转换成功，共 ${jsonData.length} 条记录\n`);
    
    // 步骤 4: 保存 JSON 文件
    console.log("💾 步骤 4: 保存 JSON 文件...");
    const jsonPath = path.join(process.cwd(), "示例数据.json");
    await fs.writeFile(jsonPath, JSON.stringify(jsonData, null, 2), "utf-8");
    console.log(`   ✅ 已保存: ${jsonPath}\n`);
    
    // 步骤 5: 显示转换结果
    console.log("📋 步骤 5: 转换结果预览");
    console.log("-".repeat(60));
    console.log(JSON.stringify(jsonData, null, 2));
    console.log("-".repeat(60));
    console.log();
    
    // 步骤 6: 验证文件
    console.log("✅ 步骤 6: 验证文件...");
    const jsonContent = await fs.readFile(jsonPath, "utf-8");
    const parsedJson = JSON.parse(jsonContent);
    console.log(`   ✅ JSON 文件有效，包含 ${parsedJson.length} 条记录`);
    console.log(`   ✅ 文件大小: ${(jsonContent.length / 1024).toFixed(2)} KB\n`);
    
    console.log("=".repeat(60));
    console.log("🎉 测试完成！所有功能正常工作！");
    console.log("=".repeat(60));
    console.log();
    console.log("📁 生成的文件：");
    console.log(`   - ${excelPath}`);
    console.log(`   - ${jsonPath}`);
    console.log();
    console.log("💡 提示：");
    console.log("   1. 你可以用任何 Excel 文件替换 '示例数据.xlsx'");
    console.log("   2. 运行 'npm start' 可以启动 MCP 服务器");
    console.log("   3. 在 MCP 客户端中配置后，可以直接调用 excel_to_json 工具");
    
  } catch (error) {
    console.error("❌ 错误:", error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// 运行测试
testExcelToJson();

