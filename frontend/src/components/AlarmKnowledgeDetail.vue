<template>
  <el-dialog
    v-model="visible"
    :title="knowledge?.alarmName || '报警知识详情'"
    width="700px"
    class="knowledge-detail-dialog"
    @close="handleClose"
  >
    <div v-if="knowledge" class="knowledge-detail">
      <div class="knowledge-header">
        <el-tag :type="getSeverityType(knowledge.severity)" size="large" effect="dark">
          {{ getSeverityLabel(knowledge.severity) }}
        </el-tag>
        <span class="knowledge-type">{{ knowledge.alarmType }}</span>
      </div>

      <p class="knowledge-desc">{{ knowledge.description }}</p>

      <el-divider />

      <div class="knowledge-section">
        <h4 class="section-title">
          <el-icon :size="18" class="section-icon"><QuestionFilled /></el-icon>
          可能原因
        </h4>
        <div class="cause-list">
          <div
            v-for="(cause, index) in knowledge.causes"
            :key="index"
            class="cause-item"
          >
            <span class="cause-index">{{ index + 1 }}</span>
            <span class="cause-text">{{ cause }}</span>
          </div>
        </div>
      </div>

      <el-divider />

      <div class="knowledge-section">
        <h4 class="section-title">
          <el-icon :size="18" class="section-icon"><Tools /></el-icon>
          处理步骤
        </h4>
        <div class="step-list">
          <div
            v-for="(step, index) in knowledge.handlingSteps"
            :key="index"
            class="step-item"
          >
            <div class="step-number">{{ index + 1 }}</div>
            <div class="step-content">{{ step }}</div>
          </div>
        </div>
      </div>

      <el-divider />

      <div class="knowledge-section">
        <h4 class="section-title">
          <el-icon :size="18" class="section-icon warning-icon"><Warning /></el-icon>
          安全注意事项
        </h4>
        <div class="safety-list">
          <div
            v-for="(note, index) in knowledge.safetyNotes"
            :key="index"
            class="safety-item"
          >
            <el-icon :size="16" class="safety-icon"><Warning /></el-icon>
            <span>{{ note }}</span>
          </div>
        </div>
      </div>

      <el-divider v-if="knowledge.relatedNodeIds.length > 0" />

      <div v-if="knowledge.relatedNodeIds.length > 0" class="knowledge-section">
        <h4 class="section-title">
          <el-icon :size="18" class="section-icon"><Link /></el-icon>
          关联节点
        </h4>
        <div class="related-nodes">
          <el-tag
            v-for="nodeId in knowledge.relatedNodeIds"
            :key="nodeId"
            size="small"
            type="info"
          >
            {{ nodeId }}
          </el-tag>
        </div>
      </div>
    </div>

    <template #footer>
      <el-button @click="handleClose">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { QuestionFilled, Tools, Warning, Link } from '@element-plus/icons-vue'
import type { AlarmKnowledge } from '../types'

const props = defineProps<{
  modelValue: boolean
  knowledge: AlarmKnowledge | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'close'): void
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value)
})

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

function handleClose() {
  emit('close')
}

watch(
  () => props.modelValue,
  (val) => {
    if (!val) {
      emit('close')
    }
  }
)
</script>

<style scoped>
.knowledge-detail-dialog :deep(.el-dialog) {
  background: #0f172a;
  border: 1px solid rgba(71, 85, 105, 0.5);
}

.knowledge-detail-dialog :deep(.el-dialog__header) {
  border-bottom: 1px solid rgba(71, 85, 105, 0.5);
  margin: 0;
  padding: 16px 24px;
}

.knowledge-detail-dialog :deep(.el-dialog__title) {
  color: #e2e8f0;
}

.knowledge-detail-dialog :deep(.el-dialog__body) {
  color: #cbd5e1;
  padding: 20px 24px;
}

.knowledge-detail-dialog :deep(.el-divider) {
  --el-border-color: rgba(71, 85, 105, 0.5);
}

.knowledge-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.knowledge-type {
  color: #64748b;
  font-size: 13px;
  font-family: monospace;
}

.knowledge-desc {
  color: #94a3b8;
  font-size: 14px;
  line-height: 1.6;
  margin: 0;
  padding: 12px 16px;
  background: rgba(30, 41, 59, 0.5);
  border-radius: 6px;
}

.knowledge-section {
  margin-bottom: 8px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #e2e8f0;
  font-size: 15px;
  font-weight: 600;
  margin: 0 0 12px 0;
}

.section-icon {
  color: #22d3ee;
}

.warning-icon {
  color: #f59e0b;
}

.cause-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cause-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 14px;
  background: rgba(30, 41, 59, 0.5);
  border-radius: 6px;
  border-left: 3px solid #38bdf8;
}

.cause-index {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  background: rgba(56, 189, 248, 0.2);
  color: #38bdf8;
  border-radius: 50%;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
}

.cause-text {
  color: #cbd5e1;
  font-size: 14px;
  line-height: 1.5;
}

.step-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.step-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 16px;
  background: rgba(30, 41, 59, 0.5);
  border-radius: 6px;
  border-left: 3px solid #10b981;
}

.step-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  background: rgba(16, 185, 129, 0.2);
  color: #10b981;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
}

.step-content {
  color: #cbd5e1;
  font-size: 14px;
  line-height: 1.6;
}

.safety-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.safety-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 14px;
  background: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.3);
  border-radius: 6px;
}

.safety-icon {
  color: #f59e0b;
  flex-shrink: 0;
  margin-top: 2px;
}

.safety-item span {
  color: #fcd34d;
  font-size: 14px;
  line-height: 1.5;
}

.related-nodes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
