<template>
  <div class="perler-container">
    <el-row :gutter="20">
      <el-col :span="16">
        <div class="canvas-container" 
             ref="canvasContainer"
             @wheel.prevent="handleWheel"
             @mousedown="handleMouseDown"
             @mousemove="handleMouseMove"
             @mouseup="handleMouseUp"
             @mouseleave="handleMouseUp">
          <canvas ref="canvas" id="perlerCanvas"></canvas>
          <div v-if="!img" class="upload-tip">
            <el-icon><Picture /></el-icon>
            <p>请上传图片开始转换</p>
          </div>
          <div class="zoom-controls" v-if="img">
            <el-button @click="zoomIn" circle size="small">+</el-button>
            <span class="zoom-level">{{ Math.round(zoom * 100) }}%</span>
            <el-button @click="zoomOut" circle size="small">-</el-button>
            <el-button @click="resetZoom" size="small">重置</el-button>
          </div>
        </div>
      </el-col>

      <el-col :span="8">
        <div class="control-panel">
          <h2>控制面板</h2>
          
          <div class="control-item">
            <el-upload
              class="upload-demo"
              :show-file-list="false"
              :auto-upload="false"
              :on-change="handleUpload"
              accept="image/*"
            >
              <el-button type="primary" icon="Upload">上传图片</el-button>
            </el-upload>
          </div>

          <div class="control-item">
            <label>格子大小 (精度): {{ gridSize }}</label>
            <el-slider v-model="gridSize" :min="5" :max="50" show-stops></el-slider>
          </div>

          <div class="control-item">
            <label>对比度增强: {{ contrast }}</label>
            <el-slider v-model="contrast" :min="0.8" :max="2.0" :step="0.1"></el-slider>
          </div>

          <div class="control-item btn-group">
            <el-button type="success" @click="render" icon="Refresh">重新渲染</el-button>
            <el-button type="warning" @click="download" icon="Download">高清导出</el-button>
            <el-button type="danger" @click="reset" icon="Delete">重置</el-button>
          </div>

          <div class="stat-area" v-if="Object.keys(colorUsage).length > 0">
            <h3>色号统计 ({{ totalCount }})</h3>
            <div class="tags">
              <el-tag 
                v-for="(count, code) in colorUsage" 
                :key="code" 
                type="info" 
                style="margin: 2px;"
              >
                {{ code }}: {{ count }}
              </el-tag>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { Picture, Upload, Refresh, Download, Delete } from '@element-plus/icons-vue'

