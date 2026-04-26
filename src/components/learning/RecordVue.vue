<template>
  <div class="record-container">

    <el-form :model="formData" label-width="120px" label-position="top">
      <el-form-item label="单词">
        <input v-model="formData.word" placeholder="请输入单词" type="text" class="custom-input" />
      </el-form-item>

      <el-form-item label="词性">
        <input v-model="formData.partOfSpeech" placeholder="请输入词性" type="text" class="custom-input" />
      </el-form-item>

      <el-form-item label="释义">
        <input v-model="formData.meaning" placeholder="请输入释义" type="text" class="custom-input" />
      </el-form-item>

      <el-form-item label="例句">
        <el-input v-model="formData.example" placeholder="请输入例句" type="textarea" :rows="6" />
      </el-form-item>

      <el-form-item label="笔记">
        <el-input v-model="formData.note" placeholder="请输入笔记" type="textarea" :rows="11" />
      </el-form-item>
    </el-form>
    <el-row justify="space-around">
      <el-col :span="6">
        <el-button type="primary" @click="submitForm">下一个</el-button>
      </el-col>
      <el-col :span="6">
        <el-button type="primary" @click="resetForm">重置</el-button>
      </el-col>
    </el-row>

  </div>
</template>

<script setup>
import { ref } from 'vue'
import { saveWord } from '@/api/dept';
const formData = ref({
  word: '', // 单词
  partOfSpeech: '', // 词性
  meaning: '',  // 释义
  example: '',  // 例句
  note: ''  // 笔记
})

const submitForm = (formData) => {
  saveWord(formData).then(res => {
    if (res.code === 200) {
      ElMessage.success('保存成功');
      resetForm();
    } else {
      ElMessage.error(res.msg);
    }
  })
}
</script>

<style scoped>
.button-container {
  width: 120px;
  display: flex;
  justify-content: center;
  align-items: space-around;
}
.record-container {
  padding: 20px;
  /* background-color: #965e5e; */
  background-color: var(--bg-color, #ffffff);
  color: var(--text-color, #000000);
  min-height: 90vh;
}

:deep(.el-form) {
  max-width: 800px;
  margin: 0 auto;
}

/* From Uiverse.io by satyamchaudharydev */
:deep(.el-form-item) {
  --width-of-input: 100%;
  --border-height: 1px;
  --border-before-color: rgba(221, 221, 221, 0.39);
  --border-after-color: #5891ff;
  --input-hovered-color: #4985e01f;
  position: relative;
  width: var(--width-of-input);
}

/* styling of Input */
.custom-input,
:deep(.el-textarea__inner) {
  color: var(--text-color, #000000);
  font-size: 0.9rem;
  background-color: transparent !important;
  /* 强制透明 */
  background-image: none !important;
  /* 清除背景图片 */
  width: 100%;
  box-sizing: border-box;
  padding-inline: 0.5em;
  padding-block: 0.7em;
  border: none;
  border-bottom: var(--border-height) solid var(--border-before-color);
}

/* styling of animated border */
:deep(.el-input__wrapper::after) {
  content: '';
  position: absolute;
  background: var(--border-after-color);
  width: 0%;
  height: 2px;
  bottom: 0;
  left: 0;
  transition: 0.3s;
}

/* Hover on Input */
:deep(.el-input:hover .el-input__inner),
:deep(.el-textarea:hover .el-textarea__inner) {
  background: transparent !important;
  /* 悬停时也保持透明 */
}

:deep(.el-input__inner:focus),
:deep(.el-textarea__inner:focus) {
  outline: none;
}

/* here is code of animated border */
:deep(.el-input:focus .el-input__wrapper::after) {
  width: 100%;
}

:deep(.el-input__inner::placeholder),
:deep(.el-textarea__inner::placeholder) {
  color: rgba(0, 0, 0, 0.5);
}

:root[data-theme="dark"] :deep(.el-input__inner::placeholder),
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