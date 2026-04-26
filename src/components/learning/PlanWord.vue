<template>
  <div class="plan-word-container">
    <div v-show="!controller.btn" class="planwordlistdiv">
      <div class="A-plan-word" v-for="word in planwordlist" :key="word">{{ word }}</div>
    </div>
    <el-form v-show="controller.btn" :model="formData" label-width="120px" label-position="top">
      <el-form-item label="单词">
        <el-input v-model="formData.words" placeholder="请输入单词，用换行(回车)隔开" type="textarea" :rows="32" />
      </el-form-item>
    </el-form>
    <el-row justify="center">
      <el-col :span="12">
        <el-button type="primary" @click="submitForm">{{ controller.content }}</el-button>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref,computed } from 'vue';
const controller = ref({
  btn: true,
  content: "提交"
});
const formData = ref({
  words: '',
})
const planwordlist = computed(() => {
  return formData.value.words.split('\n').filter(word => word.trim() !== '');
})

const submitForm = () => {
  // 分割字符串为数组（已经通过 computed 自动完成）
  // 变换 controller 状态
  controller.value.btn = !controller.value.btn;
  controller.value.content = controller.value.btn ? "提交" : "重置";
}
</script>

<style scoped>
.A-plan-word {
  font-size: 24px;
  border-bottom: 1px solid rgba(221, 221, 221, 0.39);
  text-align: center;
}
.A-plan-word:hover {
  color: #149CEA;
  cursor: pointer;
}
.planwordlistdiv {
  height: 80vh;
  overflow-y: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.planwordlistdiv::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

.planwordlistdiv::-webkit-scrollbar-track {
  background: transparent;
}

.planwordlistdiv::-webkit-scrollbar-thumb {
  background: transparent;
}
.plan-word-container {
  background-color: var(--bg-color, #ffffff);
  color: var(--text-color, #000000);
  min-height: 90vh;
  padding: 20px;
}

/* 输入框样式 */
:deep(.el-textarea__inner) {
  color: var(--text-color, #000000);
  font-size: 0.9rem;
  background-color: transparent !important; /* 强制透明 */
  background-image: none !important; /* 清除背景图片 */
  width: 100%;
  box-sizing: border-box;
  padding-inline: 0.5em;
  padding-block: 0.7em;
  border: none;
  border-bottom: 1px solid rgba(221, 221, 221, 0.39); /* 底部边框 */
}

/* 输入框聚焦样式 */
:deep(.el-textarea__inner:focus) {
  outline: none;
  border-bottom: 2px solid #5891ff; /* 聚焦时边框颜色 */
}

/* 占位符颜色 */
:deep(.el-textarea__inner::placeholder) {
  color: #727272;
  font-size: 0.9rem;
}

/* 暗黑模式下的占位符颜色 */
:root[data-theme="dark"] :deep(.el-textarea__inner::placeholder) {
  color: rgba(255, 255, 255, 0.5);
}


/* From Uiverse.io by Navarog21 */ 
button {
  width: 10em;
  position: relative;
  height: 3.5em;
  border: 3px ridge #149CEA;
  outline: none;
  background-color: transparent;
  color: var(--text-color, #000000);
  transition: 1s;
  border-radius: 0.3em;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
}

button::after {
  content: "";
  position: absolute;
  top: -10px;
  left: 3%;
  width: 95%;
  height: 40%;
  background-color: var(--bg-color, #ffffff);
  transition: 0.5s;
  transform-origin: center;
}

button::before {
  content: "";
  transform-origin: center;
  position: absolute;
  top: 80%;
  left: 3%;
  width: 95%;
  height: 40%;
  background-color: var(--bg-color, #ffffff);
  transition: 0.5s;
}

button:hover::before, button:hover::after {
  transform: scale(0)
}

button:hover {
  box-shadow: inset 0px 0px 25px #1479EA;
}
</style>

<style>
.planwordlistdiv {
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
}

.planwordlistdiv::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
}

.planwordlistdiv::-webkit-scrollbar-track {
  background: transparent !important;
}

.planwordlistdiv::-webkit-scrollbar-thumb {
  background: transparent !important;
}
</style>