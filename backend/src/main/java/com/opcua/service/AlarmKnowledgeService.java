package com.opcua.service;

import com.opcua.model.AlarmKnowledge;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
public class AlarmKnowledgeService {

    private final Map<String, AlarmKnowledge> knowledgeBase = new ConcurrentHashMap<>();

    @PostConstruct
    public void init() {
        initDefaultKnowledge();
    }

    private void initDefaultKnowledge() {
        create(new AlarmKnowledge(
                "TEMP_HIGH",
                "TemperatureHigh",
                "温度过高报警",
                "High",
                "当温度传感器检测到温度超过设定阈值时触发，表明设备可能存在过热风险。",
                Arrays.asList(
                        "环境温度过高",
                        "冷却系统故障",
                        "设备负载过大",
                        "温度传感器故障或校准偏移",
                        "散热风扇损坏"
                ),
                Arrays.asList(
                        "立即确认报警节点位置和当前温度值",
                        "检查冷却系统运行状态（风扇、水冷）",
                        "检查设备负载情况",
                        "如有必要，降低设备负载或启动备用冷却",
                        "若温度持续上升，按紧急停机流程操作",
                        "故障排除后复位报警"
                ),
                Arrays.asList(
                        "高温设备表面可能造成烫伤，操作时佩戴防护手套",
                        "紧急停机前确认下游设备已做好停机准备",
                        "处理过程中保持通讯畅通，随时报告现场情况",
                        "恢复运行前必须确认故障原因已排除"
                ),
                Arrays.asList("temp_sensor")
        ));

        create(new AlarmKnowledge(
                "PRESSURE_OVERLIMIT",
                "PressureOverlimit",
                "压力超限报警",
                "Critical",
                "当压力变送器检测到压力超过安全阈值时触发，属于严重级报警，需立即处理。",
                Arrays.asList(
                        "管道堵塞",
                        "泵出口阀门意外关闭",
                        "压力变送器故障",
                        "系统背压过高",
                        "安全阀失效"
                ),
                Arrays.asList(
                        "立即通知现场人员确认压力值",
                        "检查相关管路阀门状态",
                        "启动泄压流程，缓慢降低系统压力",
                        "检查泵运行状态，必要时紧急停泵",
                        "排查管道是否存在堵塞情况",
                        "校验安全阀功能是否正常",
                        "故障排除后逐步恢复系统运行"
                ),
                Arrays.asList(
                        "高压系统存在爆炸风险，严禁在未泄压情况下拆卸设备",
                        "泄压时注意人员站在侧方，避免介质喷射",
                        "佩戴防护面罩和防护服",
                        "处理完成后必须进行压力试验确认无泄漏"
                ),
                Arrays.asList("pressure_transmitter")
        ));

        create(new AlarmKnowledge(
                "MOTOR_SPEED_HIGH",
                "MotorSpeedHigh",
                "电机转速偏高报警",
                "Medium",
                "电机转速超过正常运行范围，可能影响产品质量或导致设备损坏。",
                Arrays.asList(
                        "负载突然降低",
                        "变频控制器参数异常",
                        "转速传感器故障",
                        "电网电压波动",
                        "机械传动系统异常"
                ),
                Arrays.asList(
                        "检查电机实际转速显示值",
                        "确认负载连接情况，是否存在丢载",
                        "检查变频控制器输出频率",
                        "验证转速传感器工作状态",
                        "如有必要停机检查机械传动部件",
                        "调整参数或更换故障部件后恢复运行"
                ),
                Arrays.asList(
                        "旋转部件检查前必须断电并锁定",
                        "高速旋转中切勿用手或工具接触旋转部件",
                        "参数调整后必须进行试运行确认"
                ),
                Arrays.asList("motor_speed")
        ));

        create(new AlarmKnowledge(
                "PUMP_STATUS_ABNORMAL",
                "PumpStatusAbnormal",
                "泵状态异常报警",
                "High",
                "泵运行状态异常，包括启停异常或运行中意外停机。",
                Arrays.asList(
                        "电源故障",
                        "电机过载保护触发",
                        "泵体机械故障",
                        "控制回路故障",
                        "液位过低保护触发"
                ),
                Arrays.asList(
                        "检查泵供电状态",
                        "检查电机保护装置状态",
                        "检查关联液位是否正常",
                        "手动尝试远程或就地启动测试",
                        "排查控制回路信号",
                        "排除故障后恢复运行"
                ),
                Arrays.asList(
                        "断电检修前必须确认电源已断开并挂牌上锁",
                        "检查泵体前确认已完全停稳",
                        "试运行时人员远离联轴器等旋转部件"
                ),
                Arrays.asList("pump_status")
        ));

        create(new AlarmKnowledge(
                "FLOW_ABNORMAL",
                "FlowAbnormal",
                "流量异常报警",
                "Medium",
                "流量计检测到流量异常，过高或过低。",
                Arrays.asList(
                        "管道泄漏",
                        "滤网堵塞",
                        "泵出力不足",
                        "流量计故障",
                        "阀门开度异常"
                ),
                Arrays.asList(
                        "检查实际流量与历史数据对比",
                        "检查相关阀门位置",
                        "检查泵运行状态",
                        "检查管道是否有泄漏点",
                        "检查滤网压差判断是否堵塞",
                        "清理或更换故障部件"
                ),
                Arrays.asList(
                        "处理管道泄漏时注意介质温度和压力",
                        "拆卸前确认已泄压降温",
                        "佩戴合适的个人防护装备"
                ),
                Arrays.asList("flow_meter")
        ));

        create(new AlarmKnowledge(
                "VALVE_ABNORMAL",
                "ValvePositionAbnormal",
                "阀门位置异常报警",
                "Low",
                "阀门实际位置与设定值偏差过大。",
                Arrays.asList(
                        "执行器故障",
                        "阀杆卡涩",
                        "位置反馈信号异常",
                        "气源/电源故障"
                ),
                Arrays.asList(
                        "检查阀门实际位置",
                        "检查执行器动力源（气/电）",
                        "手动操作测试阀门动作",
                        "检查反馈信号线路",
                        "根据故障原因维修或更换"
                ),
                Arrays.asList(
                        "带压操作阀门时注意介质方向",
                        "检修前确认上下游阀门已隔离",
                        "工艺管道泄压后再进行维修"
                ),
                Arrays.asList("valve_position")
        ));
    }

