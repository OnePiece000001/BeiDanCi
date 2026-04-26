
<template>
  <div class="common-layout">
    <el-container>
      
      <el-header>
        <HeaderVue />
      </el-header>

      <el-container>
        <el-main>
          <router-view />
        </el-main>
      </el-container>
    
    </el-container>
  </div>
</template>



<script setup>
import HeaderVue from '@/components/buju/HeaderVue.vue'
</script>

<style scoped>
.common-layout {
    height: 100vh;
}
:deep(.el-main) {
  padding: 0;
}
/* .aside {
  height: 100vh;
} */
</style>
