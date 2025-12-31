<template>
  <div class="module-fade">
    <div class="result-card grid-card">
      <div class="card-title">
        <h3>🖼️ 九宫格图片平铺 (支持批量)</h3>
        <div class="header-actions">
          <button class="btn-clear" @click="clearAll">清空</button>
        </div>
      </div>
      
      <p class="desc">点击下方按钮<strong>一次性选择 9 张图片</strong>，或拖拽图片到格子里。系统会自动按顺序排列。</p>

      <div class="batch-upload-zone">
        <input 
          type="file" 
          id="batch-file" 
          multiple 
          accept="image/*" 
          @change="handleBatchUpload" 
          hidden
        />
        <label for="batch-file" class="btn-batch">
          📂 批量选择图片 (最多9张)
        </label>
      </div>

      <div class="preview-container">
        <div class="image-grid-pannel">
          <div v-for="n in 9" :key="n" class="grid-item">
            <input 
              type="file" 
              :id="'file-' + n" 
              accept="image/*" 
              @change="handleSingleUpload($event, n-1)" 
              hidden
            />
            <label :for="'file-' + n" class="upload-label">
              <img v-if="images[n-1]" :src="images[n-1]" class="preview-img" />
              <div v-else class="placeholder">
                <span class="num">{{ n }}</span>
              </div>
            </label>
            <button v-if="images[n-1]" class="remove-btn" @click.stop="removeImg(n-1)">×</button>
          </div>
        </div>
      </div>

      <div class="action-row">
        <button class="btn-primary" @click="copyGridHTML" :disabled="!hasImages">
          复制九宫格 HTML (兼容公众号)
        </button>
      </div>

      <transition name="fade">
        <div v-if="showTips" class="copy-tips">✅ 九宫格样式已复制</div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';

const images = ref(Array(9).fill(null));
const showTips = ref(false);
const hasImages = computed(() => images.value.some(img => img !== null));

// 批量上传逻辑
const handleBatchUpload = (event) => {
  const files = Array.from(event.target.files).slice(0, 9);
  files.forEach((file, index) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      images.value[index] = e.target.result;
    };
    reader.readAsDataURL(file);
  });
};

// 单个上传
const handleSingleUpload = (event, index) => {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      images.value[index] = e.target.result;
    };
    reader.readAsDataURL(file);
  }
};

const removeImg = (index) => {
  images.value[index] = null;
};

const clearAll = () => {
  images.value = Array(9).fill(null);
};

// 生成微信兼容的 HTML
const copyGridHTML = async () => {
  // 使用 table 配合固定比例实现完美九宫格，解决手机端换行问题
  let html = `
    <div style="margin: 10px auto; max-width: 100%; width: 100%; display: block; overflow: hidden;">
      <table border="0" cellpadding="0" cellspacing="4" style="width: 100%; table-layout: fixed; border-collapse: separate;">
        <tbody>`;
  
  for (let i = 0; i < 3; i++) {
    html += `<tr>`;
    for (let j = 0; j < 3; j++) {
      const imgSrc = images.value[i * 3 + j] || '';
      html += `
        <td style="width: 33.3%; padding: 2px;">
          <div style="width: 100%; padding-bottom: 100%; height: 0; position: relative; background: #f0f0f0; border-radius: 4px; overflow: hidden;">
            ${imgSrc ? `<img src="${imgSrc}" style="position: absolute; width: 100%; height: 100%; left: 0; top: 0; object-fit: cover; display: block;" />` : ''}
          </div>
        </td>`;
    }
    html += `</tr>`;
  }
  
  html += `</tbody></table></div>`;

  const type = "text/html";
  const blob = new Blob([html], { type });
  try {
    const data = [new ClipboardItem({ [type]: blob })];
    await navigator.clipboard.write(data);
    showTips.value = true;
    setTimeout(() => showTips.value = false, 2000);
  } catch (err) {
    alert("复制失败，请尝试在最新版 Chrome 浏览器操作");
  }
};
</script>

<style scoped>
.grid-card { border-top: 4px solid #1a73e8; }
.card-title { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.btn-clear { background: #fef2f2; color: #dc2626; border: 1px solid #fee2e2; padding: 4px 12px; border-radius: 6px; cursor: pointer; font-size: 12px; }

.batch-upload-zone { text-align: center; margin-bottom: 20px; }
.btn-batch { 
  display: inline-block; background: #f0f7ff; color: #1a73e8; border: 2px dashed #1a73e8; 
  padding: 15px 30px; border-radius: 12px; cursor: pointer; font-weight: bold; transition: 0.2s;
}
.btn-batch:hover { background: #e0efff; }

.image-grid-pannel {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
  max-width: 400px; margin: 0 auto;
}

.grid-item {
  aspect-ratio: 1 / 1; background: #f1f5f9; border-radius: 8px;
  position: relative; overflow: hidden; border: 1px solid #e2e8f0;
}

.upload-label { display: flex; width: 100%; height: 100%; cursor: pointer; align-items: center; justify-content: center; }
.preview-img { width: 100%; height: 100%; object-fit: cover; }
.num { font-size: 20px; font-weight: bold; color: #cbd5e1; }

.remove-btn {
  position: absolute; top: 2px; right: 2px; background: rgba(0,0,0,0.5); 
  color: white; border: none; border-radius: 50%; width: 20px; height: 20px; 
  cursor: pointer; font-size: 14px; display: flex; align-items: center; justify-content: center;
}

.action-row { margin-top: 30px; }
.btn-primary { 
  width: 100%; background: #1a73e8; color: white; border: none; 
  padding: 15px; border-radius: 12px; font-weight: bold; cursor: pointer; font-size: 16px;
}
.btn-primary:disabled { background: #cbd5e1; }

.copy-tips {
  position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
  background: rgba(0,0,0,0.85); color: white; padding: 12px 24px; border-radius: 10px; z-index: 100;
}
</style>