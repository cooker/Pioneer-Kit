<template>
  <div class="module-fade">
    <div class="search-box">
      <input 
        v-model="ipInput" 
        placeholder="输入 IP 地址 (如 8.8.8.8)，留空分析本机 IP"
        @keyup.enter="startAnalysis"
      />
      <button @click="startAnalysis" :disabled="loading">
        {{ loading ? '分析中...' : '立即分析' }}
      </button>
    </div>

    <p v-if="error" class="error">{{ error }}</p>

    <div class="result-card browser-card">
      <h3>💻 本机浏览器环境</h3>
      <div class="grid-info">
        <div class="info-item"><strong>浏览器:</strong> {{ browserInfo.browser }}</div>
        <div class="info-item"><strong>操作系统:</strong> {{ browserInfo.os }}</div>
        <div class="info-item"><strong>屏幕分辨率:</strong> {{ browserInfo.screenSize }}</div>
        <div class="info-item"><strong>首选语言:</strong> {{ browserInfo.language }}</div>
      </div>
    </div>

    <div v-if="baiduData" class="result-card">
      <div class="card-header">
        <span class="ip-title">{{ baiduData.query_ip }}</span>
        <span :class="['risk-badge', getRiskClass(baiduData.risk_score)]">
          风险等级: {{ baiduData.risk_score }}
        </span>
      </div>

      <div class="grid-info">
        <div class="info-item"><strong>地理位置:</strong> {{ baiduData.country }} {{ baiduData.province }} {{ baiduData.city || '' }}</div>
        <div class="info-item"><strong>运营商:</strong> {{ baiduData.isp }}</div>
        <div class="info-item"><strong>应用场景:</strong> {{ baiduData.scene }}</div>
        <div class="info-item" v-if="baiduData.company"><strong>所属公司:</strong> {{ baiduData.company }}</div>
      </div>

      <div class="risk-section" v-if="hasRisks">
        <h3>🚨 安全风险检测</h3>
        <div v-for="(risks, category) in baiduData.security_risks" :key="category">
          <div v-if="Array.isArray(risks) && risks.length > 0" class="risk-group">
            <span class="category-label">{{ category }}:</span>
            <span v-for="item in risks" :key="item.label" class="tag">
              {{ item.label }} ({{ item.subItems?.join(', ') || '' }})
            </span>
          </div>
        </div>
      </div>
      <div v-else class="safe-tip">✅ 百度大数据库未发现该 IP 存在风险</div>
    </div>

    <div v-if="geoData" class="result-card map-card">
      <h3>📍 物理位置定位</h3>
      <div class="grid-info">
        <div class="info-item"><strong>经度:</strong> {{ geoData.longitude }}</div>
        <div class="info-item"><strong>纬度:</strong> {{ geoData.latitude }}</div>
      </div>
      <a 
        :href="`https://www.google.com/maps?q=${geoData.latitude},${geoData.longitude}`" 
        target="_blank" 
        class="map-link"
      >
        🚀 在 Google 地图中查看精确位置
      </a>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';

const ipInput = ref('');
const baiduData = ref(null);
const geoData = ref(null);
const loading = ref(false);
const error = ref('');
const browserInfo = ref({});

const getBrowserInfo = () => {
  const ua = navigator.userAgent;
  return {
    browser: ua.includes("Chrome") ? "Chrome" : ua.includes("Firefox") ? "Firefox" : "Safari",
    os: ua.includes("Win") ? "Windows" : ua.includes("Mac") ? "macOS" : "Linux",
    screenSize: `${window.screen.width} x ${window.screen.height}`,
    language: navigator.language
  };
};

const hasRisks = computed(() => {
  const risks = baiduData.value?.security_risks;
  if (!risks) return false;
  return Object.values(risks).some(arr => Array.isArray(arr) && arr.length > 0);
});

const getRiskClass = (score) => {
  if (score === '低') return 'risk-low';
  if (score === '中') return 'risk-mid';
  return 'risk-high';
};

const startAnalysis = async () => {
  loading.value = true;
  error.value = '';
  baiduData.value = null;
  try {
    const geoUrl = ipInput.value ? `https://ipapi.co/${ipInput.value}/json/` : `https://ipapi.co/json/`;
    const geoRes = await axios.get(geoUrl);
    geoData.value = geoRes.data;
    const currentIp = geoRes.data.ip;
    if (!ipInput.value) ipInput.value = currentIp;

    const baiduRes = await axios.get(`/baidu-api/api/v1/ip-portrait/brief-info?ip=${currentIp}`);
    if (baiduRes.data.code === 200) {
      const data = baiduRes.data.data;
      if (!data.security_risks) data.security_risks = {};
      baiduData.value = data;
    }
  } catch (err) {
    error.value = '分析失败: ' + err.message;
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  browserInfo.value = getBrowserInfo();
  startAnalysis();
});
</script>

<style scoped>
/* 保持原样式风格 */
.search-box { display: flex; gap: 10px; margin-bottom: 30px; }
input { flex: 1; padding: 12px 16px; border: 2px solid #e0e0e0; border-radius: 10px; font-size: 16px; }
button { padding: 12px 28px; background: #1a73e8; color: white; border: none; border-radius: 10px; cursor: pointer; font-weight: bold; }
.result-card { background: white; border-radius: 14px; box-shadow: 0 8px 30px rgba(0,0,0,0.05); padding: 25px; margin-bottom: 25px; border: 1px solid #f0f0f0; }
.browser-card { border-left: 6px solid #34a853; }
.map-card { border-left: 6px solid #ea4335; }
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 1px solid #f5f5f5; padding-bottom: 15px; }
.ip-title { font-size: 1.6rem; font-weight: bold; color: #1a73e8; }
.risk-badge { padding: 5px 14px; border-radius: 20px; font-size: 0.85rem; font-weight: bold; }
.risk-low { background: #e7f7ed; color: #00c050; }
.risk-mid { background: #fff7e6; color: #faad14; }
.risk-high { background: #fff1f0; color: #f5222d; }
.grid-info { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
.info-item { font-size: 0.95rem; line-height: 1.6; }
.risk-section { margin-top: 25px; padding-top: 20px; border-top: 1px dashed #ddd; }
.tag { background: #f1f3f4; padding: 3px 10px; border-radius: 6px; font-size: 0.8rem; margin-right: 8px; border: 1px solid #e0e0e0; }
.map-link { display: block; text-align: center; margin-top: 25px; background: #4285f4; color: white; text-decoration: none; padding: 14px; border-radius: 10px; font-weight: bold; }
.safe-tip { margin-top: 15px; color: #34a853; font-weight: bold; text-align: center; }
.error { color: #d93025; text-align: center; margin-bottom: 15px; }
</style>