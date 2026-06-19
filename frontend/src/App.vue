<template>
  <div class="app-container">
    <!-- 顶部导航栏 -->
    <header class="app-header">
      <div class="header-left">
        <el-icon :size="24" class="text-cyan-400"><Monitor /></el-icon>
        <h1 class="app-title">OPC-UA 工业节点浏览与数据采集</h1>
      </div>
      <div class="header-tabs">
        <div
          class="tab-item"
          :class="{ 'tab-active': activeTab === 'dashboard' }"
          @click="activeTab = 'dashboard'"
        >
          <el-icon :size="16"><Monitor /></el-icon>
          <span>数据监控</span>
        </div>
        <div
          class="tab-item"
          :class="{ 'tab-active': activeTab === 'knowledge' }"
          @click="activeTab = 'knowledge'"
        >
          <el-icon :size="16"><Reading /></el-icon>
          <span>报警知识库</span>
        </div>
      </div>
      <div class="header-right">
        <el-badge :value="store.activeAlarmsCount" :max="99" class="alarm-badge">
          <el-icon :size="20" class="text-yellow-400"><Bell /></el-icon>
        </el-badge>
        <el-tag type="success" v-if="store.isConnected" class="status-tag">
          <el-icon><CircleCheck /></el-icon>
          在线
        </el-tag>
        <el-tag type="danger" v-else class="status-tag">
          <el-icon><CircleClose /></el-icon>
          离线
        </el-tag>
        <el-button
          :type="store.isConnected ? 'danger' : 'success'"
          size="small"
          @click="toggleConnection"
        >
          {{ store.isConnected ? '断开' : '连接' }}
        </el-button>
      </div>
    </header>

    <!-- 主内容区域 -->
    <div class="app-main">
      <!-- 数据监控视图 -->
      <template v-if="activeTab === 'dashboard'">
        <!-- 左侧面板: 节点树 -->
        <aside class="left-panel">
          <NodeTree />
        </aside>

        <!-- 中央区域: 仪表盘 -->
        <main class="center-panel">
          <DataDashboard />
        </main>

        <!-- 右侧面板: 报警列表 -->
        <aside class="right-panel">
          <div class="alarm-panel">
            <div class="alarm-header">
              <h3 class="text-lg font-bold text-yellow-400">报警事件</h3>
              <el-button type="danger" size="small" text @click="store.clearAlarms()" v-if="store.alarms.length > 0">
                清空
              </el-button>
            </div>

            <div class="alarm-stats">
              <el-tag type="danger" size="small">严重: {{ criticalCount }}</el-tag>
              <el-tag type="warning" size="small">活跃: {{ store.activeAlarmsCount }}</el-tag>
              <el-tag type="info" size="small">总计: {{ store.alarms.length }}</el-tag>
            </div>

            <div class="alarm-list">
              <div
                v-for="alarm in store.alarms"
                :key="alarm.id"
                class="alarm-item"
                :class="{
                  'alarm-critical': alarm.severity === 'Critical',
                  'alarm-high': alarm.severity === 'High',
                  'alarm-medium': alarm.severity === 'Medium',
                  'alarm-acknowledged': alarm.acknowledged
                }"
              >
                <div class="alarm-item-header">
                  <el-tag
                    :type="getSeverityType(alarm.severity)"
                    size="small"
                    effect="dark"
                  >
                    {{ getSeverityLabel(alarm.severity) }}
                  </el-tag>
                  <span class="alarm-time">{{ formatTime(alarm.timestamp) }}</span>
                </div>
                <div class="alarm-item-body">
                  <span class="alarm-node">{{ alarm.nodeName }}</span>
                  <p class="alarm-message">{{ alarm.message }}</p>
                </div>
                <div class="alarm-item-actions">
                  <el-button
                    type="success"
                    size="small"
                    text
                    @click.stop="openKnowledgeFromAlarm(alarm)"
                    title="查看知识库"
                  >
                    <el-icon><QuestionFilled /></el-icon>
                    知识库
                  </el-button>
                  <el-button
                    v-if="!alarm.acknowledged"
                    type="primary"
                    size="small"
                    text
                    @click.stop="store.acknowledgeAlarm(alarm.id)"
                  >
                    确认
                  </el-button>
                </div>
              </div>

              <div v-if="store.alarms.length === 0" class="no-alarms">
                <el-empty description="暂无报警" :image-size="60" />
              </div>
            </div>
          </div>
        </aside>
      </template>

      <!-- 报警知识库视图 -->
      <main v-else class="knowledge-panel">
        <AlarmKnowledge />
      </main>
    </div>

    <!-- 知识库详情弹窗 -->
    <AlarmKnowledgeDetail
      v-model="knowledgeDetailVisible"
      :knowledge="currentAlarmKnowledge"
      @close="currentAlarmKnowledge = null"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Monitor, Bell, CircleCheck, CircleClose, Reading, QuestionFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useOpcuaStore } from './store/opcua'
import NodeTree from './components/NodeTree.vue'
import DataDashboard from './components/DataDashboard.vue'
import AlarmKnowledge from './components/AlarmKnowledge.vue'
import AlarmKnowledgeDetail from './components/AlarmKnowledgeDetail.vue'
import type { AlarmEvent } from './types'

