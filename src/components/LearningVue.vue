<template>
  <div class="learning-container">
    <el-row>
      <el-col :span="11">
        <RecordVue />
      </el-col>
      <el-col :span="4">
        <PlanWord />
      </el-col>
      <el-col :span="9">
        <ChatWithAi />
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import ChatWithAi from './learning/ChatWithAi.vue'
import RecordVue from './learning/RecordVue.vue'
import PlanWord from './learning/PlanWord.vue'
</script>

<style scoped>

</style>