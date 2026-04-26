<template>
    <div class="header">
        <el-row>
            <el-col :span="1">
                <input class="l" type="checkbox" v-model="isDark" checked />
            </el-col>
            <el-col :span="23">
                <el-menu router :default-active="activeIndex" class="el-menu-demo" mode="horizontal" @select="handleSelect">
                    <el-menu-item index="shouye">首页</el-menu-item>
                    <el-menu-item index="myBean">我嘞个豆！</el-menu-item>
                </el-menu>
            </el-col>
        </el-row>
    </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'

const activeIndex = ref('shouye')

// 响应式状态，默认选中（亮色模式）
const isDark = ref(false)

// 从 localStorage 恢复状态
onMounted(() => {
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme !== null) {
    isDark.value = savedTheme === 'dark'
    updateTheme(isDark.value)
  } else {
    // 首次加载默认亮色模式
    updateTheme(false)
  }
})

// 监听主题变化
watch(isDark, (newValue) => {
  updateTheme(newValue)
  localStorage.setItem('theme', newValue ? 'dark' : 'light')
})

// 更新主题
const updateTheme = (isDark) => {
  document.documentElement.style.setProperty('--bg-color', isDark ? '#212121' : '#F5F0DC')
  document.documentElement.style.setProperty('--text-color', isDark ? '#F5F0DC' : '#212121')
  // 设置 data-theme 属性，用于 ShouYe.vue 的主题切换
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
}

const handleSelect = (key, keyPath) => {
    console.log(key, keyPath)
}
</script>

<style scoped>
:deep(.el-menu) {
    border: none;
    background-color: rgba(255, 255, 255, 0);
    color: var(--text-color, #000000);
}

:deep(.el-menu-item) {
    color: var(--text-color, #000000);
}

:deep(.el-menu-item:hover) {
    color: var(--text-color, #000000);
}

:deep(.el-menu-item.is-active) {
    color: var(--text-color, #000000);
}
.header{
    line-height: 60px;
    border-bottom: 1px solid #d8d8d8;
}
/* From Uiverse.io by JkHuger */ 
.l {
  display: block;
  margin-bottom: 1.5em;
  font-size: 1em;
  cursor: pointer;
}

.l {
  background-color: rgba(0, 0, 0, 0.45);
  border-radius: 0.75em;
  box-shadow: 0.125em 0.125em 0 0.125em rgba(0, 0, 0, 0.1) inset;
  color: #fdea7b;
  display: inline-flex;
  align-items: center;
  margin: auto;
  padding: 0.15em;
  width: 3em;
  height: 1.5em;
  transition:
    background-color 0.1s 0.3s ease-out,
    box-shadow 0.1s 0.3s ease-out;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
}

.l:before,
.l:after {
  content: "";
  display: block;
}

.l:before {
  background-color: currentColor;
  border-radius: 50%;
  width: 1.2em;
  height: 1.2em;
  transition:
    background-color 0.1s 0.3s ease-out,
    transform 0.3s ease-out;
  z-index: 1;
  transform: translateX(125%);
}

.l:after {
  background:
    linear-gradient(transparent 50%, rgba(0, 0, 0, 0.15) 0) 0 50% / 50% 100%,
    repeating-linear-gradient(90deg, #bbb 0, #bbb, #bbb 20%, #999 20%, #999 40%)
      0 50% / 50% 100%,
    radial-gradient(circle at 50% 50%, #888 25%, transparent 26%);
  background-repeat: no-repeat;
  border: 0.25em solid transparent;
  border-left: 0.4em solid currentColor;
  border-right: 0 solid transparent;
  transition:
    border-left-color 0.1s 0.3s ease-out,
    transform 0.3s ease-out;
  transform: translateX(-2.5%) rotateY(180deg);
  transform-origin: 25% 50%;
  width: 1.2em;
  height: 1em;
  box-sizing: border-box;
}

.l:checked {
  background-color: rgba(0, 0, 0, 0.7);
  box-shadow: 0.125em 0.125em 0 0.125em rgba(0, 0, 0, 0.3) inset;
}

.l:checked:before {
  background-color: #d7d7d7;
  transform: translateX(0);
}

.l:checked:after {
  border-left-color: #d8d8d8;
  transform: translateX(-22.5%) rotateY(0);
}

.l:focus {
  outline: 0;
}

</style>