const store = useOpcuaStore()
const updateTimer = ref<number | null>(null)
const activeTab = ref<'dashboard' | 'knowledge'>('dashboard')
const knowledgeDetailVisible = ref(false)
const currentAlarmKnowledge = ref<import('./types').AlarmKnowledge | null>(null)

const criticalCount = computed(() =>
  store.alarms.filter(a => a.severity === 'Critical' && !a.acknowledged).length
)

function openKnowledgeFromAlarm(alarm: AlarmEvent) {
  const nodeId = extractNodeIdFromAlarm(alarm)
  if (nodeId) {
    const knowledge = store.getKnowledgeByNodeId(nodeId)
    if (knowledge) {
      currentAlarmKnowledge.value = knowledge
      knowledgeDetailVisible.value = true
      return
    }
  }
  ElMessage.info('该报警暂无对应的知识库条目')
}

function extractNodeIdFromAlarm(alarm: AlarmEvent): string | null {
  if (alarm.nodeName.includes('Temperature')) return 'temp_sensor'
  if (alarm.nodeName.includes('Pressure')) return 'pressure_transmitter'
  if (alarm.nodeName.includes('Motor') || alarm.nodeName.includes('电机')) return 'motor_speed'
  if (alarm.nodeName.includes('Pump') || alarm.nodeName.includes('泵')) return 'pump_status'
  if (alarm.nodeName.includes('Flow') || alarm.nodeName.includes('流量')) return 'flow_meter'
  if (alarm.nodeName.includes('Valve') || alarm.nodeName.includes('阀门')) return 'valve_position'
  return null
}

function toggleConnection() {
  if (store.isConnected) {
    store.disconnect()
    if (updateTimer.value) {
      clearInterval(updateTimer.value)
      updateTimer.value = null
    }
    ElMessage.warning('已断开 OPC-UA 连接')
  } else {
    store.connect()
    startSimulation()
    ElMessage.success('已连接 OPC-UA 服务器')
  }
}

function startSimulation() {
  updateTimer.value = window.setInterval(() => {
    store.simulateDataUpdate()
  }, 1000)
}

function getSeverityType(severity: AlarmEvent['severity']) {
  switch (severity) {
    case 'Critical': return 'danger'
    case 'High': return 'danger'
    case 'Medium': return 'warning'
    case 'Low': return 'info'
    case 'Info': return 'info'
  }
}

function getSeverityLabel(severity: AlarmEvent['severity']) {
  switch (severity) {
    case 'Critical': return '严重'
    case 'High': return '高'
    case 'Medium': return '中'
    case 'Low': return '低'
    case 'Info': return '信息'
  }
}

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('zh-CN', { hour12: false })
}

onMounted(() => {
  store.connect()
  startSimulation()
})

onUnmounted(() => {
  if (updateTimer.value) {
    clearInterval(updateTimer.value)
  }
})
</script>

<style scoped>
.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #0f172a;
  overflow: hidden;
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 56px;
  background: rgba(15, 23, 42, 0.95);
  border-bottom: 1px solid rgba(71, 85, 105, 0.5);
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.app-title {
  font-size: 18px;
  font-weight: bold;
  background: linear-gradient(90deg, #06b6d4, #22d3ee);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.header-tabs {
  display: flex;
  gap: 4px;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}

.tab-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px;
  border-radius: 6px;
  color: #64748b;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-item:hover {
  background: rgba(71, 85, 105, 0.3);
  color: #94a3b8;
}

.tab-active {
  background: rgba(34, 211, 238, 0.15);
  color: #22d3ee;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.status-tag {
  display: flex;
  align-items: center;
  gap: 4px;
}

.app-main {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.left-panel {
  width: 320px;
  background: rgba(30, 41, 59, 0.6);
  border-right: 1px solid rgba(71, 85, 105, 0.5);
  overflow-y: auto;
  flex-shrink: 0;
}

.center-panel {
  flex: 1;
  overflow-y: auto;
  background: #0f172a;
}

.right-panel {
  width: 360px;
  background: rgba(30, 41, 59, 0.6);
  border-left: 1px solid rgba(71, 85, 105, 0.5);
  overflow-y: auto;
  flex-shrink: 0;
}

.knowledge-panel {
  flex: 1;
  overflow-y: auto;
  background: #0f172a;
}

.alarm-panel {
  padding: 12px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.alarm-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.alarm-stats {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.alarm-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.alarm-item {
  background: rgba(30, 41, 59, 0.8);
  border: 1px solid rgba(71, 85, 105, 0.5);
  border-radius: 6px;
  padding: 10px;
  border-left: 3px solid #64748b;
}

.alarm-critical {
  border-left-color: #ef4444;
  background: rgba(239, 68, 68, 0.08);
}

.alarm-high {
  border-left-color: #f97316;
  background: rgba(249, 115, 22, 0.05);
}

.alarm-medium {
  border-left-color: #eab308;
  background: rgba(234, 179, 8, 0.05);
}

.alarm-acknowledged {
  opacity: 0.5;
}

.alarm-item-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.alarm-time {
  font-size: 11px;
  color: #64748b;
  font-family: monospace;
}

.alarm-node {
  font-size: 12px;
  color: #94a3b8;
  font-weight: 500;
}

.alarm-message {
  font-size: 13px;
  color: #cbd5e1;
  margin-top: 4px;
}

.alarm-item-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.no-alarms {
  display: flex;
  justify-content: center;
  padding-top: 40px;
}

.alarm-badge {
  cursor: pointer;
}
</style>
