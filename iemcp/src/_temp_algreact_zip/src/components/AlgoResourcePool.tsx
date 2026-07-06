import { useMemo, useState } from "react";
import {
  Search,
  ChevronDown,
  ChevronUp,
  HardHat,
  Flame,
  Car,
  Users,
  Eye,
  AlertTriangle,
  Zap,
  Tag,
  Cpu,
  Package,
  Clock,
  BarChart2,
  Server,
  Cloud,
  Layers,
  Filter,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  Send,
  Building2,
  Smartphone,
  Plus,
  Trash2,
  X,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import AlgoParamModal from "./AlgoParamModal";
import { type AlgoRecord } from "./algoStore";
import { recordPackageDistribution } from "./orgAlgoPackageStore";

interface AlgoResource {
  id: string;
  name: string;
  displayName: string;
  version: string;
  status: "available" | "deprecated" | "beta";
  scene: string;
  type: string;
  confidence: number;
  iou: number;
  alertCooldown: number;
  alertFrames: number;
  description: string;
  icon: React.ReactNode;
  deployEnv: string[];
  lastUpdated: string;
  modelSize: string;
  inputSize: string;
  inferenceTime: string;
  accuracy: string;
  framework: string;
  license: string;
  deployedCount: number;
  activeNodes: number;
  tags: string[];
}

export interface AlgoResourceOption {
  id: string;
  name: string;
  displayName: string;
  version: string;
  scene: string;
  type: string;
}

// ---------- 下发目标类型 ----------
interface OrgTarget {
  type: "org";
  orgId: string;
  orgName: string;
}
interface DeviceTarget {
  type: "device";
  sn: string;
  deviceName: string;
}
type DistTarget = OrgTarget | DeviceTarget;

interface SnBindEntry {
  sn: string;
  deviceName: string;
}

// ---------- 模拟组织数据 ----------
const MOCK_ORGS = [
  { id: "org-1", name: "总部 - 安防管理部" },
  { id: "org-001", name: "华东区运维部" },
  { id: "org-002", name: "北京安防中心" },
  { id: "org-003", name: "西南电力巡检队" },
  { id: "org-004", name: "广州交通管理局" },
];

// ---------- 模拟设备数据（带SN） ----------
const MOCK_DEVICES = [
  { sn: "UAV-SN-20240001", name: "无人机-华东01" },
  { sn: "UAV-SN-20240002", name: "无人机-华东02" },
  { sn: "UAV-SN-20240015", name: "无人机-北京06" },
  { sn: "EDGE-SN-88001", name: "边缘盒子-广州01" },
  { sn: "EDGE-SN-88002", name: "边缘盒子-成都01" },
  { sn: "CAM-SN-00321", name: "高空摄像头-重庆01" },
];

const envColors: Record<string, string> = {
  云端: "var(--info)",
  边缘: "var(--success)",
  机载: "var(--warning)",
};

const statusMeta: Record<
  AlgoResource["status"],
  { label: string; tagClass: string; icon: React.ReactNode }
> = {
  available: {
    label: "可用",
    tagClass: "tag-running",
    icon: <CheckCircle size={11} />,
  },
  deprecated: {
    label: "已弃用",
    tagClass: "tag-stopped",
    icon: <XCircle size={11} />,
  },
  beta: {
    label: "Beta",
    tagClass: "tag-warning",
    icon: <AlertCircle size={11} />,
  },
};

const STANDARD_SCENES: AlgoRecord["scene"][] = [
  "交通非现场执法",
  "城市综合治理",
  "交通/高速巡查",
  "施工安全监管",
];

function buildIconByScene(scene: string) {
  if (scene === "施工安全监管") return <HardHat size={18} />;
  if (scene === "城市综合治理") return <Users size={18} />;
  if (scene === "交通/高速巡查") return <AlertTriangle size={18} />;
  return <Car size={18} />;
}

function buildIconKeyByScene(scene: string): AlgoRecord["iconKey"] {
  if (scene === "施工安全监管") return "helmet";
  if (scene === "城市综合治理") return "users";
  if (scene === "交通/高速巡查") return "alert";
  return "car";
}

function toAlgoRecord(algo: AlgoResource): AlgoRecord {
  return {
    id: algo.id,
    name: algo.name,
    displayName: algo.displayName,
    version: algo.version,
    status: algo.status === "deprecated" ? "stopped" : algo.status === "beta" ? "error" : "running",
    scene: (STANDARD_SCENES.includes(algo.scene as AlgoRecord["scene"])
      ? algo.scene
      : STANDARD_SCENES[0]) as AlgoRecord["scene"],
    type: algo.type,
    confidence: algo.confidence,
    iou: algo.iou,
    alertCooldown: algo.alertCooldown,
    alertFrames: algo.alertFrames,
    description: algo.description,
    iconKey: buildIconKeyByScene(algo.scene),
    deployEnv: algo.deployEnv,
    lastUpdated: algo.lastUpdated,
    routeReference: `模型大小 ${algo.modelSize}；输入尺寸 ${algo.inputSize}；推理延迟 ${algo.inferenceTime}`,
    llmReviewEnabled: true,
    linkedStrategyConfig: "",
    sourcePackageIds: [],
  };
}

function toAlgoResource(next: AlgoRecord, previous?: AlgoResource): AlgoResource {
  const base = previous ?? {
    id: next.id,
    name: next.name,
    displayName: next.displayName,
    version: next.version,
    status: "available" as AlgoResource["status"],
    scene: next.scene,
    type: next.type,
    confidence: next.confidence,
    iou: next.iou,
    alertCooldown: next.alertCooldown,
    alertFrames: next.alertFrames,
    description: next.description,
    icon: buildIconByScene(next.scene),
    deployEnv: next.deployEnv.length > 0 ? next.deployEnv : ["云端"],
    lastUpdated: next.lastUpdated,
    modelSize: "45.0 MB",
    inputSize: "640×640",
    inferenceTime: "20ms",
    accuracy: "92.0%",
    framework: "ONNX Runtime",
    license: "企业授权",
    deployedCount: 0,
    activeNodes: 0,
    tags: ["新建算法"],
  };

  return {
    ...base,
    id: next.id,
    name: next.name,
    displayName: next.displayName,
    version: next.version,
    scene: next.scene,
    type: next.type,
    confidence: next.confidence,
    iou: next.iou,
    alertCooldown: next.alertCooldown,
    alertFrames: next.alertFrames,
    description: next.description,
    icon: buildIconByScene(next.scene),
    deployEnv: next.deployEnv.length > 0 ? next.deployEnv : base.deployEnv,
    lastUpdated: next.lastUpdated,
  };
}

const ALGO_RESOURCES: AlgoResource[] = [
  {
    id: "r-001",
    name: "helmet_detection_v3",
    displayName: "安全帽检测",
    version: "v3.2.1",
    status: "available",
    scene: "工地安全",
    type: "目标检测",
    confidence: 75,
    iou: 45,
    alertCooldown: 30,
    alertFrames: 3,
    description: `检测人员是否佩戴安全帽，适用于工地、施工现场等场景。支持多目标同步检测，单帧最大检测 32 人，内置头盔颜色分类辅助标注功能。`,
    icon: <HardHat size={18} />,
    deployEnv: ["云端", "边缘"],
    lastUpdated: "2024-06-10",
    modelSize: "48.2 MB",
    inputSize: "640×640",
    inferenceTime: "12ms",
    accuracy: "96.3%",
    framework: "TensorRT / ONNX",
    license: "企业授权",
    deployedCount: 28,
    activeNodes: 15,
    tags: ["YOLOv8", "头盔", "安全生产"],
  },
  {
    id: "r-002",
    name: "fire_smoke_detection_v2",
    displayName: "烟火识别",
    version: "v2.5.0",
    status: "available",
    scene: "消防安全",
    type: "目标检测",
    confidence: 80,
    iou: 40,
    alertCooldown: 10,
    alertFrames: 2,
    description: `识别火焰与烟雾，支持夜间红外模式，误报率低于 2%。火焰检测响应时间 ＜ 3s，已通过国家级消防安全测试标准认证。`,
    icon: <Flame size={18} />,
    deployEnv: ["云端", "边缘", "机载"],
    lastUpdated: "2024-06-08",
    modelSize: "52.7 MB",
    inputSize: "1280×720",
    inferenceTime: "18ms",
    accuracy: "94.1%",
    framework: "TensorRT / CoreML",
    license: "开源授权 (MIT)",
    deployedCount: 64,
    activeNodes: 41,
    tags: ["火焰", "烟雾", "红外", "夜视"],
  },
  {
    id: "r-003",
    name: "illegal_parking_v1",
    displayName: "车辆违停检测",
    version: "v1.8.3",
    status: "available",
    scene: "交通管理",
    type: "行为分析",
    confidence: 70,
    iou: 50,
    alertCooldown: 60,
    alertFrames: 5,
    description: `检测车辆在禁停区域的停放行为，可识别车牌信息，支持自定义多边形禁停区域划定，内置车辆出入事件统计模块。`,
    icon: <Car size={18} />,
    deployEnv: ["云端"],
    lastUpdated: "2024-05-20",
    modelSize: "63.4 MB",
    inputSize: "1920×1080",
    inferenceTime: "32ms",
    accuracy: "91.8%",
    framework: "ONNX Runtime",
    license: "企业授权",
    deployedCount: 19,
    activeNodes: 8,
    tags: ["车辆", "车牌", "违停", "交通"],
  },
  {
    id: "r-004",
    name: "crowd_density_v2",
    displayName: "人群密度分析",
    version: "v2.1.0",
    status: "available",
    scene: "公共安全",
    type: "计数分析",
    confidence: 72,
    iou: 48,
    alertCooldown: 120,
    alertFrames: 10,
    description: `实时统计区域内人员数量，超过阈值时触发拥挤预警。支持热力图可视化输出，可配合地图图层叠加展示区域密度分布。`,
    icon: <Users size={18} />,
    deployEnv: ["云端", "边缘"],
    lastUpdated: "2024-06-01",
    modelSize: "38.9 MB",
    inputSize: "640×640",
    inferenceTime: "22ms",
    accuracy: "93.5%",
    framework: "TensorRT",
    license: "企业授权",
    deployedCount: 35,
    activeNodes: 22,
    tags: ["人群", "计数", "热力图", "公共场所"],
  },
  {
    id: "r-005",
    name: "perimeter_intrusion_v4",
    displayName: "区域入侵检测",
    version: "v4.0.2",
    status: "available",
    scene: "安防周界",
    type: "行为分析",
    confidence: 85,
    iou: 55,
    alertCooldown: 15,
    alertFrames: 2,
    description: `检测人员或车辆进入指定围栏区域，支持多边形区域配置，可对不同区域设置不同告警级别，兼容 24 小时全天候昼夜识别。`,
    icon: <Eye size={18} />,
    deployEnv: ["云端", "边缘", "机载"],
    lastUpdated: "2024-06-12",
    modelSize: "44.1 MB",
    inputSize: "640×640",
    inferenceTime: "15ms",
    accuracy: "97.2%",
    framework: "TensorRT / ONNX",
    license: "企业授权",
    deployedCount: 72,
    activeNodes: 54,
    tags: ["围栏", "入侵", "安防", "多边形区域"],
  },
  {
    id: "r-006",
    name: "abnormal_behavior_v1",
    displayName: "异常行为识别",
    version: "v1.3.1",
    status: "beta",
    scene: "公共安全",
    type: "行为分析",
    confidence: 65,
    iou: 42,
    alertCooldown: 20,
    alertFrames: 4,
    description: `识别奔跑、打架、摔倒等异常行为，适用于公共场所监控。当前版本为公开 Beta，正在进行大规模场景优化，部分边缘设备可能存在兼容性问题。`,
    icon: <AlertTriangle size={18} />,
    deployEnv: ["云端"],
    lastUpdated: "2024-05-15",
    modelSize: "71.6 MB",
    inputSize: "960×540",
    inferenceTime: "45ms",
    accuracy: "88.4%",
    framework: "ONNX Runtime",
    license: "测试授权",
    deployedCount: 9,
    activeNodes: 4,
    tags: ["行为", "打架", "摔倒", "Beta"],
  },
  {
    id: "r-007",
    name: "high_voltage_detection_v2",
    displayName: "高压线检测",
    version: "v2.0.5",
    status: "available",
    scene: "电力巡检",
    type: "目标检测",
    confidence: 88,
    iou: 38,
    alertCooldown: 45,
    alertFrames: 3,
    description: `识别高压电线破损、异物悬挂等情况，专为无人机电力巡线场景优化，支持倾斜拍摄角度修正，内置绝缘子检测子模块。`,
    icon: <Zap size={18} />,
    deployEnv: ["机载", "边缘"],
    lastUpdated: "2024-06-05",
    modelSize: "56.3 MB",
    inputSize: "1280×720",
    inferenceTime: "28ms",
    accuracy: "95.7%",
    framework: "TensorRT / NCNN",
    license: "专项授权",
    deployedCount: 43,
    activeNodes: 31,
    tags: ["电力", "巡线", "无人机", "绝缘子"],
  },
  {
    id: "r-008",
    name: "face_recognition_v3",
    displayName: "人脸识别",
    version: "v3.1.0",
    status: "deprecated",
    scene: "身份核验",
    type: "识别分类",
    confidence: 90,
    iou: 35,
    alertCooldown: 5,
    alertFrames: 1,
    description: `基于人脸特征的身份核验算法，已被新版生物特征融合算法替代。当前版本仍可使用但不再接受技术支持，建议迁移至 v4.x 版本。`,
    icon: <Users size={18} />,
    deployEnv: ["云端"],
    lastUpdated: "2024-03-01",
    modelSize: "82.5 MB",
    inputSize: "112×112",
    inferenceTime: "8ms",
    accuracy: "99.1%",
    framework: "TensorRT",
    license: "企业授权（已过期）",
    deployedCount: 5,
    activeNodes: 2,
    tags: ["人脸", "识别", "已弃用"],
  },
];

export const ALGO_RESOURCE_OPTIONS: AlgoResourceOption[] = ALGO_RESOURCES.map((item) => ({
  id: item.id,
  name: item.name,
  displayName: item.displayName,
  version: item.version,
  scene: item.scene,
  type: item.type,
}));

// ==================== 下发弹窗 ====================
function DistributeModal({
  algo,
  onClose,
}: {
  algo: AlgoResource;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<"org" | "device">("org");
  const [selectedOrgs, setSelectedOrgs] = useState<string[]>([]);
  const [selectedDeviceSns, setSelectedDeviceSns] = useState<string[]>([]);
  // 手动输入SN
  const [manualSn, setManualSn] = useState("");
  const [manualSnName, setManualSnName] = useState("");
  const [manualSnList, setManualSnList] = useState<SnBindEntry[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const toggleOrg = (id: string) => {
    setSelectedOrgs((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleDevice = (sn: string) => {
    setSelectedDeviceSns((prev) =>
      prev.includes(sn) ? prev.filter((x) => x !== sn) : [...prev, sn]
    );
  };

  const addManualSn = () => {
    const trimSn = manualSn.trim();
    const trimName = manualSnName.trim();
    if (!trimSn) return;
    const already = manualSnList.some((e) => e.sn === trimSn) || selectedDeviceSns.includes(trimSn);
    if (already) {
      toast.warning(`SN ${trimSn} 已添加`);
      return;
    }
    setManualSnList((prev) => [...prev, { sn: trimSn, deviceName: trimName || trimSn }]);
    setManualSn("");
    setManualSnName("");
  };

  const removeManualSn = (sn: string) => {
    setManualSnList((prev) => prev.filter((e) => e.sn !== sn));
  };

  const handleSubmit = () => {
    const targets: DistTarget[] = [];
    if (mode === "org") {
      if (selectedOrgs.length === 0) {
        toast.error("请至少选择一个组织");
        return;
      }
      selectedOrgs.forEach((id) => {
        const org = MOCK_ORGS.find((o) => o.id === id)!;
        targets.push({ type: "org", orgId: org.id, orgName: org.name });
      });
    } else {
      const allSns = [
        ...MOCK_DEVICES.filter((d) => selectedDeviceSns.includes(d.sn)).map(
          (d) => ({ type: "device" as const, sn: d.sn, deviceName: d.name })
        ),
        ...manualSnList.map((e) => ({
          type: "device" as const,
          sn: e.sn,
          deviceName: e.deviceName,
        })),
      ];
      if (allSns.length === 0) {
        toast.error("请至少选择或输入一个设备SN");
        return;
      }
      targets.push(...allSns);
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      if (mode === "org") {
        recordPackageDistribution(selectedOrgs, [{
          id: algo.id,
          name: algo.name,
          displayName: algo.displayName,
          version: algo.version,
          scene: algo.scene,
          type: algo.type,
        }]);
      }
      console.log(`[AlgoResourcePool] 下发算法 ${algo.id} 到目标:`, targets);
      toast.success(
        `算法「${algo.displayName}」已成功下发至 ${targets.length} 个${mode === "org" ? "组织" : "设备"}`
      );
      onClose();
    }, 900);
  };

  const totalCount = mode === "org"
    ? selectedOrgs.length
    : selectedDeviceSns.length + manualSnList.length;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center"
      style={{ zIndex: 1000, background: "rgba(0,0,0,0.55)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="flex flex-col rounded-2xl overflow-hidden"
        style={{
          width: 620,
          maxHeight: "85vh",
          background: "var(--card)",
          border: "1px solid var(--border)",
          boxShadow: "0 8px 48px rgba(0,0,0,0.45)",
        }}
      >
        {/* 弹窗头部 */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid var(--border)", flexShrink: 0 }}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center rounded-lg"
              style={{ width: 36, height: 36, background: "var(--accent)", color: "var(--primary)" }}
            >
              <Send size={16} />
            </div>
            <div>
              <div className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
                算法下发
              </div>
              <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                {algo.displayName} · {algo.version}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center rounded-lg transition-all"
            style={{
              width: 28,
              height: 28,
              background: "var(--muted)",
              color: "var(--muted-foreground)",
              border: "none",
              cursor: "pointer",
            }}
          >
            <X size={14} />
          </button>
        </div>

        {/* 模式切换 */}
        <div className="px-6 pt-4 pb-3" style={{ flexShrink: 0 }}>
          <div
            className="flex items-center rounded-lg p-1"
            style={{ background: "var(--muted)", gap: 4 }}
          >
            <button
              type="button"
              onClick={() => setMode("org")}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-xs transition-all"
              style={{
                background: mode === "org" ? "var(--card)" : "transparent",
                color: mode === "org" ? "var(--primary)" : "var(--muted-foreground)",
                border: mode === "org" ? "1px solid var(--border)" : "1px solid transparent",
                cursor: "pointer",
                fontWeight: mode === "org" ? 600 : 400,
              }}
            >
              <Building2 size={13} />
              下发给组织
            </button>
            <button
              type="button"
              onClick={() => setMode("device")}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-xs transition-all"
              style={{
                background: mode === "device" ? "var(--card)" : "transparent",
                color: mode === "device" ? "var(--primary)" : "var(--muted-foreground)",
                border: mode === "device" ? "1px solid var(--border)" : "1px solid transparent",
                cursor: "pointer",
                fontWeight: mode === "device" ? 600 : 400,
              }}
            >
              <Smartphone size={13} />
              绑定设备 SN
            </button>
          </div>
        </div>

        {/* 内容区（可滚动） */}
        <div className="flex-1 overflow-y-auto px-6 pb-4">
          {mode === "org" ? (
            <div>
              <div className="text-xs mb-3" style={{ color: "var(--muted-foreground)" }}>
                选择要接收此算法的组织，该组织下所有授权设备将自动获得算法使用权限。
              </div>
              <div className="flex flex-col gap-2">
                {MOCK_ORGS.map((org) => {
                  const checked = selectedOrgs.includes(org.id);
                  return (
                    <div
                      key={org.id}
                      onClick={() => toggleOrg(org.id)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all"
                      style={{
                        border: `1px solid ${checked ? "var(--primary)" : "var(--border)"}`,
                        background: checked ? "var(--accent)" : "var(--muted)",
                      }}
                    >
                      <div
                        className="flex items-center justify-center rounded-full"
                        style={{
                          width: 32,
                          height: 32,
                          background: checked ? "var(--primary)" : "var(--card)",
                          color: checked ? "var(--primary-foreground)" : "var(--muted-foreground)",
                          flexShrink: 0,
                          transition: "all 0.2s",
                        }}
                      >
                        <Building2 size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
                          {org.name}
                        </div>
                        <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                          ID: {org.id}
                        </div>
                      </div>
                      <div
                        className="flex items-center justify-center rounded-md"
                        style={{
                          width: 20,
                          height: 20,
                          border: `2px solid ${checked ? "var(--primary)" : "var(--border)"}`,
                          background: checked ? "var(--primary)" : "transparent",
                          flexShrink: 0,
                          transition: "all 0.2s",
                        }}
                      >
                        {checked && <CheckCircle size={12} style={{ color: "var(--primary-foreground)" }} />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              <div className="text-xs mb-3" style={{ color: "var(--muted-foreground)" }}>
                从已注册设备中选择，或手动输入设备 SN 绑定算法使用权限。
              </div>

              {/* 已注册设备列表 */}
              <div
                className="text-xs font-semibold mb-2"
                style={{ color: "var(--accent-foreground)" }}
              >
                已注册设备
              </div>
              <div className="flex flex-col gap-1.5 mb-4">
                {MOCK_DEVICES.map((dev) => {
                  const checked = selectedDeviceSns.includes(dev.sn);
                  return (
                    <div
                      key={dev.sn}
                      onClick={() => toggleDevice(dev.sn)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all"
                      style={{
                        border: `1px solid ${checked ? "var(--primary)" : "var(--border)"}`,
                        background: checked ? "var(--accent)" : "var(--muted)",
                      }}
                    >
                      <div
                        className="flex items-center justify-center rounded"
                        style={{
                          width: 28,
                          height: 28,
                          background: checked ? "var(--primary)" : "var(--card)",
                          color: checked ? "var(--primary-foreground)" : "var(--muted-foreground)",
                          flexShrink: 0,
                          transition: "all 0.2s",
                        }}
                      >
                        <Smartphone size={12} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
                          {dev.name}
                        </div>
                        <div className="text-xs font-mono" style={{ color: "var(--muted-foreground)" }}>
                          SN: {dev.sn}
                        </div>
                      </div>
                      <div
                        className="flex items-center justify-center rounded-md"
                        style={{
                          width: 18,
                          height: 18,
                          border: `2px solid ${checked ? "var(--primary)" : "var(--border)"}`,
                          background: checked ? "var(--primary)" : "transparent",
                          flexShrink: 0,
                          transition: "all 0.2s",
                        }}
                      >
                        {checked && <CheckCircle size={10} style={{ color: "var(--primary-foreground)" }} />}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 手动输入SN区域 */}
              <div
                className="rounded-xl p-4"
                style={{ border: "1px solid var(--border)", background: "var(--muted)" }}
              >
                <div
                  className="text-xs font-semibold mb-3 flex items-center gap-1.5"
                  style={{ color: "var(--accent-foreground)" }}
                >
                  <Plus size={12} />
                  手动绑定设备 SN
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    className="input-tech flex-1 text-xs"
                    placeholder="输入设备 SN 编号..."
                    value={manualSn}
                    onChange={(e) => setManualSn(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") addManualSn(); }}
                  />
                  <input
                    className="input-tech text-xs"
                    style={{ width: 140 }}
                    placeholder="备注名称（可选）"
                    value={manualSnName}
                    onChange={(e) => setManualSnName(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") addManualSn(); }}
                  />
                  <button
                    type="button"
                    onClick={addManualSn}
                    className="btn-primary flex items-center gap-1 text-xs px-3 py-1.5"
                    style={{ flexShrink: 0, whiteSpace: "nowrap" }}
                  >
                    <Plus size={11} />
                    添加
                  </button>
                </div>
                {manualSnList.length > 0 && (
                  <div className="flex flex-col gap-1">
                    {manualSnList.map((entry) => (
                      <div
                        key={entry.sn}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg"
                        style={{ background: "var(--card)", border: "1px solid var(--border)" }}
                      >
                        <ChevronRight size={11} style={{ color: "var(--primary)", flexShrink: 0 }} />
                        <span className="text-xs font-mono flex-1" style={{ color: "var(--foreground)" }}>
                          {entry.sn}
                        </span>
                        {entry.deviceName !== entry.sn && (
                          <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                            {entry.deviceName}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeManualSn(entry.sn)}
                          className="flex items-center justify-center rounded transition-all"
                          style={{
                            width: 20,
                            height: 20,
                            color: "var(--muted-foreground)",
                            background: "transparent",
                            border: "none",
                            cursor: "pointer",
                            flexShrink: 0,
                          }}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "var(--destructive)"; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "var(--muted-foreground)"; }}
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 底部操作栏 */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderTop: "1px solid var(--border)", flexShrink: 0, background: "var(--card)" }}
        >
          <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
            已选择{" "}
            <span className="font-semibold" style={{ color: "var(--foreground)" }}>
              {totalCount}
            </span>{" "}
            个{mode === "org" ? "组织" : "设备"}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary text-xs px-4 py-2"
            >
              取消
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-primary flex items-center gap-2 text-xs px-5 py-2"
            >
              <Send size={12} />
              {submitting ? "下发中..." : "确认下发"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==================== 辅助组件 ====================
function ProgressBar({ value, max = 100, color = "var(--primary)" }: { value: number; max?: number; color?: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div
      style={{ height: 4, background: "var(--muted)", borderRadius: 2, overflow: "hidden" }}
    >
      <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 2, transition: "width 0.4s" }} />
    </div>
  );
}

function MetricItem({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-lg py-2 px-3"
      style={{ background: "var(--muted)", minWidth: 80, flex: "1 1 80px" }}
    >
      <span className="text-sm font-bold font-mono" style={{ color: "var(--foreground)" }}>
        {value}
      </span>
      {sub && (
        <span className="text-xs" style={{ color: "var(--primary)", fontWeight: 500 }}>
          {sub}
        </span>
      )}
      <span className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
        {label}
      </span>
    </div>
  );
}

function TechRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span style={{ color: "var(--primary)", flexShrink: 0 }}>{icon}</span>
      <span className="text-xs" style={{ color: "var(--muted-foreground)", minWidth: 60 }}>
        {label}
      </span>
      <span className="text-xs font-mono" style={{ color: "var(--foreground)" }}>
        {value}
      </span>
    </div>
  );
}

// ==================== 算法卡片 ====================
function AlgoCard({
  algo,
  onDetail,
  onConfig,
}: {
  algo: AlgoResource;
  onDetail: () => void;
  onConfig: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [showDistribute, setShowDistribute] = useState(false);
  const meta = statusMeta[algo.status];

  return (
    <>
      {showDistribute && (
        <DistributeModal algo={algo} onClose={() => setShowDistribute(false)} />
      )}
      <div
        className="card-tech"
        style={{
          marginBottom: 12,
          transition: "border-color 0.2s, box-shadow 0.2s",
          ...(expanded
            ? { borderColor: "var(--primary)", boxShadow: "0 0 16px rgba(56,189,248,0.12)" }
            : {}),
        }}
      >
        {/* 卡片头部 */}
        <div
          className="flex items-center px-4 py-3"
          style={{
            borderBottom: expanded ? "1px solid var(--border)" : "none",
          }}
        >
          {/* 点击图标/名称展开 */}
          <div
            className="flex items-center flex-1 min-w-0 cursor-pointer"
            onClick={() => setExpanded((p) => !p)}
          >
            {/* 图标 */}
            <div
              className="flex items-center justify-center rounded-lg"
              style={{
                width: 40,
                height: 40,
                background: expanded ? "var(--accent)" : "var(--muted)",
                color: "var(--primary)",
                flexShrink: 0,
                transition: "background 0.2s",
              }}
            >
              {algo.icon}
            </div>

            {/* 名称 + 版本 */}
            <div className="ml-3 flex flex-col" style={{ minWidth: 0, flex: "0 0 180px" }}>
              <span className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
                {algo.displayName}
              </span>
              <span className="text-xs mt-0.5 font-mono" style={{ color: "var(--muted-foreground)" }}>
                {algo.name} · {algo.version}
              </span>
            </div>

            {/* 场景 + 类型 */}
            <div className="flex items-center gap-2 ml-4" style={{ flex: "0 0 180px" }}>
              <span
                className="text-xs px-2 py-0.5 rounded-full flex items-center gap-1"
                style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
              >
                <Tag size={10} />
                {algo.scene}
              </span>
              <span
                className="text-xs px-2 py-0.5 rounded-full"
                style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
              >
                {algo.type}
              </span>
            </div>

            {/* 状态 */}
            <div className="flex items-center gap-1.5 ml-4" style={{ flex: "0 0 72px" }}>
              <span
                className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${meta.tagClass}`}
              >
                {meta.icon}
                {meta.label}
              </span>
            </div>

            {/* 部署环境 */}
            <div className="flex items-center gap-1.5 ml-4" style={{ flex: "0 0 160px" }}>
              {algo.deployEnv.map((env) => (
                <span
                  key={env}
                  className="text-xs px-2 py-0.5 rounded"
                  style={{
                    border: `1px solid ${envColors[env]}`,
                    color: envColors[env],
                    background: `${envColors[env]}18`,
                  }}
                >
                  {env}
                </span>
              ))}
            </div>

            {/* 已部署节点数 */}
            <div className="flex flex-col items-center ml-4" style={{ flex: "0 0 80px" }}>
              <span className="text-sm font-bold font-mono" style={{ color: "var(--foreground)" }}>
                {algo.deployedCount}
              </span>
              <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                已部署
              </span>
            </div>

            {/* 准确率 */}
            <div className="flex flex-col ml-4" style={{ flex: "0 0 100px" }}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                  准确率
                </span>
                <span className="text-xs font-mono" style={{ color: "var(--success)" }}>
                  {algo.accuracy}
                </span>
              </div>
              <ProgressBar
                value={parseFloat(algo.accuracy)}
                color={
                  parseFloat(algo.accuracy) >= 95
                    ? "var(--success)"
                    : parseFloat(algo.accuracy) >= 90
                    ? "var(--primary)"
                    : "var(--warning)"
                }
              />
            </div>
          </div>

          {/* 右侧操作区 */}
          <div className="flex items-center gap-2 ml-4 pl-2" style={{ flexShrink: 0 }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDetail();
              }}
              className="btn-secondary text-xs px-2.5 py-1"
            >
              详情
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onConfig();
              }}
              className="btn-secondary text-xs px-2.5 py-1"
            >
              配置参数
            </button>
            {/* 下发按钮 */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowDistribute(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-all"
              style={{
                background: "var(--accent)",
                color: "var(--primary)",
                border: "1px solid var(--border)",
                cursor: "pointer",
                fontWeight: 500,
                whiteSpace: "nowrap",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "var(--primary)";
                (e.currentTarget as HTMLButtonElement).style.color = "var(--primary-foreground)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "var(--accent)";
                (e.currentTarget as HTMLButtonElement).style.color = "var(--primary)";
              }}
            >
              <Send size={11} />
              下发
            </button>

            {/* 展开/收起 */}
            <div
              className="flex items-center justify-center rounded-md cursor-pointer"
              style={{
                width: 28,
                height: 28,
                background: expanded ? "var(--accent)" : "var(--muted)",
                color: expanded ? "var(--primary)" : "var(--muted-foreground)",
                transition: "background 0.2s",
              }}
              onClick={() => setExpanded((p) => !p)}
            >
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </div>
          </div>
        </div>

        {/* 展开详情 */}
        {expanded && (
          <div className="px-4 pb-4">
            {/* 描述 */}
            <div
              className="text-xs leading-relaxed rounded-lg px-4 py-3 mb-4 mt-3"
              style={{
                background: "var(--muted)",
                color: "var(--muted-foreground)",
                borderLeft: "3px solid var(--primary)",
              }}
            >
              {algo.description}
            </div>

            {/* 指标行 */}
            <div className="flex gap-3 mb-4 flex-wrap">
              <MetricItem label="模型大小" value={algo.modelSize} />
              <MetricItem label="输入尺寸" value={algo.inputSize} />
              <MetricItem label="推理延迟" value={algo.inferenceTime} />
              <MetricItem label="置信度阈值" value={`${algo.confidence}%`} />
              <MetricItem label="IOU 阈值" value={`${algo.iou}%`} />
              <MetricItem label="告警冷却" value={`${algo.alertCooldown}s`} />
              <MetricItem label="告警帧数" value={`${algo.alertFrames}帧`} />
              <MetricItem
                label="在线节点"
                value={`${algo.activeNodes}`}
                sub={`/ ${algo.deployedCount}`}
              />
            </div>

            {/* 下方双列：技术信息 + 标签 */}
            <div className="flex gap-4 flex-wrap">
              {/* 技术详情 */}
              <div
                className="rounded-lg p-3"
                style={{
                  background: "var(--muted)",
                  flex: "1 1 260px",
                  minWidth: 260,
                }}
              >
                <div
                  className="text-xs font-semibold mb-2 pb-1"
                  style={{
                    color: "var(--accent-foreground)",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  技术规格
                </div>
                <div className="flex flex-col gap-1.5">
                  <TechRow
                    icon={<Cpu size={12} />}
                    label="推理框架"
                    value={algo.framework}
                  />
                  <TechRow
                    icon={<Package size={12} />}
                    label="授权方式"
                    value={algo.license}
                  />
                  <TechRow
                    icon={<Clock size={12} />}
                    label="最后更新"
                    value={algo.lastUpdated}
                  />
                  <TechRow
                    icon={<BarChart2 size={12} />}
                    label="综合精度"
                    value={algo.accuracy}
                  />
                </div>
              </div>

              {/* 部署分布 */}
              <div
                className="rounded-lg p-3"
                style={{
                  background: "var(--muted)",
                  flex: "1 1 220px",
                  minWidth: 220,
                }}
              >
                <div
                  className="text-xs font-semibold mb-2 pb-1"
                  style={{
                    color: "var(--accent-foreground)",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  部署分布
                </div>
                <div className="flex flex-col gap-2">
                  {algo.deployEnv.map((env) => (
                    <div key={env}>
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className="text-xs flex items-center gap-1.5"
                          style={{ color: envColors[env] }}
                        >
                          {env === "云端" && <Cloud size={11} />}
                          {env === "边缘" && <Server size={11} />}
                          {env === "机载" && <Layers size={11} />}
                          {env}
                        </span>
                        <span className="text-xs font-mono" style={{ color: "var(--muted-foreground)" }}>
                          {Math.round((algo.activeNodes / algo.deployEnv.length) * (0.8 + (algo.id.charCodeAt(3) % 4) * 0.1))} 节点在线
                        </span>
                      </div>
                      <ProgressBar
                        value={60 + (algo.id.charCodeAt(3) % 30)}
                        color={envColors[env]}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* 标签云 */}
              <div
                className="rounded-lg p-3"
                style={{
                  background: "var(--muted)",
                  flex: "1 1 180px",
                  minWidth: 180,
                }}
              >
                <div
                  className="text-xs font-semibold mb-2 pb-1"
                  style={{
                    color: "var(--accent-foreground)",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  关联标签
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {algo.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        background: "var(--accent)",
                        color: "var(--accent-foreground)",
                        border: "1px solid var(--border)",
                      }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// ==================== 主组件 ====================
export default function AlgoResourcePool() {
  const [resources, setResources] = useState<AlgoResource[]>(ALGO_RESOURCES);
  const [search, setSearch] = useState("");
  const [filterScene, setFilterScene] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterEnv, setFilterEnv] = useState("all");
  const [modalAlgo, setModalAlgo] = useState<AlgoRecord | null>(null);
  const [modalTitle, setModalTitle] = useState("配置参数");

  const sceneOptions = useMemo(() => Array.from(new Set(resources.map((a) => a.scene))), [resources]);
  const typeOptions = useMemo(() => Array.from(new Set(resources.map((a) => a.type))), [resources]);

  const filtered = resources.filter((a) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      a.displayName.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      a.scene.toLowerCase().includes(q) ||
      a.tags.some((t) => t.toLowerCase().includes(q));
    const matchScene = filterScene === "all" || a.scene === filterScene;
    const matchType = filterType === "all" || a.type === filterType;
    const matchStatus = filterStatus === "all" || a.status === filterStatus;
    const matchEnv = filterEnv === "all" || a.deployEnv.includes(filterEnv);
    return matchSearch && matchScene && matchType && matchStatus && matchEnv;
  });

  const totalAvailable = resources.filter((a) => a.status === "available").length;
  const totalBeta = resources.filter((a) => a.status === "beta").length;
  const totalDeployed = resources.reduce((s, a) => s + a.deployedCount, 0);
  const totalActive = resources.reduce((s, a) => s + a.activeNodes, 0);
  const sourceStats = useMemo(
    () => [
      {
        key: "cloud",
        label: "云端算力接入",
        color: "var(--info)",
        count: resources.filter((item) => item.deployEnv.includes("云端")).length,
      },
      {
        key: "edge",
        label: "边缘算力接入",
        color: "var(--success)",
        count: resources.filter((item) => item.deployEnv.includes("边缘")).length,
      },
      {
        key: "onboard",
        label: "机载算力接入",
        color: "var(--warning)",
        count: resources.filter((item) => item.deployEnv.includes("机载")).length,
      },
    ],
    [resources],
  );

  const openCreate = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const n = resources.length + 1;
    setModalTitle("新增算法");
    setModalAlgo({
      id: `r-custom-${Date.now()}`,
      name: `custom_algo_${n}`,
      displayName: `新算法-${String(n).padStart(2, "0")}`,
      version: "v1.0.0",
      status: "stopped",
      scene: STANDARD_SCENES[0],
      type: "目标检测",
      confidence: 80,
      iou: 50,
      alertCooldown: 30,
      alertFrames: 3,
      description: "",
      iconKey: "car",
      deployEnv: ["云端"],
      lastUpdated: `${yyyy}-${mm}-${dd}`,
      routeReference: "",
      llmReviewEnabled: false,
      linkedStrategyConfig: "",
      sourcePackageIds: [],
    });
  };

  const openDetail = (algo: AlgoResource) => {
    setModalTitle("算法详情");
    setModalAlgo(toAlgoRecord(algo));
  };

  const openConfig = (algo: AlgoResource) => {
    setModalTitle("配置参数");
    setModalAlgo(toAlgoRecord(algo));
  };

  const saveModalAlgo = (next: AlgoRecord) => {
    setResources((prev) => {
      const existing = prev.find((item) => item.id === next.id);
      const mapped = toAlgoResource(next, existing);
      if (existing) return prev.map((item) => (item.id === next.id ? mapped : item));
      return [mapped, ...prev];
    });
  };

  const handleReset = () => {
    setSearch("");
    setFilterScene("all");
    setFilterType("all");
    setFilterStatus("all");
    setFilterEnv("all");
  };

  return (
    <div data-cmp="AlgoResourcePool" className="flex flex-col h-full">
      {/* 汇总统计栏 */}
      <div
        className="flex items-center rounded-lg overflow-hidden mb-5"
        style={{ border: "1px solid var(--border)", background: "var(--card)" }}
      >
        {[
          { label: "算法总数", value: String(resources.length), color: "var(--foreground)" },
          { label: "可用算法", value: String(totalAvailable), color: "var(--success)" },
          { label: "Beta 算法", value: String(totalBeta), color: "var(--warning)" },
          { label: "已部署节点", value: String(totalDeployed), color: "var(--primary)" },
          { label: "活跃节点", value: String(totalActive), color: "var(--info)" },
          { label: "覆盖场景", value: String(sceneOptions.length), color: "var(--accent-foreground)" },
        ].map((item, i, arr) => (
          <div
            key={item.label}
            className="flex flex-col items-center flex-1 py-3 px-2"
            style={{
              borderRight: i < arr.length - 1 ? "1px solid var(--border)" : "none",
            }}
          >
            <span
              className="text-lg font-bold font-mono"
              style={{ color: item.color }}
            >
              {item.value}
            </span>
            <span className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
      <div
        className="flex items-center justify-between gap-3 rounded-lg mb-4 px-4 py-3"
        style={{ background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
          当前算法包数据来自
          <span style={{ color: "var(--foreground)" }}> 云端算力、边缘算力、机载算力 </span>
          的接入汇聚
        </div>
        <div className="flex items-center gap-2">
          {sourceStats.map((item) => (
            <span
              key={item.key}
              className="text-xs px-2.5 py-1 rounded-full"
              style={{
                border: `1px solid ${item.color}`,
                color: item.color,
                background: `${item.color}18`,
              }}
            >
              {item.label} {item.count}
            </span>
          ))}
        </div>
      </div>

      {/* 工具栏 */}
      <div
        className="flex items-center gap-3 mb-4 px-4 py-3 rounded-lg"
        style={{ background: "var(--card)", border: "1px solid var(--border)" }}
      >
        {/* 搜索框 */}
        <div className="relative" style={{ flex: "1 1 240px", maxWidth: 320 }}>
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: "var(--muted-foreground)" }}
          />
          <input
            className="input-tech w-full pl-8"
            placeholder="搜索算法名称、场景、标签..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div
          className="flex items-center gap-1"
          style={{ color: "var(--muted-foreground)" }}
        >
          <Filter size={13} />
          <span className="text-xs">筛选</span>
        </div>

        {/* 场景筛选 */}
        <select
          className="input-tech"
          style={{ minWidth: 110 }}
          value={filterScene}
          onChange={(e) => setFilterScene(e.target.value)}
        >
          <option value="all">全部场景</option>
          {sceneOptions.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        {/* 类型筛选 */}
        <select
          className="input-tech"
          style={{ minWidth: 110 }}
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="all">全部类型</option>
          {typeOptions.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        {/* 状态筛选 */}
        <select
          className="input-tech"
          style={{ minWidth: 100 }}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">全部状态</option>
          <option value="available">可用</option>
          <option value="beta">Beta</option>
          <option value="deprecated">已弃用</option>
        </select>

        {/* 环境筛选 */}
        <select
          className="input-tech"
          style={{ minWidth: 100 }}
          value={filterEnv}
          onChange={(e) => setFilterEnv(e.target.value)}
        >
          <option value="all">全部环境</option>
          <option value="云端">云端</option>
          <option value="边缘">边缘</option>
          <option value="机载">机载</option>
        </select>

        {/* 重置 */}
        <button
          className="btn-secondary flex items-center gap-1.5 text-xs px-3 py-1.5"
          onClick={handleReset}
        >
          <RefreshCw size={12} />
          重置
        </button>
        <button
          className="btn-primary flex items-center gap-1.5 text-xs px-3 py-1.5"
          onClick={openCreate}
        >
          <Plus size={12} />
          新增算法
        </button>

        {/* 结果数 */}
        <div className="ml-auto text-xs" style={{ color: "var(--muted-foreground)", whiteSpace: "nowrap" }}>
          找到{" "}
          <span style={{ color: "var(--foreground)", fontWeight: 600 }}>
            {filtered.length}
          </span>{" "}
          个算法
        </div>
      </div>

      {/* 列表表头 */}
      <div
        className="flex items-center px-4 py-2 text-xs mb-1 rounded-md"
        style={{
          background: "var(--muted)",
          color: "var(--muted-foreground)",
        }}
      >
        <div style={{ width: 40, flexShrink: 0 }} />
        <div style={{ flex: "0 0 180px", marginLeft: 12 }}>算法名称</div>
        <div style={{ flex: "0 0 180px", marginLeft: 16 }}>场景 / 类型</div>
        <div style={{ flex: "0 0 72px", marginLeft: 16 }}>状态</div>
        <div style={{ flex: "0 0 160px", marginLeft: 16 }}>接入来源</div>
        <div style={{ flex: "0 0 80px", marginLeft: 16 }}>已部署</div>
        <div style={{ flex: "0 0 100px", marginLeft: 16 }}>准确率</div>
        <div style={{ marginLeft: "auto", paddingLeft: 16, paddingRight: 4 }}>操作</div>
      </div>

      {/* 算法卡片列表 */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center rounded-lg py-20"
            style={{ border: "1px dashed var(--border)", color: "var(--muted-foreground)" }}
          >
            <Search size={32} style={{ opacity: 0.3 }} />
            <p className="mt-3 text-sm">未找到符合条件的算法，请调整筛选条件</p>
            <button className="btn-secondary mt-3 text-xs" onClick={handleReset}>
              清除筛选
            </button>
          </div>
        ) : (
          filtered.map((algo) => (
            <AlgoCard
              key={algo.id}
              algo={algo}
              onDetail={() => openDetail(algo)}
              onConfig={() => openConfig(algo)}
            />
          ))
        )}
      </div>
      {modalAlgo && (
        <AlgoParamModal
          algo={modalAlgo}
          title={modalTitle}
          onClose={() => setModalAlgo(null)}
          onSave={saveModalAlgo}
        />
      )}
    </div>
  );
}
