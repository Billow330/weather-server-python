/**
 * 优化 JSON 文件：移除空列和 null 值
 */
import fs from "fs/promises";
import path from "path";

const inputFile = '"立言计划"第九期（秋季学期）分班名单final_第9期总名单.json';
const outputFile = '"立言计划"第九期（秋季学期）分班名单final_第9期总名单_优化版.json';

async function optimizeJson() {
  console.log("=".repeat(70));
  console.log("JSON 文件优化工具");
  console.log("=".repeat(70));
  console.log();

  try {
    // 查找输入文件
    const files = await fs.readdir('.');
    const actualInputFile = files.find(f => f.includes('分班名单') && f.includes('总名单') && f.endsWith('.json') && !f.includes('优化'));
    
    if (!actualInputFile) {
      console.log('❌ 未找到输入文件');
      process.exit(1);
    }

    console.log(`📂 输入文件: ${actualInputFile}`);
    
    // 检查文件大小
    const stats = await fs.stat(actualInputFile);
    const fileSizeMB = stats.size / 1024 / 1024;
    console.log(`📊 原始文件大小: ${fileSizeMB.toFixed(2)} MB`);
    console.log();

    console.log("📖 读取文件...");
    const content = await fs.readFile(actualInputFile, "utf-8");
    const data = JSON.parse(content);
    console.log(`✅ 成功读取 ${data.length} 条记录`);
    console.log();

    // 第一步：找出所有有数据的列
    console.log("🔍 分析有效列...");
    const columnUsage = {};
    
    data.forEach((record, index) => {
      Object.keys(record).forEach(key => {
        const value = record[key];
        // 如果列有非空值，标记为有效
        if (value !== null && value !== undefined && value !== "") {
          if (!columnUsage[key]) {
            columnUsage[key] = { count: 0, hasData: false };
          }
          columnUsage[key].count++;
          if (value !== null && value !== undefined && value !== "") {
            columnUsage[key].hasData = true;
          }
        }
      });
      
      // 显示进度
      if ((index + 1) % 100 === 0) {
        process.stdout.write(`\r   处理进度: ${index + 1}/${data.length} (${((index + 1) / data.length * 100).toFixed(1)}%)`);
      }
    });
    
    console.log(`\r   处理完成: ${data.length}/${data.length} (100.0%)`);
    console.log();

    // 找出有效列（至少有一条记录有数据）
    const validColumns = Object.keys(columnUsage).filter(col => columnUsage[col].hasData);
    const emptyColumns = Object.keys(columnUsage).filter(col => !columnUsage[col].hasData);
    
    console.log(`📊 列分析结果:`);
    console.log(`   总列数: ${Object.keys(columnUsage).length}`);
    console.log(`   有效列数: ${validColumns.length}`);
    console.log(`   空列数: ${emptyColumns.length}`);
    console.log();

    // 第二步：优化数据（只保留有效列，移除 null 值）
    console.log("🔄 优化数据...");
    const optimizedData = data.map((record, index) => {
      const optimized = {};
      
      // 只保留有效列
      validColumns.forEach(col => {
        const value = record[col];
        // 只添加非空值
        if (value !== null && value !== undefined && value !== "") {
          optimized[col] = value;
        }
      });
      
      // 显示进度
      if ((index + 1) % 100 === 0) {
        process.stdout.write(`\r   优化进度: ${index + 1}/${data.length} (${((index + 1) / data.length * 100).toFixed(1)}%)`);
      }
      
      return optimized;
    });
    
    console.log(`\r   优化完成: ${data.length}/${data.length} (100.0%)`);
    console.log();

    // 第三步：保存优化后的文件
    console.log("💾 保存优化后的文件...");
    const outputPath = actualInputFile.replace('.json', '_优化版.json');
    await fs.writeFile(
      outputPath,
      JSON.stringify(optimizedData, null, 2),
      "utf-8"
    );
    
    // 检查输出文件大小
    const outputStats = await fs.stat(outputPath);
    const outputSizeMB = outputStats.size / 1024 / 1024;
    
    console.log(`✅ 已保存: ${outputPath}`);
    console.log();

    // 显示优化结果
    console.log("=".repeat(70));
    console.log("📊 优化结果");
    console.log("=".repeat(70));
    console.log();
    console.log(`原始文件: ${fileSizeMB.toFixed(2)} MB`);
    console.log(`优化文件: ${outputSizeMB.toFixed(2)} MB`);
    console.log(`压缩比例: ${((1 - outputSizeMB / fileSizeMB) * 100).toFixed(1)}%`);
    console.log(`减少大小: ${(fileSizeMB - outputSizeMB).toFixed(2)} MB`);
    console.log();
    console.log(`列数优化:`);
    console.log(`   原始列数: ${Object.keys(columnUsage).length}`);
    console.log(`   优化后列数: ${validColumns.length}`);
    console.log(`   移除列数: ${emptyColumns.length}`);
    console.log();
    console.log(`有效列名:`);
    validColumns.forEach((col, idx) => {
      if (idx < 30) {
        console.log(`   ${idx + 1}. ${col}`);
      }
    });
    if (validColumns.length > 30) {
      console.log(`   ... 还有 ${validColumns.length - 30} 列`);
    }
    console.log();
    console.log("=".repeat(70));
    console.log("🎉 优化完成！");
    console.log("=".repeat(70));
    console.log();
    console.log(`📁 优化后的文件: ${outputPath}`);
    console.log(`💡 现在文件大小合理，可以正常打开和使用了！`);

  } catch (error) {
    console.error("❌ 优化失败:", error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

optimizeJson();