    public List<AlarmKnowledge> getAll() {
        return new ArrayList<>(knowledgeBase.values());
    }

    public Optional<AlarmKnowledge> getById(String id) {
        return Optional.ofNullable(knowledgeBase.get(id));
    }

    public List<AlarmKnowledge> getBySeverity(String severity) {
        return knowledgeBase.values().stream()
                .filter(k -> severity.equalsIgnoreCase(k.getSeverity()))
                .collect(Collectors.toList());
    }

    public Optional<AlarmKnowledge> getByAlarmType(String alarmType) {
        return knowledgeBase.values().stream()
                .filter(k -> alarmType.equals(k.getAlarmType()))
                .findFirst();
    }

    public Optional<AlarmKnowledge> getByNodeId(String nodeId) {
        return knowledgeBase.values().stream()
                .filter(k -> k.getRelatedNodeIds() != null && k.getRelatedNodeIds().contains(nodeId))
                .findFirst();
    }

    public AlarmKnowledge create(AlarmKnowledge knowledge) {
        String id = knowledge.getId();
        if (id == null || id.isEmpty()) {
            id = "KNOW_" + System.currentTimeMillis();
            knowledge.setId(id);
        }
        knowledge.setCreatedAt(System.currentTimeMillis());
        knowledge.setUpdatedAt(System.currentTimeMillis());
        knowledgeBase.put(id, knowledge);
        return knowledge;
    }

    public Optional<AlarmKnowledge> update(String id, AlarmKnowledge knowledge) {
        if (knowledgeBase.containsKey(id)) {
            knowledge.setId(id);
            knowledge.setCreatedAt(knowledgeBase.get(id).getCreatedAt());
            knowledge.setUpdatedAt(System.currentTimeMillis());
            knowledgeBase.put(id, knowledge);
            return Optional.of(knowledge);
        }
        return Optional.empty();
    }

    public boolean delete(String id) {
        return knowledgeBase.remove(id) != null;
    }
}
