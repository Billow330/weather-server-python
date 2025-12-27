/**
 * 演示转换脚本 - 处理指定文件
 */
import xlsx from "xlsx";
import fs from "fs/promises";
import path from "path";

const excelPath = "D:\\FILM\\社工\\研团\\立言计划\\入校人员列表 (集体预约).xls";

async function demoConvert() {
  try {
    console.log("=".repeat(70));
    console.log("Excel 转 JSON 演示");
    console.log("=".repeat(70));
    console.log();
    console.log(`📂 源文件: ${excelPath}`);
    console.log();
    
    // 1. 检查文件是否存在
    console.log("🔍 步骤 1: 检查文件...");
    await fs.access(excelPath);
    console.log("   ✅ 文件存在\n");
    
    // 2. 读取 Excel 文件
    console.log("📖 步骤 2: 读取 Excel 文件...");
    const workbook = xlsx.readFile(excelPath, { cellDates: true });
    console.log(`   ✅ 成功读取文件`);
    console.log(`   📊 工作表数量: ${workbook.SheetNames.length}`);
    console.log(`   📋 工作表列表: ${workbook.SheetNames.join(", ")}\n`);
    
    // 3. 处理每个工作表
    for (let i = 0; i < workbook.SheetNames.length; i++) {
      const sheetName = workbook.SheetNames[i];
      console.log(`📄 步骤 3.${i + 1}: 处理工作表 "${sheetName}"...`);
      
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = xlsx.utils.sheet_to_json(worksheet, { defval: null });
      
      console.log(`   ✅ 读取到 ${jsonData.length} 行数据`);
      
      // 显示前几列的信息
      if (jsonData.length > 0) {
        const firstRow = jsonData[0];
        const columns = Object.keys(firstRow);
        console.log(`   📊 列数: ${columns.length}`);
        console.log(`   📝 列名: ${columns.slice(0, 5).join(", ")}${columns.length > 5 ? "..." : ""}`);
      }
      console.log();
      
      // 4. 保存 JSON 文件
      const outputPath = path.join(
        path.dirname(excelPath),
        `${path.parse(excelPath).name}_${sheetName}.json`
      );
      
      console.log(`💾 步骤 4.${i + 1}: 保存 JSON 文件...`);
      await fs.writeFile(
        outputPath,
        JSON.stringify(jsonData, null, 2),
        "utf-8"
      );
      console.log(`   ✅ 已保存: ${outputPath}`);
      console.log(`   📊 数据行数: ${jsonData.length}`);
      
      const fileStats = await fs.stat(outputPath);
      console.log(`   💾 文件大小: ${(fileStats.size / 1024).toFixed(2)} KB\n`);
      
      // 5. 显示数据预览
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
    console.log();
    console.log("📁 生成的文件位置:");
    workbook.SheetNames.forEach((sheetName, i) => {
      const outputPath = path.join(
        path.dirname(excelPath),
        `${path.parse(excelPath).name}_${sheetName}.json`
      );
      console.log(`   ${i + 1}. ${outputPath}`);
    });
    
  } catch (error) {
    if (error.code === "ENOENT") {
      console.error("❌ 错误: 文件不存在");
      console.error(`   路径: ${excelPath}`);
      console.error();
      console.error("💡 请检查:");
      console.error("   1. 文件路径是否正确");
      console.error("   2. 文件是否存在");
      console.error("   3. 是否有访问权限");
    } else {
      console.error("❌ 错误:", error.message);
      console.error(error.stack);
    }
    process.exit(1);
  }
}

demoConvert();

