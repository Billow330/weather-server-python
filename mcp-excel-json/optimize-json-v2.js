/**
 * 优化 JSON 文件 V2：移除空列、null 值和空记录
 */
import fs from "fs/promises";

async function optimizeJsonV2() {
  console.log("=".repeat(70));
  console.log("JSON 文件优化工具 V2");
  console.log("=".repeat(70));
  console.log();

  try {
    // 查找输入文件
    const files = await fs.readdir('.');
    const inputFile = files.find(f => f.includes('分班名单') && f.includes('总名单') && f.endsWith('.json') && !f.includes('优化'));
    
    if (!inputFile) {
      console.log('❌ 未找到输入文件');
      process.exit(1);
    }

    console.log(`📂 输入文件: ${inputFile}`);
    
    const stats = await fs.stat(inputFile);
    const fileSizeMB = stats.size / 1024 / 1024;
    console.log(`📊 原始文件大小: ${fileSizeMB.toFixed(2)} MB`);
    console.log();

    console.log("📖 读取文件...");
    const content = await fs.readFile(inputFile, "utf-8");
    const data = JSON.parse(content);
    console.log(`✅ 成功读取 ${data.length} 条记录`);
    console.log();

    // 找出所有有数据的列
    console.log("🔍 分析有效列...");
    const validColumnsSet = new Set();
    
    data.forEach((record, index) => {
      Object.entries(record).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== "") {
          validColumnsSet.add(key);
        }
      });
      
      if ((index + 1) % 100 === 0) {
        process.stdout.write(`\r   处理进度: ${index + 1}/${data.length} (${((index + 1) / data.length * 100).toFixed(1)}%)`);
      }
    });
    
    console.log(`\r   处理完成: ${data.length}/${data.length} (100.0%)`);
    const validColumns = Array.from(validColumnsSet);
    console.log(`   找到 ${validColumns.length} 个有效列`);
    console.log();

    // 优化数据：只保留有效列，移除 null 值，过滤空记录
    console.log("🔄 优化数据...");
    const optimizedData = [];
    
    data.forEach((record, index) => {
      const optimized = {};
      let hasData = false;
      
      // 只保留有效列和非空值
      validColumns.forEach(col => {
        const value = record[col];
        if (value !== null && value !== undefined && value !== "") {
          optimized[col] = value;
          hasData = true;
        }
      });
      
      // 只保留至少有2个字段的记录（避免只有"学校"一个字段的空记录）
      if (hasData && Object.keys(optimized).length >= 2) {
        optimizedData.push(optimized);
      }
      
      if ((index + 1) % 100 === 0) {
        process.stdout.write(`\r   优化进度: ${index + 1}/${data.length} (${((index + 1) / data.length * 100).toFixed(1)}%)`);
      }
    });
    
    console.log(`\r   优化完成: ${data.length}/${data.length} (100.0%)`);
    console.log(`   保留记录: ${optimizedData.length} 条（移除了 ${data.length - optimizedData.length} 条空记录）`);
    console.log();

    // 保存优化后的文件
    console.log("💾 保存优化后的文件...");
    const outputPath = inputFile.replace('.json', '_优化版.json');
    await fs.writeFile(
      outputPath,
      JSON.stringify(optimizedData, null, 2),
      "utf-8"
    );
    
    const outputStats = await fs.stat(outputPath);
    const outputSizeMB = outputStats.size / 1024 / 1024;
    
    console.log(`✅ 已保存: ${outputPath}`);
    console.log();

    // 显示优化结果
    console.log("=".repeat(70));
    console.log("📊 优化结果");
    console.log("=".repeat(70));
    console.log();
    console.log(`原始文件: ${fileSizeMB.toFixed(2)} MB, ${data.length} 条记录`);
    console.log(`优化文件: ${outputSizeMB.toFixed(2)} MB, ${optimizedData.length} 条记录`);
    console.log(`压缩比例: ${((1 - outputSizeMB / fileSizeMB) * 100).toFixed(1)}%`);
    console.log(`减少大小: ${(fileSizeMB - outputSizeMB).toFixed(2)} MB`);
    console.log();
    console.log(`列数优化:`);
    console.log(`   原始列数: ${Object.keys(data[0] || {}).length}`);
    console.log(`   优化后列数: ${validColumns.length}`);
    console.log();
    console.log(`记录优化:`);
    console.log(`   原始记录数: ${data.length}`);
    console.log(`   优化后记录数: ${optimizedData.length}`);
    console.log(`   移除空记录: ${data.length - optimizedData.length}`);
    console.log();
    console.log("=".repeat(70));
    console.log("🎉 优化完成！");
    console.log("=".repeat(70));
    console.log();
    console.log(`📁 优化后的文件: ${outputPath}`);
    console.log(`💡 文件现在清晰易读，可以直接使用了！`);

  } catch (error) {
    console.error("❌ 优化失败:", error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

optimizeJsonV2();
