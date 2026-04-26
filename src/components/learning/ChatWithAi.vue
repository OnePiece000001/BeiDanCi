<template>
  <div class="chat-with-ai-container">
    <div class="chat-header">
      <div class="title">Chat With AI</div>
      <div class="header-actions">
        <el-button type="primary" @click="newChat" class="action-btn">新建对话</el-button>
        <el-button type="danger" @click="clearChat" class="action-btn">清空对话</el-button>
      </div>
    </div>
    
    <div class="chat-messages" ref="messagesRef">
      <div v-for="(message, index) in messages" :key="index" :class="['message', message.role]">
        <div v-if="message.role === 'user'" class="user-message">
          <div class="message-bubble">{{ message.content }}</div>
        </div>
        <div v-else class="assistant-message">
          <div class="message-content markdown-body" v-html="message.content"></div>
          <div class="message-actions">
            <el-button type="text" @click="copyMessage(message.content)" class="copy-btn">
              <el-icon><DocumentCopy /></el-icon>
              复制
            </el-button>
          </div>
        </div>
      </div>
      
      <div v-if="loading" class="message assistant">
        <div class="assistant-message">
          <div class="message-content">
            <div class="loading-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="chat-input-container">
      <div class="chat-input-wrapper">
        <el-input 
          v-model="inputMessage" 
          placeholder="有问题，尽管问"
          type="textarea"
          :rows="1"
          :autosize="{ minRows: 1, maxRows: 6 }"
          @keyup.enter="sendMessage"
          class="chat-input"
        />
        <div class="input-actions">
          <el-button type="text" class="input-action-btn">
            <el-icon><Microphone /></el-icon>
          </el-button>
          <el-button 
            type="primary" 
            @click="sendMessage" 
            :disabled="!inputMessage || loading"
            class="send-btn"
          >
            <el-icon><Promotion /></el-icon>
          </el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { DocumentCopy, Microphone, Promotion } from '@element-plus/icons-vue'
import { marked } from 'marked'
import hljs from 'highlight.js'
import 'highlight.js/styles/github-dark.css'

// 配置 marked 支持代码高亮
marked.setOptions({
  highlight: function(code, lang) {
    if (lang && hljs.getLanguage(lang)) {
      return hljs.highlight(code, { language: lang }).value
    }
    return hljs.highlightAuto(code).value
  },
  breaks: true,
  gfm: true
})

const messages = ref([])
const inputMessage = ref('')
const loading = ref(false)
const messagesRef = ref(null)

// 自动滚动到底部
watch(messages, () => {
  nextTick(() => {
    if (messagesRef.value) {
      messagesRef.value.scrollTop = messagesRef.value.scrollHeight
    }
  })
}, { deep: true })

const sendMessage = async () => {
  if (!inputMessage.value.trim() || loading.value) return
  
  const userMessage = inputMessage.value.trim()
  messages.value.push({ role: 'user', content: userMessage })
  inputMessage.value = ''
  loading.value = true
  
  try {
    // 调用 Ollama API
    const response = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gemma3:4b',
        messages: messages.value,
        stream: true
      })
    })
    
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let aiMessage = ''
    let messageIndex = messages.value.length
    
    messages.value.push({ role: 'assistant', content: '' })
    
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      
      const chunk = decoder.decode(value)
      const lines = chunk.split('\n')
      
      for (const line of lines) {
        if (line.trim()) {
          try {
            const data = JSON.parse(line)
            if (data.message?.content) {
              aiMessage += data.message.content
              messages.value[messageIndex].content = marked(aiMessage)
            }
          } catch (e) {
            console.error('Error parsing chunk:', e)
          }
        }
      }
    }
  } catch (error) {
    console.error('Error sending message:', error)
    messages.value.push({ role: 'assistant', content: 'Error: ' + error.message })
  } finally {
    loading.value = false
  }
}

const newChat = () => {
  messages.value = []
}

const clearChat = () => {
  messages.value = []
}

const copyMessage = (content) => {
  const text = content.replace(/<[^>]+>/g, '')
  navigator.clipboard.writeText(text).then(() => {
    ElMessage.success('复制成功')
  })
}
</script>

<style scoped>
.chat-with-ai-container {
  background-color: var(--bg-color, #212121);
  color: var(--text-color, #F5F0DC);
  min-height: 90vh;
  display: flex;
  flex-direction: column;
  padding: 0;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.title {
  font-size: 20px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.action-btn {
  padding: 8px 16px;
  border-radius: 8px;
}

.chat-messages {
  height: 700px;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.chat-messages::-webkit-scrollbar {
  display: none;
  width: 0;
  height: 0;
}

.chat-messages::-webkit-scrollbar-track {
  background: transparent;
}

.chat-messages::-webkit-scrollbar-thumb {
  background: transparent;
}

.message {
  display: flex;
  width: 100%;
}

.message.user {
  justify-content: flex-end;
}

.message.assistant {
  justify-content: flex-start;
}

.user-message {
  max-width: 70%;
}

.message-bubble {
  background-color: rgba(255, 255, 255, 0.1);
  padding: 12px 16px;
  border-radius: 18px;
  border-top-right-radius: 4px;
  line-height: 1.6;
  word-break: break-word;
}

.assistant-message {
  max-width: 85%;
  width: 100%;
}

.message-content {
  line-height: 1.8;
  padding: 0 10px;
}

.message-actions {
  margin-top: 10px;
  display: flex;
  gap: 10px;
}

.copy-btn {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
  padding: 4px 8px;
}

.copy-btn:hover {
  color: #fff;
}

.loading-dots {
  display: flex;
  gap: 6px;
  padding: 10px;
}

.loading-dots span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.6);
  animation: loading 1.4s infinite ease-in-out;
}

.loading-dots span:nth-child(1) {
  animation-delay: -0.32s;
}

.loading-dots span:nth-child(2) {
  animation-delay: -0.16s;
}

@keyframes loading {
  0%, 80%, 100% {
    transform: scale(0.8);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

.chat-input-container {
  padding: 15px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.chat-input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: 24px;
  padding: 8px 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3), 0 4px 16px rgba(0, 0, 0, 0.2);
  transition: box-shadow 0.3s ease;
}

.chat-input-wrapper:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4), 0 8px 24px rgba(0, 0, 0, 0.3);
}

/* 白色主题的输入框立体感 */
[data-theme="light"] .chat-input-wrapper {
  background-color: rgba(255, 255, 255, 0.8);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1), 0 4px 16px rgba(0, 0, 0, 0.08), inset 0 1px 2px rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(0, 0, 0, 0.08);
}

[data-theme="light"] .chat-input-wrapper:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15), 0 8px 24px rgba(0, 0, 0, 0.12), inset 0 1px 2px rgba(255, 255, 255, 0.9);
}