export default {
  components: { Picture, Upload, Refresh, Download, Delete },
  data() {
    return {
      img: null,
      gridSize: 20,
      contrast: 1.2,
      colorUsage: {},
      renderTimer: null,
      
      zoom: 1,
      panX: 0,
      panY: 0,
      isDragging: false,
      dragStartX: 0,
      dragStartY: 0,
      panStartX: 0,
      panStartY: 0,
      
      gridData: [],
      cols: 0,
      rows: 0,
      
      colors: {
            // H系 黑白灰无彩色
  H1: [252, 248, 240], H2: [255, 255, 255], H3: [230, 230, 230], H4: [200, 200, 200],
  H5: [168, 168, 168], H6: [120, 120, 120], H7: [0, 0, 0], H8: [45, 45, 45],
  H9: [70, 75, 80], H10: [90, 95, 100], H11: [100, 105, 110], H12: [140, 145, 150],
  H13: [185, 190, 195], H14: [210, 215, 220], H15: [225, 230, 235], H16: [240, 242, 245],
  H17: [245, 247, 250], H18: [250, 252, 255], H19: [253, 254, 255], H20: [255, 255, 255],

  // A系 黄色·橙黄
  A1: [250, 245, 205], A2: [252, 254, 214], A3: [252, 255, 146], A4: [247, 236, 92],
  A5: [240, 216, 58], A6: [253, 169, 81], A7: [250, 140, 79], A8: [251, 218, 77],
  A9: [247, 157, 95], A10: [244, 126, 56], A11: [254, 219, 153], A12: [255, 200, 100],
  A13: [255, 180, 60], A14: [247, 88, 66], A15: [251, 246, 94], A16: [255, 220, 130],
  A17: [255, 210, 110], A18: [250, 190, 70], A19: [245, 170, 50], A20: [240, 150, 40],
  A21: [235, 130, 30], A22: [230, 110, 20], A23: [225, 90, 10], A24: [220, 70, 0],
  A25: [215, 50, 0], A26: [210, 30, 0],

  // B系 绿色系
  B1: [180, 240, 220], B2: [120, 220, 120], B3: [60, 180, 60], B4: [30, 150, 70],
  B5: [20, 120, 50], B6: [80, 100, 60], B7: [100, 140, 80], B8: [140, 180, 100],
  B9: [160, 200, 120], B10: [190, 220, 150], B11: [210, 235, 180], B12: [220, 240, 200],
  B13: [90, 160, 130], B14: [60, 130, 100], B15: [40, 110, 80], B16: [20, 90, 60],
  B17: [158, 179, 62], B18: [230, 237, 79], B19: [38, 183, 142], B20: [200, 235, 210],
  B21: [170, 215, 190], B22: [140, 195, 170], B23: [110, 175, 150], B24: [80, 155, 130],
  B25: [50, 135, 110], B26: [20, 115, 90],

  // C系 蓝色系
  C1: [180, 225, 255], C2: [100, 180, 255], C3: [30, 90, 220], C4: [20, 70, 180],
  C5: [10, 50, 140], C6: [0, 30, 100], C7: [150, 200, 250], C8: [120, 170, 230],
  C9: [90, 140, 210], C10: [60, 110, 190], C11: [40, 80, 170], C12: [20, 60, 150],
  C13: [0, 40, 130], C14: [170, 210, 240], C15: [140, 190, 230], C16: [110, 170, 220],
  C17: [80, 150, 210], C18: [50, 130, 200], C19: [30, 110, 190], C20: [10, 90, 180],
  C21: [0, 70, 170], C22: [0, 50, 150], C23: [0, 30, 130], C24: [0, 10, 110],
  C25: [0, 0, 90], C26: [0, 0, 70], C27: [250, 212, 191],

  // D系 大地棕·卡其
  D1: [235, 210, 180], D2: [210, 180, 140], D3: [180, 140, 100], D4: [150, 110, 70],
  D5: [120, 80, 50], D6: [90, 60, 40], D7: [70, 40, 30], D8: [50, 30, 20],
  D9: [190, 150, 110], D10: [160, 120, 80], D11: [130, 90, 60], D12: [100, 70, 40],
  D13: [80, 50, 30], D14: [60, 40, 20], D15: [200, 170, 140], D16: [170, 140, 110],
  D17: [140, 110, 80], D18: [110, 80, 50], D19: [90, 60, 30], D20: [70, 50, 20],
  D21: [50, 30, 10],

  // E系 肤色·粉色
  E1: [250, 228, 210], E2: [245, 215, 190], E3: [235, 200, 170], E4: [225, 185, 150],
  E5: [215, 170, 130], E6: [205, 155, 110], E7: [195, 140, 90], E8: [185, 125, 70],
  E9: [255, 240, 230], E10: [255, 230, 220], E11: [248, 232, 220], E12: [242, 220, 205],
  E13: [236, 210, 190], E14: [230, 200, 175], E15: [224, 190, 160], E16: [255, 225, 230],
  E17: [255, 210, 215], E18: [255, 195, 200], E19: [255, 180, 185], E20: [255, 165, 170],
  E21: [255, 150, 155], E22: [255, 135, 140], E23: [255, 120, 125], E24: [255, 105, 110],

  // F系 红色·玫红·酒红
  F1: [255, 200, 200], F2: [230, 40, 40], F3: [200, 20, 20], F4: [170, 0, 0],
  F5: [140, 0, 0], F6: [120, 30, 30], F7: [255, 100, 100], F8: [255, 70, 70],
  F9: [220, 80, 100], F10: [200, 60, 80], F11: [180, 40, 60], F12: [160, 20, 40],
  F13: [140, 0, 20], F14: [255, 140, 150], F15: [255, 120, 130], F16: [255, 100, 110],
  F17: [255, 80, 90], F18: [255, 60, 70], F19: [255, 40, 50], F20: [255, 20, 30],
  F21: [240, 0, 10], F22: [220, 0, 0],

  // G系 紫色系
  G1: [220, 180, 255], G2: [180, 140, 220], G3: [140, 80, 220], G4: [100, 40, 180],
  G5: [80, 20, 160], G6: [60, 0, 140], G7: [110, 80, 150], G8: [90, 60, 130],
  G9: [70, 40, 110], G10: [50, 20, 90], G11: [200, 160, 230], G12: [170, 130, 210],
  G13: [140, 100, 190], G14: [110, 70, 170], G15: [90, 50, 150], G16: [70, 30, 130],
  G17: [50, 10, 110], G18: [230, 200, 250], G19: [210, 180, 240], G20: [190, 160, 230],
  G21: [170, 140, 220], G22: [150, 120, 210], G23: [130, 100, 200], G24: [110, 80, 190],

  // I系 青色·蒂芙尼湖蓝（重点补齐）
  I1: [200, 240, 245], I2: [140, 220, 230], I3: [90, 200, 220], I4: [50, 180, 205],
  I5: [20, 160, 190], I6: [10, 140, 175], I7: [180, 235, 242], I8: [110, 215, 228],
  I9: [70, 195, 215], I10: [35, 175, 200], I11: [245, 250, 252], I12: [220, 240, 248],

  // J系 独立纯橘色系
  J1: [255, 220, 180], J2: [255, 190, 120], J3: [255, 160, 80], J4: [245, 130, 50],
  J5: [235, 100, 30], J6: [225, 80, 20], J7: [250, 205, 160],

  // K系 金属银色系
  K1: [240, 242, 245], K2: [220, 222, 225], K3: [200, 202, 205],
  K4: [180, 182, 185], K5: [160, 162, 165],

  // L系 莫兰迪低饱和色系
  L1: [210, 225, 240], L2: [215, 235, 220], L3: [240, 220, 225], L4: [225, 215, 240],
  L5: [245, 235, 220], L6: [230, 225, 215], L7: [220, 215, 205], L8: [210, 205, 195],

  // M系 珠光特殊色（含 M24）
  M1: [210, 190, 170], M2: [190, 170, 150], M3: [170, 150, 130], M4: [150, 130, 110],
  M5: [130, 110, 90], M6: [110, 90, 70], M7: [200, 180, 160], M8: [180, 160, 140],
  M9: [160, 140, 120], M10: [140, 120, 100], M11: [120, 100, 80], M12: [100, 80, 60],
  M13: [220, 200, 180], M14: [205, 185, 165], M15: [190, 170, 150], M16: [175, 155, 135],
  M17: [160, 140, 120], M18: [145, 125, 105], M19: [130, 110, 90], M20: [115, 95, 75],
  M21: [100, 80, 60], M22: [85, 65, 45], M23: [70, 50, 30], M24: [185, 130, 105],
  M25: [195, 150, 125], M26: [205, 170, 145], M27: [215, 190, 165], M28: [225, 210, 185],

  // R系 复古大地杂色系
  R1: [230, 215, 200], R2: [215, 200, 185], R3: [200, 185, 170],
  R4: [185, 170, 155], R5: [170, 155, 140]

      }
    }
  },
  computed: {
    totalCount() {
      return Object.values(this.colorUsage).reduce((a, b) => a + b, 0)
    }
  },
  watch: {
    gridSize() { this.debounceRender() },
    contrast() { this.debounceRender() }
  },
  methods: {
    handleUpload(file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const image = new Image()
        image.onload = () => {
          const maxDim = 1200
          let w = image.width
          let h = image.height
          if (w > maxDim || h > maxDim) {
            const ratio = Math.min(maxDim / w, maxDim / h)
            w *= ratio
            h *= ratio
          }
          
          const canvas = document.createElement('canvas')
          canvas.width = w
          canvas.height = h
          const ctx = canvas.getContext('2d')
          ctx.drawImage(image, 0, 0, w, h)
          
          const compressedImg = new Image()
          compressedImg.src = canvas.toDataURL('image/jpeg', 0.9)
          compressedImg.onload = () => {
            this.img = compressedImg
            this.computeGridData()
            this.render()
          }
        }
        image.src = e.target.result
      }
      reader.readAsDataURL(file.raw)
    },

    debounceRender() {
      clearTimeout(this.renderTimer)
      this.renderTimer = setTimeout(() => {
        this.computeGridData()
        this.render()
      }, 300)
    },

    rgb2lab(r, g, b) {
      let [rn, gn, bn] = [r, g, b].map(v => v / 255)
      rn = rn > 0.04045 ? ((rn + 0.055) / 1.055) ** 2.4 : rn / 12.92
      gn = gn > 0.04045 ? ((gn + 0.055) / 1.055) ** 2.4 : gn / 12.92
      bn = bn > 0.04045 ? ((bn + 0.055) / 1.055) ** 2.4 : bn / 12.92
      let x = rn * 0.4124 + gn * 0.3576 + bn * 0.1805
      let y = rn * 0.2126 + gn * 0.7152 + bn * 0.0722
      let z = rn * 0.0193 + gn * 0.1192 + bn * 0.9505
      x /= 0.95047; y /= 1; z /= 1.08883
      const f = t => t > 0.008856 ? t ** (1/3) : 7.787 * t + 16/116
      return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))]
    },
    deltaE(lab1, lab2) {
      return Math.sqrt(lab1.reduce((sum, val, i) => sum + (val - lab2[i]) ** 2, 0))
    },
    getBestMatch(r, g, b) {
      const targetLab = this.rgb2lab(r, g, b)
      let minDelta = Infinity
      let best = { code: 'H7', rgb: [0, 0, 0] }

      for (const code in this.colors) {
        const c = this.colors[code]
        const d = this.deltaE(targetLab, this.rgb2lab(...c))
        if (d < minDelta) {
          minDelta = d
          best = { code, rgb: c }
        }
      }
      return best
    },

    computeGridData() {
      if (!this.img) return
      const g = this.gridSize
      const cols = Math.ceil(this.img.width / g)
      const rows = Math.ceil(this.img.height / g)
      
      const tempCanvas = document.createElement('canvas')
      tempCanvas.width = cols * g
      tempCanvas.height = rows * g
      const tCtx = tempCanvas.getContext('2d')
      tCtx.imageSmoothingEnabled = false
      tCtx.drawImage(this.img, 0, 0, cols * g, rows * g)
      const imgData = tCtx.getImageData(0, 0, cols * g, rows * g).data
      
      const gridData = []
      this.colorUsage = {}
      
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          let sumR = 0, sumG = 0, sumB = 0, count = 0
          
          for (let dy = 0; dy < g; dy++) {
            for (let dx = 0; dx < g; dx++) {
              const px = (x * g + dx)
              const py = (y * g + dy)
              const i = (py * (cols * g) + px) * 4
              sumR += imgData[i]
              sumG += imgData[i + 1]
              sumB += imgData[i + 2]
              count++
            }
          }
          
          let r = this.enhance(sumR / count)
          let gVal = this.enhance(sumG / count)
          let b = this.enhance(sumB / count)
          
          const best = this.getBestMatch(r, gVal, b)
          this.colorUsage[best.code] = (this.colorUsage[best.code] || 0) + 1
          
          gridData.push({
            x, y,
            r: Math.round(r),
            g: Math.round(gVal),
            b: Math.round(b),
            code: best.code,
            rgb: best.rgb
          })
        }
      }
      
      this.gridData = gridData
      this.cols = cols
      this.rows = rows
    },
    
    drawGrid(canvas, ctx, g, gridData, showLabels) {
      ctx.imageSmoothingEnabled = false
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      for (const cell of gridData) {
        ctx.fillStyle = `rgb(${cell.rgb.join(',')})`
        ctx.fillRect(cell.x * g, cell.y * g, g, g)
        
        ctx.strokeStyle = "#e0e0e0"
        ctx.lineWidth = Math.max(0.5, g * 0.03)
        ctx.strokeRect(cell.x * g, cell.y * g, g, g)
        
        if (showLabels && g >= 6) {
          const fontSize = g >= 20 ? g * 0.45 : (g >= 12 ? g * 0.4 : g * 0.35)
          const brightness = cell.rgb[0] + cell.rgb[1] + cell.rgb[2]
          ctx.fillStyle = brightness > 400 ? "#000" : "#fff"
          ctx.font = `bold ${fontSize}px sans-serif`
          ctx.textAlign = "center"
          ctx.textBaseline = "middle"
          ctx.fillText(cell.code, cell.x * g + g / 2, cell.y * g + g / 2)
        }
      }
    },
    
    render() {
      if (!this.img || this.gridData.length === 0) return
      
      const g = this.gridSize
      const effectiveG = Math.round(g * this.zoom)
      const canvas = this.$refs.canvas
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      
      canvas.width = this.cols * effectiveG
      canvas.height = this.rows * effectiveG
      
      const showLabels = effectiveG >= 8
      
      this.drawGrid(canvas, ctx, effectiveG, this.gridData, showLabels)
      
      this.$nextTick(() => {
        this.updateScrollPosition()
      })
    },
    
    updateScrollPosition() {
      const container = this.$refs.canvasContainer
      if (!container) return
      
      const canvas = this.$refs.canvas
      const containerRect = container.getBoundingClientRect()
      const canvasRect = canvas.getBoundingClientRect()
      
      const scrollLeft = (canvasRect.width - containerRect.width) / 2 + this.panX
      const scrollTop = (canvasRect.height - containerRect.height) / 2 + this.panY
      
      container.scrollLeft = Math.max(0, scrollLeft)
      container.scrollTop = Math.max(0, scrollTop)
    },

    enhance(val) {
      return Math.max(0, Math.min(255, (val - 128) * this.contrast + 128))
    },

    download() {
      if (!this.img || this.gridData.length === 0) return
      
      const exportG = Math.max(this.gridSize * 10, 50)
      const tempCanvas = document.createElement('canvas')
      const tempCtx = tempCanvas.getContext('2d')
      
      tempCanvas.width = this.cols * exportG
      tempCanvas.height = this.rows * exportG
      
      this.drawGrid(tempCanvas, tempCtx, exportG, this.gridData, true)
      
      const url = tempCanvas.toDataURL("image/png", 1.0)
      const a = document.createElement('a')
      a.href = url
      a.download = `perler_pattern_${this.img.width}x${this.img.height}.png`
      a.click()
    },
    
    reset() {
      this.img = null
      this.colorUsage = {}
      this.gridData = []
      this.cols = 0
      this.rows = 0
      this.zoom = 1
      this.panX = 0
      this.panY = 0
      const ctx = this.$refs.canvas.getContext('2d')
      ctx.clearRect(0, 0, this.$refs.canvas.width, this.$refs.canvas.height)
    },
    
    handleWheel(e) {
      const delta = e.deltaY > 0 ? -0.1 : 0.1
      const newZoom = Math.max(0.1, Math.min(10, this.zoom + delta))
      
      const rect = this.$refs.canvasContainer.getBoundingClientRect()
      const mouseX = e.clientX - rect.left + this.$refs.canvasContainer.scrollLeft
      const mouseY = e.clientY - rect.top + this.$refs.canvasContainer.scrollTop
      
      this.panX = mouseX - (mouseX - this.panX) * (newZoom / this.zoom)
      this.panY = mouseY - (mouseY - this.panY) * (newZoom / this.zoom)
      this.zoom = newZoom
      
      this.render()
    },
    
    handleMouseDown(e) {
      if (!this.img) return
      this.isDragging = true
      this.dragStartX = e.clientX
      this.dragStartY = e.clientY
      this.panStartX = this.$refs.canvasContainer.scrollLeft
      this.panStartY = this.$refs.canvasContainer.scrollTop
      this.$refs.canvasContainer.style.cursor = 'grabbing'
    },
    
    handleMouseMove(e) {
      if (!this.isDragging) return
      const dx = e.clientX - this.dragStartX
      const dy = e.clientY - this.dragStartY
      this.$refs.canvasContainer.scrollLeft = this.panStartX - dx
      this.$refs.canvasContainer.scrollTop = this.panStartY - dy
    },
    
    handleMouseUp() {
      this.isDragging = false
      if (this.$refs.canvasContainer) {
        this.$refs.canvasContainer.style.cursor = 'grab'
      }
    },
    
    zoomIn() {
      this.zoom = Math.min(10, this.zoom + 0.2)
      this.render()
    },
    
    zoomOut() {
      this.zoom = Math.max(0.1, this.zoom - 0.2)
      this.render()
    },
    
    resetZoom() {
      this.zoom = 1
      this.panX = 0
      this.panY = 0
      this.render()
    }
  },
  
  mounted() {
    if (this.$refs.canvasContainer) {
      this.$refs.canvasContainer.style.cursor = 'grab'
    }
  }
}
</script>

