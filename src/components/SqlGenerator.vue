<template>
  <div class="module-fade">
    <div class="result-card sql-card">
      <h3>📊 数据库索引 SQL 生成器</h3>
      <div class="sql-form">
        <div class="form-group">
          <label>目标表名</label>
          <input v-model="form.tableName" placeholder="例如: users" />
        </div>
        <div class="form-group">
          <label>索引字段 (英文逗号分隔)</label>
          <input v-model="form.columns" placeholder="例如: email, status" />
        </div>
        <div class="form-group">
          <label>索引类型</label>
          <select v-model="form.type">
            <option value="INDEX">普通索引 (INDEX)</option>
            <option value="UNIQUE INDEX">唯一索引 (UNIQUE)</option>
            <option value="FULLTEXT INDEX">全文索引 (FULLTEXT)</option>
          </select>
        </div>
        <button class="gen-btn" @click="generateSQL">立即生成 SQL</button>
      </div>

      <div v-if="sqlResult" class="sql-output">
        <div class="output-header">
          <span>生成的 SQL 语句:</span>
          <button @click="copySQL">复制到剪贴板</button>
        </div>
        <pre><code>{{ sqlResult }}</code></pre>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const form = ref({ tableName: '', columns: '', type: 'INDEX' });
const sqlResult = ref('');

const generateSQL = () => {
  if (!form.value.tableName || !form.value.columns) {
    alert('请填写表名和字段');
    return;
  }
  const cols = form.value.columns.split(',').map(c => `\`${c.trim()}\``).join(', ');
  const idxName = `idx_${form.value.columns.replace(/,/g, '_').replace(/\s+/g, '')}`;
  sqlResult.value = `ALTER TABLE \`${form.value.tableName}\` \nADD ${form.value.type} \`${idxName}\` (${cols});`;
};

const copySQL = () => {
  navigator.clipboard.writeText(sqlResult.value);
  alert('SQL 已成功复制');
};
</script>

<style scoped>
.sql-card { border-top: 4px solid #1a73e8; }
.sql-form { display: grid; gap: 20px; margin-top: 15px; }
.form-group { display: flex; flex-direction: column; gap: 8px; }
label { font-weight: bold; font-size: 14px; color: #555; }
input, select { padding: 12px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; }
.gen-btn { background: #34a853; color: white; border: none; padding: 14px; border-radius: 10px; font-weight: bold; cursor: pointer; }
.sql-output { margin-top: 25px; background: #2d2d2d; border-radius: 10px; overflow: hidden; }
.output-header { display: flex; justify-content: space-between; align-items: center; padding: 10px 15px; background: #3d3d3d; color: #aaa; font-size: 12px; }
.output-header button { background: #555; color: white; border: none; padding: 4px 8px; border-radius: 4px; cursor: pointer; }
pre { margin: 0; padding: 20px; color: #50fa7b; font-family: 'Monaco', monospace; font-size: 14px; line-height: 1.5; white-space: pre-wrap; }
</style>