.chat-input {
  flex: 1;
  background-color: transparent !important;
  border: none !important;
  box-shadow: none !important;
}

:deep(.chat-input .el-textarea__inner) {
  background-color: transparent !important;
  color: var(--text-color, #F5F0DC) !important;
  border: none !important;
  box-shadow: none !important;
  resize: none;
  padding: 8px 0;
  font-size: 14px;
  line-height: 1.5;
}

:deep(.chat-input .el-textarea__inner::placeholder) {
  color: rgba(255, 255, 255, 0.4);
}

.input-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.input-action-btn {
  color: rgba(255, 255, 255, 0.6);
  padding: 8px;
  border-radius: 50%;
}

.input-action-btn:hover {
  color: #fff;
  background-color: rgba(255, 255, 255, 0.1);
}

.send-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Markdown 样式 */
:deep(.markdown-body) {
  color: var(--text-color, #F5F0DC);
}

:deep(.markdown-body p) {
  margin: 0 0 16px 0;
  line-height: 1.8;
}

:deep(.markdown-body p:last-child) {
  margin-bottom: 0;
}

:deep(.markdown-body h1),
:deep(.markdown-body h2),
:deep(.markdown-body h3),
:deep(.markdown-body h4),
:deep(.markdown-body h5),
:deep(.markdown-body h6) {
  margin: 24px 0 16px 0;
  font-weight: 600;
  line-height: 1.25;
}

:deep(.markdown-body h1) {
  font-size: 2em;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  padding-bottom: 0.3em;
}

:deep(.markdown-body h2) {
  font-size: 1.5em;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  padding-bottom: 0.3em;
}

:deep(.markdown-body h3) {
  font-size: 1.25em;
}

:deep(.markdown-body ul),
:deep(.markdown-body ol) {
  padding-left: 2em;
  margin: 0 0 16px 0;
}

:deep(.markdown-body li) {
  margin: 0.25em 0;
}

:deep(.markdown-body code) {
  background-color: rgba(255, 255, 255, 0.1);
  padding: 0.2em 0.4em;
  border-radius: 6px;
  font-size: 85%;
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
}

:deep(.markdown-body pre) {
  background-color: rgba(0, 0, 0, 0.3);
  border-radius: 12px;
  padding: 16px;
  overflow: auto;
  margin: 16px 0;
  position: relative;
}

:deep(.markdown-body pre code) {
  background-color: transparent;
  padding: 0;
  font-size: 100%;
}

:deep(.markdown-body blockquote) {
  border-left: 4px solid rgba(255, 255, 255, 0.2);
  padding-left: 16px;
  margin: 16px 0;
  color: rgba(255, 255, 255, 0.7);
}

:deep(.markdown-body a) {
  color: #58a6ff;
  text-decoration: none;
}

:deep(.markdown-body a:hover) {
  text-decoration: underline;
}

:deep(.markdown-body hr) {
  border: none;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  margin: 24px 0;
}

:deep(.markdown-body table) {
  border-collapse: collapse;
  width: 100%;
  margin: 16px 0;
}

:deep(.markdown-body table th),
:deep(.markdown-body table td) {
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 8px 12px;
}

:deep(.markdown-body table th) {
  background-color: rgba(255, 255, 255, 0.05);
  font-weight: 600;
}

:deep(.markdown-body img) {
  max-width: 100%;
  border-radius: 8px;
}

/* 代码块复制按钮 */
:deep(.markdown-body pre) {
  position: relative;
}

:deep(.markdown-body pre .copy-code-btn) {
  position: absolute;
  top: 8px;
  right: 8px;
  background-color: rgba(255, 255, 255, 0.1);
  border: none;
  color: rgba(255, 255, 255, 0.6);
  padding: 4px 8px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

:deep(.markdown-body pre .copy-code-btn:hover) {
  background-color: rgba(255, 255, 255, 0.2);
  color: #fff;
}

</style>

<style>
.chat-with-ai-container .chat-messages {
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
}

.chat-with-ai-container .chat-messages::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
}

.chat-with-ai-container .chat-messages::-webkit-scrollbar-track {
  background: transparent !important;
}

.chat-with-ai-container .chat-messages::-webkit-scrollbar-thumb {
  background: transparent !important;
}
</style>