<style scoped>
.perler-container {
  padding: 20px;
  background-color: var(--bg-color, #f5f7fa);
  height: 100vh;
  box-sizing: border-box;
}

.canvas-container {
  position: relative;
  background-color: var(--bg-color, #fff);
  border: 1px solid var(--el-color-primary);
  border-radius: 10px;
  overflow: auto;
  height: 85vh;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.1);
  cursor: grab;
}

.canvas-container:active {
  cursor: grabbing;
}

canvas {
  display: block;
}

.zoom-controls {
  position: absolute;
  bottom: 15px;
  right: 15px;
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.9);
  padding: 6px 10px;
  border-radius: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  z-index: 10;
}

.zoom-level {
  font-size: 12px;
  font-weight: bold;
  color: #303133;
  min-width: 40px;
  text-align: center;
}

.upload-tip {
  text-align: center;
  color: #909399;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
.upload-tip .el-icon {
  font-size: 60px;
  margin-bottom: 10px;
}

.control-panel {
  background: var(--bg-color, #fff);
  padding: 20px;
  border-radius: 10px;
  height: 81vh;
  overflow-y: auto;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.1);
  color: var(--text-color, #303133);
}

.control-item {
  margin-bottom: 20px;
}

.control-item label {
  display: block;
  margin-bottom: 8px;
  font-weight: bold;
  color: var(--text-color, #303133);
}

.btn-group {
  display: flex;
  gap: 10px;
}

.stat-area {
  margin-top: 30px;
  border-top: 1px solid #eee;
  padding-top: 20px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
</style>
