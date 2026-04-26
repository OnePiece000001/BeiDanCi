<template>
  <div class="shouye-container">

    <div class="btn" @click="handleClick('learning')">Study</div>
    <div class="btn" @click="handleClick('review')">Review</div>

  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const handleClick = (path) => {
  router.push({ name: path })
}
</script>

<style scoped>
.shouye-container {
  width: 100%;
  height: 90vh;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 260px;
}
.btn {
  text-align: center;
  font-size: 120px;
  color: var(--text-color, #000000);
  font-weight: 1000;
  font-family: 'Arial', sans-serif;
  user-select: none; /* 禁止文字选中 */
  cursor: pointer; /* 鼠标变成手型 */
  transition: transform 0.3s ease-in-out; /* 过渡动画 */
  position: relative;
}

.btn::before {
  content: '';
  position: absolute;
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  height: 20px;
  border-radius: 50%;
  opacity: 0;
  transition: opacity 0.3s ease-in-out;
}

/* 白色主题发光效果 */
.btn:hover::before {
  opacity: 1;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.8) 0%, transparent 70%);
  box-shadow: 0 0 30px 10px rgba(255, 255, 255, 0.5);
}

/* 黑色主题发光效果 */
:root[data-theme="dark"] .btn:hover::before {
  background: radial-gradient(circle, rgba(0, 0, 0, 0.8) 0%, transparent 70%);
  box-shadow: 0 0 30px 10px rgba(0, 0, 0, 0.5);
}

.btn:hover {
  transform: translateY(-10px) scale(1.1); /* 悬浮效果：上移 + 放大 */
  animation: shake 0.5s ease-in-out; /* 晃动动画 */
}

@keyframes shake {
  0%, 100% {
    transform: translateY(-10px) scale(1.1) rotate(0deg);
  }
  25% {
    transform: translateY(-10px) scale(1.1) rotate(-5deg);
  }
  75% {
    transform: translateY(-10px) scale(1.1) rotate(5deg);
  }
}

</style>