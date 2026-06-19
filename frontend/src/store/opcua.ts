import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { OPCUANode, DataValue, AlarmEvent, SubscriptionConfig, AlarmKnowledge } from '../types'

export const useOpcuaStore = defineStore('opcua', () => {
  // 状态
  const nodeTree = ref<OPCUANode[]>([])
  const selectedNode = ref<OPCUANode | null>(null)
  const subscriptions = ref<Map<string, SubscriptionConfig>>(new Map())
  const alarms = ref<AlarmEvent[]>([])
  const realTimeData = ref<Map<string, DataValue>>(new Map())
  const isConnected = ref(false)
  const dataHistory = ref<Map<string, Array<{ timestamp: number; value: number }>>>(new Map())
  const alarmKnowledgeList = ref<AlarmKnowledge[]>([])
  const selectedKnowledge = ref<AlarmKnowledge | null>(null)
  const knowledgeFilterSeverity = ref<string>('')

  // 初始化模拟节点树
  function initNodeTree() {
    nodeTree.value = [
      {
        id: 'server',
        name: 'Server',
        nodeId: 'ns=0;i=2253',
        type: 'Object',
        description: 'OPC-UA 服务器根节点',
        children: [
          {
            id: 'objects',
            name: 'Objects',
            nodeId: 'ns=0;i=85',
            type: 'Object',
            description: '对象文件夹',
            children: [
              {
                id: 'plc_area1',
                name: 'PLC_Area1',
                nodeId: 'ns=2;i=1001',
                type: 'Object',
                description: '1号生产区域 PLC',
                children: [
                  {
                    id: 'temp_sensor',
                    name: 'Temperature_Sensor',
                    nodeId: 'ns=2;i=1002',
                    type: 'Variable',
                    dataType: 'Double',
                    value: 25.6,
                    unit: '°C',
                    quality: 'Good',
                    description: '温度传感器'
                  },
                  {
                    id: 'pressure_transmitter',
                    name: 'Pressure_Transmitter',
                    nodeId: 'ns=2;i=1003',
                    type: 'Variable',
                    dataType: 'Double',
                    value: 3.45,
                    unit: 'MPa',
                    quality: 'Good',
                    description: '压力变送器'
                  },
                  {
                    id: 'pump_status',
                    name: 'Pump_Status',
                    nodeId: 'ns=2;i=1004',
                    type: 'Variable',
                    dataType: 'Boolean',
                    value: true,
                    quality: 'Good',
                    description: '泵运行状态'
                  }
                ]
              },
              {
                id: 'plc_area2',
                name: 'PLC_Area2',
                nodeId: 'ns=2;i=2001',
                type: 'Object',
                description: '2号生产区域 PLC',
                children: [
                  {
                    id: 'flow_meter',
                    name: 'Flow_Meter',
                    nodeId: 'ns=2;i=2002',
                    type: 'Variable',
                    dataType: 'Double',
                    value: 156.7,
                    unit: 'L/min',
                    quality: 'Good',
                    description: '流量计'
                  },
                  {
                    id: 'valve_position',
                    name: 'Valve_Position',
                    nodeId: 'ns=2;i=2003',
                    type: 'Variable',
                    dataType: 'Double',
                    value: 75,
                    unit: '%',
                    quality: 'Good',
                    description: '阀门开度'
                  },
                  {
                    id: 'motor_speed',
                    name: 'Motor_Speed',
                    nodeId: 'ns=2;i=2004',
                    type: 'Variable',
                    dataType: 'Int32',
                    value: 1480,
                    unit: 'RPM',
                    quality: 'Good',
                    description: '电机转速'
                  }
                ]
              }
            ]
          }
        ]
      }
    ]
  }

  // 模拟实时数据更新
  function simulateDataUpdate() {
    const nodes = getAllVariableNodes()
    nodes.forEach(node => {
      const currentValue = realTimeData.value.get(node.id)?.value ?? node.value
      
      let newValue: number | boolean | string
      if (node.dataType === 'Double') {
        const numVal = typeof currentValue === 'number' ? currentValue : parseFloat(String(currentValue))
        const variation = (Math.random() - 0.5) * 2
        newValue = Math.round((numVal + variation) * 100) / 100
      } else if (node.dataType === 'Int32') {
        const numVal = typeof currentValue === 'number' ? currentValue : parseInt(String(currentValue))
        const variation = Math.floor((Math.random() - 0.5) * 10)
        newValue = numVal + variation
      } else if (node.dataType === 'Boolean') {
        newValue = Math.random() > 0.95 ? !currentValue : currentValue
      } else {
        newValue = currentValue
      }

      const dataValue: DataValue = {
        nodeId: node.nodeId,
        value: newValue,
        quality: Math.random() > 0.98 ? 'Uncertain' : 'Good',
        timestamp: Date.now(),
        sourceTimestamp: Date.now(),
        serverTimestamp: Date.now()
      }

      realTimeData.value.set(node.id, dataValue)
      node.value = newValue
      node.quality = dataValue.quality

      // 记录历史数据
      const history = dataHistory.value.get(node.id) || []
      history.push({ timestamp: Date.now(), value: typeof newValue === 'number' ? newValue : 0 })
      if (history.length > 100) history.shift()
      dataHistory.value.set(node.id, history)

      // 检查报警条件
      checkAlarms(node, newValue)
    })
  }

  // 检查报警
  function checkAlarms(node: OPCUANode, value: number | boolean | string) {
    if (node.id === 'temp_sensor' && typeof value === 'number' && value > 28) {
      addAlarm({
        nodeId: node.nodeId,
        nodeName: node.name,
        severity: 'High',
        message: `温度过高: ${value}°C (阈值: 28°C)`,
        value,
        threshold: 28
      })
    }
    if (node.id === 'pressure_transmitter' && typeof value === 'number' && value > 4.0) {
      addAlarm({
        nodeId: node.nodeId,
        nodeName: node.name,
        severity: 'Critical',
        message: `压力超限: ${value} MPa (阈值: 4.0 MPa)`,
        value,
        threshold: 4.0
      })
    }
    if (node.id === 'motor_speed' && typeof value === 'number' && value > 1550) {
      addAlarm({
        nodeId: node.nodeId,
        nodeName: node.name,
        severity: 'Medium',
        message: `电机转速偏高: ${value} RPM (阈值: 1550 RPM)`,
        value,
        threshold: 1550
      })
    }
  }

  // 添加报警
  function addAlarm(alarm: Omit<AlarmEvent, 'id' | 'timestamp' | 'acknowledged'>) {
    const newAlarm: AlarmEvent = {
      ...alarm,
      id: `alarm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      acknowledged: false
    }
    alarms.value.unshift(newAlarm)
    if (alarms.value.length > 50) alarms.value.pop()
  }

  // 获取所有变量节点
  function getAllVariableNodes(): OPCUANode[] {
    const variables: OPCUANode[] = []
    function traverse(nodes: OPCUANode[]) {
      nodes.forEach(node => {
        if (node.type === 'Variable') {
          variables.push(node)
        }
        if (node.children) {
          traverse(node.children)
        }
      })
    }
    traverse(nodeTree.value)
    return variables
  }

  // 选择节点
  function selectNode(node: OPCUANode) {
    selectedNode.value = node
  }

  // 添加订阅
  function addSubscription(nodeId: string, config: Partial<SubscriptionConfig> = {}) {
    const subscription: SubscriptionConfig = {
      nodeId,
      publishingInterval: config.publishingInterval || 1000,
      samplingInterval: config.samplingInterval || 500,
      queueSize: config.queueSize || 10,
      discardOldest: config.discardOldest ?? true,
      enabled: true
    }
    subscriptions.value.set(nodeId, subscription)
  }

  // 移除订阅
  function removeSubscription(nodeId: string) {
    subscriptions.value.delete(nodeId)
  }

  // 确认报警
  function acknowledgeAlarm(alarmId: string) {
    const alarm = alarms.value.find(a => a.id === alarmId)
    if (alarm) {
      alarm.acknowledged = true
    }
  }

  // 清空报警
  function clearAlarms() {
    alarms.value = []
  }

  // 初始化报警知识库
  function initAlarmKnowledge() {
    alarmKnowledgeList.value = [
      {
        id: 'TEMP_HIGH',
        alarmType: 'TemperatureHigh',
        alarmName: '温度过高报警',
        severity: 'High',
        description: '当温度传感器检测到温度超过设定阈值时触发，表明设备可能存在过热风险。',
        causes: [
          '环境温度过高',
          '冷却系统故障',
          '设备负载过大',
          '温度传感器故障或校准偏移',
          '散热风扇损坏'
        ],
        handlingSteps: [
          '立即确认报警节点位置和当前温度值',
          '检查冷却系统运行状态（风扇、水冷）',
          '检查设备负载情况',
          '如有必要，降低设备负载或启动备用冷却',
          '若温度持续上升，按紧急停机流程操作',
          '故障排除后复位报警'
        ],
        safetyNotes: [
          '高温设备表面可能造成烫伤，操作时佩戴防护手套',
          '紧急停机前确认下游设备已做好停机准备',
          '处理过程中保持通讯畅通，随时报告现场情况',
          '恢复运行前必须确认故障原因已排除'
        ],
        relatedNodeIds: ['temp_sensor'],
        createdAt: Date.now(),
        updatedAt: Date.now()
      },
      {
        id: 'PRESSURE_OVERLIMIT',
        alarmType: 'PressureOverlimit',
        alarmName: '压力超限报警',
        severity: 'Critical',
        description: '当压力变送器检测到压力超过安全阈值时触发，属于严重级报警，需立即处理。',
        causes: [
          '管道堵塞',
          '泵出口阀门意外关闭',
          '压力变送器故障',
          '系统背压过高',
          '安全阀失效'
        ],
        handlingSteps: [
          '立即通知现场人员确认压力值',
          '检查相关管路阀门状态',
          '启动泄压流程，缓慢降低系统压力',
          '检查泵运行状态，必要时紧急停泵',
          '排查管道是否存在堵塞情况',
          '校验安全阀功能是否正常',
          '故障排除后逐步恢复系统运行'
        ],
        safetyNotes: [
          '高压系统存在爆炸风险，严禁在未泄压情况下拆卸设备',
          '泄压时注意人员站在侧方，避免介质喷射',
          '佩戴防护面罩和防护服',
          '处理完成后必须进行压力试验确认无泄漏'
        ],
        relatedNodeIds: ['pressure_transmitter'],
        createdAt: Date.now(),
        updatedAt: Date.now()
      },
      {
        id: 'MOTOR_SPEED_HIGH',
        alarmType: 'MotorSpeedHigh',
        alarmName: '电机转速偏高报警',
        severity: 'Medium',
        description: '电机转速超过正常运行范围，可能影响产品质量或导致设备损坏。',
        causes: [
          '负载突然降低',
          '变频控制器参数异常',
          '转速传感器故障',
          '电网电压波动',
          '机械传动系统异常'
        ],
        handlingSteps: [
          '检查电机实际转速显示值',
          '确认负载连接情况，是否存在丢载',
          '检查变频控制器输出频率',
          '验证转速传感器工作状态',
          '如有必要停机检查机械传动部件',
          '调整参数或更换故障部件后恢复运行'
        ],
        safetyNotes: [
          '旋转部件检查前必须断电并锁定',
          '高速旋转中切勿用手或工具接触旋转部件',
          '参数调整后必须进行试运行确认'
        ],
        relatedNodeIds: ['motor_speed'],
        createdAt: Date.now(),
        updatedAt: Date.now()
      },
      {
        id: 'PUMP_STATUS_ABNORMAL',
        alarmType: 'PumpStatusAbnormal',
        alarmName: '泵状态异常报警',
        severity: 'High',
        description: '泵运行状态异常，包括启停异常或运行中意外停机。',
        causes: [
          '电源故障',
          '电机过载保护触发',
          '泵体机械故障',
          '控制回路故障',
          '液位过低保护触发'
        ],
        handlingSteps: [
          '检查泵供电状态',
          '检查电机保护装置状态',
          '检查关联液位是否正常',
          '手动尝试远程或就地启动测试',
          '排查控制回路信号',
          '排除故障后恢复运行'
        ],
        safetyNotes: [
          '断电检修前必须确认电源已断开并挂牌上锁',
          '检查泵体前确认已完全停稳',
          '试运行时人员远离联轴器等旋转部件'
        ],
        relatedNodeIds: ['pump_status'],
        createdAt: Date.now(),
        updatedAt: Date.now()
      },
      {
        id: 'FLOW_ABNORMAL',
        alarmType: 'FlowAbnormal',
        alarmName: '流量异常报警',
        severity: 'Medium',
        description: '流量计检测到流量异常，过高或过低。',
        causes: [
          '管道泄漏',
          '滤网堵塞',
          '泵出力不足',
          '流量计故障',
          '阀门开度异常'
        ],
        handlingSteps: [
          '检查实际流量与历史数据对比',
          '检查相关阀门位置',
          '检查泵运行状态',
          '检查管道是否有泄漏点',
          '检查滤网压差判断是否堵塞',
          '清理或更换故障部件'
        ],
        safetyNotes: [
          '处理管道泄漏时注意介质温度和压力',
          '拆卸前确认已泄压降温',
          '佩戴合适的个人防护装备'
        ],
        relatedNodeIds: ['flow_meter'],
        createdAt: Date.now(),
        updatedAt: Date.now()
      },
      {
        id: 'VALVE_ABNORMAL',
        alarmType: 'ValvePositionAbnormal',
        alarmName: '阀门位置异常报警',
        severity: 'Low',
        description: '阀门实际位置与设定值偏差过大。',
        causes: [
          '执行器故障',
          '阀杆卡涩',
          '位置反馈信号异常',
          '气源/电源故障'
        ],
        handlingSteps: [
          '检查阀门实际位置',
          '检查执行器动力源（气/电）',
          '手动操作测试阀门动作',
          '检查反馈信号线路',
          '根据故障原因维修或更换'
        ],
        safetyNotes: [
          '带压操作阀门时注意介质方向',
          '检修前确认上下游阀门已隔离',
          '工艺管道泄压后再进行维修'
        ],
        relatedNodeIds: ['valve_position'],
        createdAt: Date.now(),
        updatedAt: Date.now()
      }
    ]
  }

  // 根据节点ID查找对应的报警知识库
  function getKnowledgeByNodeId(nodeId: string): AlarmKnowledge | undefined {
    return alarmKnowledgeList.value.find(k =>
      k.relatedNodeIds.includes(nodeId)
    )
  }

  // 根据报警类型查找对应的报警知识库
  function getKnowledgeByAlarmType(alarmType: string): AlarmKnowledge | undefined {
    return alarmKnowledgeList.value.find(k => k.alarmType === alarmType)
  }

  // 选择知识库条目查看详情
  function selectKnowledge(knowledge: AlarmKnowledge | null) {
    selectedKnowledge.value = knowledge
  }

  // 设置严重程度过滤
  function setKnowledgeFilterSeverity(severity: string) {
    knowledgeFilterSeverity.value = severity
  }

  // 连接模拟
  function connect() {
    isConnected.value = true
    initNodeTree()
    initAlarmKnowledge()
  }

  // 断开连接
  function disconnect() {
    isConnected.value = false
  }

  // 计算属性
  const activeAlarmsCount = computed(() => alarms.value.filter(a => !a.acknowledged).length)
  const criticalAlarmsCount = computed(() => alarms.value.filter(a => a.severity === 'Critical' && !a.acknowledged).length)
  const filteredKnowledgeList = computed(() => {
    if (!knowledgeFilterSeverity.value) return alarmKnowledgeList.value
    return alarmKnowledgeList.value.filter(k => k.severity === knowledgeFilterSeverity.value)
  })

  return {
    // 状态
    nodeTree,
    selectedNode,
    subscriptions,
    alarms,
    realTimeData,
    isConnected,
    dataHistory,
    alarmKnowledgeList,
    selectedKnowledge,
    knowledgeFilterSeverity,
    // 方法
    initNodeTree,
    simulateDataUpdate,
    selectNode,
    addSubscription,
    removeSubscription,
    acknowledgeAlarm,
    clearAlarms,
    connect,
    disconnect,
    getAllVariableNodes,
    initAlarmKnowledge,
    getKnowledgeByNodeId,
    getKnowledgeByAlarmType,
    selectKnowledge,
    setKnowledgeFilterSeverity,
    // 计算属性
    activeAlarmsCount,
    criticalAlarmsCount,
    filteredKnowledgeList
  }
})
