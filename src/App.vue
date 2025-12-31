<template>
  <div class="app-container">
    <header class="main-header">
      <h1>🛠️ 开发者 & 排版助手</h1>
      <nav class="tab-nav">
        <button :class="{ active: tab === 'ip' }" @click="tab = 'ip'">🌐 IP分析</button>
        <button :class="{ active: tab === 'sql' }" @click="tab = 'sql'">📊 SQL生成</button>
        <button :class="{ active: tab === 'wx' }" @click="tab = 'wx'">🟢 公众号隐藏</button>
        <button :class="{ active: tab === 'grid' }" @click="tab = 'grid'">🖼️ 九宫格</button>
      </nav>
    </header>

    <div class="content-wrapper">
      <IpAnalyzer v-if="tab === 'ip'" />
      <SqlGenerator v-if="tab === 'sql'" />
      <WxHiddenContent v-if="tab === 'wx'" />
      <WxImageGrid v-if="tab === 'grid'" />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import IpAnalyzer from './components/IpAnalyzer.vue';
import SqlGenerator from './components/SqlGenerator.vue';
import WxHiddenContent from './components/WxHiddenContent.vue';
import WxImageGrid from './components/WxImageGrid.vue';

const tab = ref('ip');
</script>

<style>
/* 全局基础样式 */
body { margin: 0; background-color: #f8fafc; }
.app-container { max-width: 900px; margin: 0 auto; padding: 40px 20px; }
.main-header { text-align: center; margin-bottom: 40px; }
.main-header h1 { color: #1e293b; font-weight: 800; letter-spacing: -1px; }

.tab-nav { display: inline-flex; background: #e2e8f0; padding: 5px; border-radius: 12px; margin-top: 20px; }
.tab-nav button { 
  padding: 10px 24px; border: none; border-radius: 8px; cursor: pointer; 
  font-weight: 600; color: #64748b; background: transparent; transition: all 0.2s;
}
.tab-nav button.active { background: white; color: #1a73e8; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }

.module-fade { animation: fadeIn 0.4s ease-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
</style>