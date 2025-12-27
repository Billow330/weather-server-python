/**
 * 分析 JSON 转换质量
 */
import fs from "fs/promises";
import path from "path";

// 查找主文件
const files = await fs.readdir('.');
const mainFile = files.find(f => f.includes('分班名单') && f.includes('总名单') && f.endsWith('.json'));
if (!mainFile) {
  console.log('❌ 未找到主文件');
  process.exit(1);
}

async function analyze() {
  console.log("=".repeat(70));
  console.log("Excel 转 JSON 转换质量评估");
  console.log("=".repeat(70));
  console.log();

  try {
    // 查找主文件
    const files = await fs.readdir('.');
    const mainFile = files.find(f => f.includes('分班名单') && f.includes('总名单') && f.endsWith('.json'));
    if (!mainFile) {
      console.log('❌ 未找到主文件');
      process.exit(1);
    }
    
    console.log(`📁 分析文件: ${mainFile}\n`);
    
    // 检查文件大小
    const stats = await fs.stat(mainFile);
    const fileSizeMB = stats.size / 1024 / 1024;
    console.log(`📊 文件信息:`);
    console.log(`   文件名: ${mainFile}`);
    console.log(`   文件大小: ${fileSizeMB.toFixed(2)} MB`);
    console.log();

    // 读取文件（分块读取，避免内存问题）
    console.log("📖 读取文件内容...");
    const content = await fs.readFile(mainFile, "utf-8");
    const data = JSON.parse(content);

    console.log(`✅ 成功解析 JSON`);
    console.log(`   总记录数: ${data.length}`);
    console.log();

    if (data.length === 0) {
      console.log("⚠️  警告: 文件为空");
      return;
    }

    // 分析第一条记录
    const firstRecord = data[0];
    const columns = Object.keys(firstRecord);
    console.log(`📋 数据结构分析:`);
    console.log(`   列数: ${columns.length}`);
    console.log(`   列名示例（前20个）: ${columns.slice(0, 20).join(", ")}`);
    console.log();

    // 统计空列
    const emptyColumns = columns.filter(col => {
      const hasData = data.some(record => record[col] !== null && record[col] !== undefined && record[col] !== "");
      return !hasData;
    });
    console.log(`📊 数据质量:`);
    console.log(`   有效列数: ${columns.length - emptyColumns.length}`);
    console.log(`   空列数: ${emptyColumns.length}`);
    if (emptyColumns.length > 0 && emptyColumns.length <= 20) {
      console.log(`   空列示例: ${emptyColumns.slice(0, 10).join(", ")}`);
    }
    console.log();

    // 检查是否有大量 __EMPTY 列
    const emptyPatternColumns = columns.filter(col => col.startsWith("__EMPTY"));
    console.log(`🔍 特殊列分析:`);
    console.log(`   __EMPTY 列数量: ${emptyPatternColumns.length}`);
    console.log();

    // 查看前几条有效数据
    const validRecords = data.filter(record => {
      const values = Object.values(record);
      return values.some(v => v !== null && v !== undefined && v !== "");
    });

    console.log(`📝 数据记录分析:`);
    console.log(`   总记录数: ${data.length}`);
    console.log(`   有效记录数（至少有一个非空字段）: ${validRecords.length}`);
    console.log();

    if (validRecords.length > 0) {
      console.log(`📋 前3条有效记录示例:`);
      console.log("-".repeat(70));
      validRecords.slice(0, 3).forEach((record, idx) => {
        console.log(`\n记录 ${idx + 1}:`);
        const nonEmptyFields = Object.entries(record)
          .filter(([key, value]) => value !== null && value !== undefined && value !== "")
          .slice(0, 10);
        nonEmptyFields.forEach(([key, value]) => {
          const val = typeof value === "string" && value.length > 50 
            ? value.substring(0, 50) + "..." 
            : value;
          console.log(`   ${key}: ${val}`);
        });
      });
      console.log("-".repeat(70));
    }

    // 评估结果
    console.log();
    console.log("=".repeat(70));
    console.log("📊 转换质量评估");
    console.log("=".repeat(70));
    console.log();

    const issues = [];
    const positives = [];

    if (data.length > 0) {
      positives.push("✅ 成功转换了数据");
    }

    if (emptyPatternColumns.length > 100) {
      issues.push(`⚠️  存在大量空列（${emptyPatternColumns.length} 个 __EMPTY 列），可能是 Excel 格式问题`);
    }

    if (fileSizeMB > 10) {
      issues.push(`⚠️  文件较大（${fileSizeMB.toFixed(2)} MB），可能包含冗余数据`);
    }

    if (validRecords.length < data.length * 0.5) {
      issues.push(`⚠️  有效记录比例较低（${((validRecords.length/data.length)*100).toFixed(1)}%）`);
    }

    if (columns.length > 100) {
      issues.push(`⚠️  列数过多（${columns.length} 列），可能存在格式问题`);
    }

    console.log("✅ 优点:");
    positives.forEach(p => console.log(`   ${p}`));
    console.log();

    if (issues.length > 0) {
      console.log("⚠️  需要注意的问题:");
      issues.forEach(i => console.log(`   ${i}`));
      console.log();
    }

    console.log("💡 建议:");
    if (emptyPatternColumns.length > 0) {
      console.log("   1. Excel 文件可能包含大量空列，建议清理后再转换");
    }
    if (fileSizeMB > 5) {
      console.log("   2. 文件较大，建议检查是否有必要的数据");
    }
    console.log("   3. 可以过滤掉空列和空记录来优化 JSON 文件");
    console.log("   4. 如果只需要特定列，可以指定列名进行转换");

  } catch (error) {
    console.error("❌ 分析失败:", error.message);
  }
}

analyze();
