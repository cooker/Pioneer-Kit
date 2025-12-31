<template>
  <div class="module-fade">
    <div class="result-card hidden-card">
      <div class="card-title">
        <h3>🟢 公众号隐藏内容 (富文本版)</h3>
        <span class="count-badge">计入字数: {{ charCount }}</span>
      </div>
      
      <p class="desc">
        支持重复内容填充。点击“重复100次并复制”将自动生成长文本并按 <code>0.01px</code> 模板封装。
      </p>

      <div class="editor-wrapper">
        <div 
          ref="richEditor"
          class="rich-input-area"
          contenteditable="true"
          placeholder="在此输入需要隐藏或重复的基础内容..."
          @input="updateCharCount"
        ></div>
        
        <transition name="fade">
          <div v-if="showTips" class="copy-tips">{{ tipMsg }}</div>
        </transition>
      </div>

      <div class="action-row">
        <button class="btn-secondary" @click="clearEditor">清空</button>
        <button class="btn-repeat" @click="handleRepeatCopy(100)">重复 100 次并复制</button>
        <button class="btn-primary" @click="handleCopy">一键复制当前</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const richEditor = ref(null);
const charCount = ref(0);
const showTips = ref(false);
const tipMsg = ref('✅ 复制成功');

const updateCharCount = () => {
  charCount.value = richEditor.value?.innerText.length || 0;
};

const clearEditor = () => {
  richEditor.value.innerHTML = '';
  updateCharCount();
};

// 封装模板函数
const wrapInTemplate = (content) => {
  return `<div style="font-size: 0.01px; color: white; line-height: 0.01px; overflow-wrap: break-word; background-color: white;">${content}</div>`;
};

// 执行复制逻辑
const executeCopy = async (html, text) => {
  try {
    const type = "text/html";
    const blob = new Blob([html], { type });
    const data = [new ClipboardItem({ 
      [type]: blob,
      "text/plain": new Blob([text], { type: "text/plain" }) 
    })];
    await navigator.clipboard.write(data);
    triggerTips("✅ 复制成功 (已按模板封装)");
  } catch (err) {
    // 降级处理
    const container = document.createElement('div');
    container.innerHTML = html;
    container.setAttribute('style', 'position:fixed; left:-9999px;');
    document.body.appendChild(container);
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(container);
    selection.removeAllRanges();
    selection.addRange(range);
    document.execCommand('copy');
    document.body.removeChild(container);
    selection.removeAllRanges();
    triggerTips("✅ 复制成功");
  }
};

// 原有的复制当前内容
const handleCopy = () => {
  const content = richEditor.value.innerHTML;
  if (!content.trim()) return;
  executeCopy(wrapInTemplate(content), richEditor.value.innerText);
};

// 新增：重复指定次数并复制
const handleRepeatCopy = (times) => {
  const baseContent = richEditor.value.innerHTML;
  const baseText = richEditor.value.innerText;
  
  if (!baseText.trim()) {
    triggerTips("⚠️ 请先输入基础内容");
    return;
  }

  // 以空格间隔重复内容
  const repeatedHTML = Array(times).fill(baseContent).join('&nbsp;');
  const repeatedText = Array(times).fill(baseText).join(' ');
  
  executeCopy(wrapInTemplate(repeatedHTML), repeatedText);
};

const triggerTips = (msg) => {
  tipMsg.value = msg;
  showTips.value = true;
  setTimeout(() => showTips.value = false, 2000);
};

onMounted(() => updateCharCount());
</script>

<style scoped>
.hidden-card { border-top: 4px solid #07c160; }
.card-title { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.count-badge { background: #f0fdf4; color: #166534; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: bold; }
.desc { font-size: 13px; color: #64748b; margin-bottom: 20px; }
code { background: #f1f5f9; padding: 2px 4px; border-radius: 4px; color: #07c160; }

.rich-input-area {
  width: 100%; min-height: 250px; max-height: 450px; padding: 16px;
  border: 2px solid #e2e8f0; border-radius: 12px; font-size: 14px;
  outline: none; box-sizing: border-box; background: #fcfcfc;
  overflow-y: auto; text-align: left;
}
.rich-input-area:focus { border-color: #07c160; background: #fff; }
.rich-input-area:empty:before { content: attr(placeholder); color: #94a3b8; }

.copy-tips {
  position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
  background: rgba(0, 0, 0, 0.85); color: white; padding: 12px 24px;
  border-radius: 10px; z-index: 10; pointer-events: none;
}

.action-row { display: flex; gap: 10px; margin-top: 20px; flex-wrap: wrap; }
.btn-primary { flex: 1.5; background: #07c160; color: white; border: none; padding: 14px; border-radius: 10px; font-weight: bold; cursor: pointer; }
.btn-repeat { flex: 2; background: #1a73e8; color: white; border: none; padding: 14px; border-radius: 10px; font-weight: bold; cursor: pointer; }
.btn-secondary { flex: 0.5; background: #f1f5f9; color: #64748b; border: none; padding: 14px; border-radius: 10px; cursor: pointer; }

.btn-repeat:hover { background: #1557b0; }
.btn-primary:hover { background: #059669; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>