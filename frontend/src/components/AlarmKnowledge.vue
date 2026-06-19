<template>
  <div class="alarm-knowledge">
    <div class="knowledge-header">
      <div class="knowledge-title">
        <el-icon :size="22" class="text-cyan-400"><Reading /></el-icon>
        <h3>报警知识库</h3>
      </div>
      <div class="knowledge-filters">
        <el-select
        v-model="selectedSeverity"
        placeholder="按严重程度筛选"
        size="small"
        clearable
        class="severity-filter"
        @change="handleFilterChange"
      >
        <el-option label="严重" value="Critical" />
        <el-option label="高" value="High" />
        <el-option label="中" value="Medium" />
        <el-option label="低" value="Low" />
        <el-option label="信息" value="Info" />
      </el-select>
    </div>
    </div>

    <div class="knowledge-stats">
      <el-tag size="small" type="danger">严重: {{ criticalCount }}</el-tag>
      <el-tag size="small" type="warning">高: {{ highCount }}</el-tag>
      <el-tag size="small" type="info">总计: {{ store.alarmKnowledgeList.length }}</el-tag>
    </div>

    <div class="knowledge-list">
      <div
        v-for="knowledge in store.filteredKnowledgeList"
        :key="knowledge.id"
        class="knowledge-card"
        :class="{
          'severity-critical': knowledge.severity === 'Critical',
          'severity-high': knowledge.severity === 'High',
          'severity-medium': knowledge.severity === 'Medium',
          'severity-low': knowledge.severity === 'Low'
        }"
        @click="openDetail(knowledge)"
      >
        <div class="card-header">
          <el-tag
            :type="getSeverityType(knowledge.severity)"
            size="small"
            effect="dark"
          >
            {{ getSeverityLabel(knowledge.severity) }}
          </el-tag>
          <span class="alarm-name">{{ knowledge.alarmName }}</span>
        </div>
        <p class="alarm-desc">{{ knowledge.description }}</p>
        <div class="card-footer">
          <div class="card-meta">
            <el-icon :size="14"><DataLine /></el-icon>
            <span>{{ knowledge.causes.length }} 个可能原因</span>
          </div>
          <div class="card-meta">
            <el-icon :size="14"><List /></el-icon>
            <span>{{ knowledge.handlingSteps.length }} 步处理</span>
          </div>
          <el-button type="primary" size="small" text>
            查看详情
            <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
      </div>

      <div v-if="store.filteredKnowledgeList.length === 0" class="no-knowledge">
        <el-empty description="暂无匹配的报警知识" :image-size="60" />
      </div>
    </div>

    <AlarmKnowledgeDetail
      v-model="detailVisible"
      :knowledge="currentKnowledge"
      @close="handleDetailClose"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Reading, DataLine, List, ArrowRight } from '@element-plus/icons-vue'
import { useOpcuaStore } from '../store/opcua'
import type { AlarmKnowledge } from '../types'
import AlarmKnowledgeDetail from './AlarmKnowledgeDetail.vue'

const store = useOpcuaStore()

const selectedSeverity = ref('')
const detailVisible = ref(false)
const currentKnowledge = ref<AlarmKnowledge | null>(null)

const criticalCount = computed(() =>
  store.alarmKnowledgeList.filter(k => k.severity === 'Critical').length
)

const highCount = computed(() =>
  store.alarmKnowledgeList.filter(k => k.severity === 'High').length
)

function getSeverityType(severity: AlarmKnowledge['severity']) {
  switch (severity) {
    case 'Critical': return 'danger'
    case 'High': return 'danger'
    case 'Medium': return 'warning'
    case 'Low': return 'info'
    case 'Info': return 'info'
  }
}

function getSeverityLabel(severity: AlarmKnowledge['severity']) {
  switch (severity) {
    case 'Critical': return '严重'
    case 'High': return '高'
    case 'Medium': return '中'
    case 'Low': return '低'
    case 'Info': return '信息'
  }
}

function handleFilterChange() {
  store.setKnowledgeFilterSeverity(selectedSeverity.value)
}

function openDetail(knowledge: AlarmKnowledge) {
  currentKnowledge.value = knowledge
  detailVisible.value = true
}

function handleDetailClose() {
  currentKnowledge.value = null
}
</script>

<style scoped>
.alarm-knowledge {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 16px;
}

.knowledge-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.knowledge-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.knowledge-title h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #e2e8f0;
}

.severity-filter {
  width: 160px;
}

.knowledge-stats {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.knowledge-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.knowledge-card {
  background: rgba(30, 41, 59, 0.8);
  border: 1px solid rgba(71, 85, 105, 0.5);
  border-radius: 8px;
  padding: 14px;
  cursor: pointer;
  border-left: 4px solid #64748b;
  transition: all 0.2s ease;
}

.knowledge-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  border-color: rgba(100, 116, 139, 0.8);
}

.severity-critical {
  border-left-color: #ef4444;
  background: rgba(239, 68, 68, 0.08);
}

.severity-high {
  border-left-color: #f97316;
  background: rgba(249, 115, 22, 0.05);
}

.severity-medium {
  border-left-color: #eab308;
  background: rgba(234, 179, 8, 0.05);
}

.severity-low {
  border-left-color: #3b82f6;
  background: rgba(59, 130, 246, 0.05);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.alarm-name {
  color: #e2e8f0;
  font-weight: 600;
  font-size: 15px;
}

.alarm-desc {
  color: #94a3b8;
  font-size: 13px;
  line-height: 1.5;
  margin: 0 0 10px 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  display: flex;
  align-items: center;
  gap: 12px;
}

.card-meta {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #64748b;
  font-size: 12px;
}

.no-knowledge {
  display: flex;
  justify-content: center;
  padding-top: 40px;
}
</style>
