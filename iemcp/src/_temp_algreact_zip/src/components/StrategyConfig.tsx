import { useEffect, useState } from "react";
import {
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Plus,
  GripVertical,
  Monitor,
  Smartphone,
  BarChart2,
  Webhook,
  MessageSquare,
  Bell,
  Info,
  Zap,
  ArrowRight,
  Save,
  Send,
  Eye,
  CircleDot,
  LayoutGrid,
  List,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { loadAlgorithms, saveAlgorithms, subscribeAlgorithms, type AlgoRecord } from "./algoStore";
import { ALGO_RESOURCE_OPTIONS } from "./AlgoResourcePool";

// ============================================================
// 通用 Toggle 开关组件
// ============================================================
function Toggle({
  value = false,
  onChange = () => {},
}: {
  value?: boolean;
  onChange?: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className="relative flex-shrink-0 transition-all"
      style={{
        width: 40,
        height: 22,
        borderRadius: 11,
        background: value ? "var(--primary)" : "var(--input)",
        border: `1px solid ${value ? "var(--primary)" : "var(--border)"}`,
        cursor: "pointer",
        outline: "none",
      }}
    >
      <div
        style={{
          width: 16,
          height: 16,
          borderRadius: "50%",
          background: "var(--primary-foreground)",
          position: "absolute",
          top: 2,
          left: value ? 20 : 2,
          transition: "left 0.2s",
          boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
        }}
      />
    </button>
  );
}

// ============================================================
// 数字步进器
// ============================================================
function Stepper({
  value = 0,
  unit = "",
  onChange = () => {},
}: {
  value?: number;
  unit?: string;
  onChange?: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-0">
      <button
        type="button"
        onClick={() => onChange(Math.max(0, value - 1))}
        className="flex items-center justify-center text-sm font-medium transition-all"
        style={{
          width: 32,
          height: 32,
          border: "1px solid var(--border)",
          borderRight: "none",
          borderRadius: "4px 0 0 4px",
          background: "var(--input)",
          color: "var(--foreground)",
          cursor: "pointer",
        }}
      >
        −
      </button>
      <div
        className="flex items-center justify-center text-sm font-medium"
        style={{
          width: 60,
          height: 32,
          border: "1px solid var(--border)",
          background: "var(--input)",
          color: "var(--foreground)",
        }}
      >
        {value}
      </div>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        className="flex items-center justify-center text-sm font-medium transition-all"
        style={{
          width: 32,
          height: 32,
          border: "1px solid var(--border)",
          borderLeft: "none",
          borderRadius: "0 4px 4px 0",
          background: "var(--input)",
          color: "var(--foreground)",
          cursor: "pointer",
        }}
      >
        +
      </button>
      {unit && (
        <span className="ml-2 text-xs" style={{ color: "var(--muted-foreground)" }}>
          {unit}
        </span>
      )}
    </div>
  );
}

// ============================================================
// 滑块行
// ============================================================
function SliderRow({
  label = "",
  required = false,
  value = 0,
  min = 0,
  max = 1,
  step = 0.01,
  hint = "",
  onChange = () => {},
}: {
  label?: string;
  required?: boolean;
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  onChange?: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="py-4" style={{ borderBottom: "1px solid var(--border)" }}>
      <div className="flex items-center gap-4">
        <div className="text-sm flex-shrink-0" style={{ width: 100, color: "var(--foreground)" }}>
          {required && <span style={{ color: "var(--destructive)" }}>* </span>}
          {label}
        </div>
        <div className="flex-1 flex items-center gap-3">
          <div className="flex-1 relative" style={{ height: 4 }}>
            <div
              className="absolute inset-0 rounded-full"
              style={{ background: "var(--input)" }}
            />
            <div
              className="absolute left-0 top-0 bottom-0 rounded-full"
              style={{ width: `${pct}%`, background: "var(--primary)" }}
            />
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={value}
              onChange={(e) => onChange(Number(e.target.value))}
              className="absolute inset-0 w-full opacity-0 cursor-pointer"
              style={{ height: "100%", margin: 0 }}
            />
            <div
              className="absolute"
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: "var(--primary)",
                top: "50%",
                left: `calc(${pct}% - 7px)`,
                transform: "translateY(-50%)",
                boxShadow: "0 0 6px rgba(56,189,248,0.5)",
                pointerEvents: "none",
              }}
            />
          </div>
          <div
            className="text-sm font-medium text-center"
            style={{
              width: 64,
              height: 32,
              border: "1px solid var(--border)",
              borderRadius: 4,
              background: "var(--input)",
              color: "var(--foreground)",
              lineHeight: "30px",
            }}
          >
            {value}
          </div>
        </div>
      </div>
      {hint && (
        <div className="text-xs mt-1.5 ml-[116px]" style={{ color: "var(--muted-foreground)" }}>
          {hint}
        </div>
      )}
    </div>
  );
}

// ============================================================
// 可折叠区块
// ============================================================
function Section({
  icon,
  title = "",
  subtitle = "",
  badge = "",
  completed = false,
  defaultOpen = true,
  children,
}: {
  icon?: React.ReactNode;
  title?: string;
  subtitle?: string;
  badge?: string;
  completed?: boolean;
  defaultOpen?: boolean;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div
      className="rounded-xl mb-4"
      style={{ background: "var(--card)", border: "1px solid var(--border)" }}
    >
      <div
        className="flex items-center gap-3 px-5 py-4 cursor-pointer"
        onClick={() => setOpen(!open)}
        style={{ borderBottom: open ? "1px solid var(--border)" : "none" }}
      >
        {icon && (
          <div
            className="flex items-center justify-center rounded-lg flex-shrink-0"
            style={{
              width: 36,
              height: 36,
              background: "var(--accent)",
            }}
          >
            {icon}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>
              {title}
            </span>
            {badge && (
              <span
                className="text-xs px-2 py-0.5 rounded"
                style={{
                  background: "var(--accent)",
                  color: "var(--primary)",
                  border: "1px solid var(--border)",
                }}
              >
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <div className="text-xs mt-0.5 truncate" style={{ color: "var(--muted-foreground)" }}>
              {subtitle}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {completed && (
            <CheckCircle2 size={16} style={{ color: "var(--success)" }} />
          )}
          {open ? (
            <ChevronUp size={16} style={{ color: "var(--muted-foreground)" }} />
          ) : (
            <ChevronDown size={16} style={{ color: "var(--muted-foreground)" }} />
          )}
        </div>
      </div>
      {open && <div data-px-slot>{children}</div>}
    </div>
  );
}

// ============================================================
// 业务规则引擎节点
// ============================================================
interface RuleNode {
  id: string;
  title: string;
  tag: string;
  tagColor: "green" | "orange" | "blue";
  desc: string;
  status: "active" | "warning" | "disabled";
}

const initRuleNodes: RuleNode[] = [
  {
    id: "n1",
    title: "违停 12 分钟逻辑",
    tag: "时序规则",
    tagColor: "green",
    desc: "检测目标连续停留时间超过设定阈值",
    status: "active",
  },
  {
    id: "n2",
    title: "轨迹追踪",
    tag: "空间规则",
    tagColor: "green",
    desc: "对连续帧进行目标追踪并关联 ID",
    status: "active",
  },
  {
    id: "n3",
    title: "重叠去重过滤",
    tag: "去重规则",
    tagColor: "orange",
    desc: "IoU 超过阈值的重复框去除",
    status: "warning",
  },
];

const tagColorMap: Record<string, { bg: string; text: string; border: string }> = {
  green: {
    bg: "rgba(16,185,129,0.08)",
    text: "var(--success)",
    border: "rgba(16,185,129,0.25)",
  },
  orange: {
    bg: "rgba(245,158,11,0.08)",
    text: "var(--warning)",
    border: "rgba(245,158,11,0.25)",
  },
  blue: {
    bg: "rgba(56,189,248,0.08)",
    text: "var(--primary)",
    border: "rgba(56,189,248,0.25)",
  },
};

const statusDotColor: Record<string, string> = {
  active: "var(--success)",
  warning: "var(--warning)",
  disabled: "var(--muted-foreground)",
};

// ============================================================
// 输出合成模板卡片
// ============================================================
interface CompositeTemplate {
  id: string;
  name: string;
  version: string;
  layout: string[];
}

const compositeTemplates: CompositeTemplate[] = [
  { id: "t1", name: "二合一—松江版", version: "v1.2", layout: ["全景图", "车牌特写"] },
  { id: "t2", name: "三合一—标准版", version: "v2.0", layout: ["全景图", "截面 1", "截面 2"] },
  { id: "t3", name: "单图-简版", version: "v1.0", layout: ["全景图"] },
  {
    id: "t4",
    name: "四合一—高清版",
    version: "v1.5",
    layout: ["全景图", "截面 1", "截面 2", "细节图"],
  },
];

interface FieldItem {
  id: string;
  name: string;
  source: string;
  format: string;
  enabled: boolean;
}

const initFields: FieldItem[] = [
  { id: "f1", name: "违法时间", source: "系统时间", format: "YYYY-MM-DD HH:…", enabled: true },
  { id: "f2", name: "违法地点", source: "设备信息", format: "字符串", enabled: true },
  { id: "f3", name: "违法代码", source: "规则引擎", format: "数字", enabled: true },
  { id: "f4", name: "防伪码", source: "系统生成", format: "Hash 前 5 位", enabled: false },
  { id: "f5", name: "车牌号码", source: "算法识别", format: "标准车牌格式", enabled: true },
  { id: "f6", name: "案件编号", source: "系统生成", format: "SJ+日期+序号", enabled: false },
];

const resolutionOptions = [
  "1920 × 1080 (Full HD)",
  "1280 × 720 (HD)",
  "3840 × 2160 (4K)",
  "1920 × 1080 (4:3)",
];

function buildIconKey(scene: AlgoRecord["scene"]): AlgoRecord["iconKey"] {
  if (scene === "城市综合治理") return "users";
  if (scene === "施工安全监管") return "helmet";
  if (scene === "交通/高速巡查") return "alert";
  return "car";
}

function todayText() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function buildStrategyList(data: AlgoRecord[]) {
  const map = new Map<string, { name: string; algoCount: number; updatedAt: string }>();
  data.forEach((item) => {
    const key = (item.linkedStrategyConfig || "").trim();
    if (!key) return;
    const hit = map.get(key);
    if (!hit) {
      map.set(key, { name: key, algoCount: 1, updatedAt: item.lastUpdated || "-" });
      return;
    }
    hit.algoCount += 1;
    if (item.lastUpdated > hit.updatedAt) hit.updatedAt = item.lastUpdated;
  });
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
}

// ============================================================
// 告警渠道卡片
// ============================================================
interface AlertChannel {
  id: string;
  icon: React.ReactNode;
  name: string;
  desc: string;
  enabled: boolean;
}

// ============================================================
// 主组件
// ============================================================
export default function StrategyConfig() {
  // 表单状态
  const [templateName, setTemplateName] = useState(`松江违停检测模板 v2.1`);
  const [algoPackageId, setAlgoPackageId] = useState(ALGO_RESOURCE_OPTIONS[0]?.id || "");
  const [strategyList, setStrategyList] = useState(() => buildStrategyList(loadAlgorithms()));
  const [strategyView, setStrategyView] = useState<"list" | "card">("card");
  const [createDrawerOpen, setCreateDrawerOpen] = useState(false);

  // 参数配置
  const [confidence, setConfidence] = useState(0.72);
  const [iou, setIou] = useState(0.45);
  const [minArea, setMinArea] = useState(1200);
  const [reviewInterval, setReviewInterval] = useState(12);

  // 功能开关
  const [posCompare, setPosCompare] = useState(true);
  const [nightEnhance, setNightEnhance] = useState(false);
  const [multiFrame, setMultiFrame] = useState(true);
  const [edgeAccel, setEdgeAccel] = useState(false);

  // 规则节点
  const [ruleNodes] = useState<RuleNode[]>(initRuleNodes);

  // 输出合成
  const [selectedTemplate, setSelectedTemplate] = useState(`t1`);
  const [fields, setFields] = useState<FieldItem[]>(initFields);
  const [resolution, setResolution] = useState(resolutionOptions[0]);
  const [watermark, setWatermark] = useState(``);

  // 告警渠道
  const [channels, setChannels] = useState<AlertChannel[]>([
    {
      id: "c1",
      icon: <Monitor size={16} style={{ color: "var(--primary-foreground)" }} />,
      name: "推送电警平台",
      desc: "通过 HTTP API 推送至电子警察执法平台",
      enabled: true,
    },
    {
      id: "c2",
      icon: <Smartphone size={16} style={{ color: "var(--primary-foreground)" }} />,
      name: "APP 实时推送",
      desc: "向巡逻人员手机 APP 发送推送通知",
      enabled: true,
    },
    {
      id: "c3",
      icon: <BarChart2 size={16} style={{ color: "var(--muted-foreground)" }} />,
      name: "指挥大屏告警",
      desc: "在指挥中心大屏发告警高亮与闪烁",
      enabled: false,
    },
    {
      id: "c4",
      icon: <Webhook size={16} style={{ color: "var(--muted-foreground)" }} />,
      name: "Webhook 回调",
      desc: "向自定义 Webhook 地址发送 POST 请求",
      enabled: false,
    },
    {
      id: "c5",
      icon: <MessageSquare size={16} style={{ color: "var(--muted-foreground)" }} />,
      name: "短信通知",
      desc: "向指定手机号发送短信告警",
      enabled: false,
    },
  ]);
  const [pushFreq, setPushFreq] = useState(5);
  const [triggerThreshold, setTriggerThreshold] = useState(3);
  const [alertLevel, setAlertLevel] = useState(`二级（中）`);

  const toggleChannel = (id: string) => {
    setChannels((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              enabled: !c.enabled,
              icon:
                c.id === "c3"
                  ? <BarChart2 size={16} style={{ color: !c.enabled ? "var(--primary-foreground)" : "var(--muted-foreground)" }} />
                  : c.id === "c4"
                  ? <Webhook size={16} style={{ color: !c.enabled ? "var(--primary-foreground)" : "var(--muted-foreground)" }} />
                  : c.id === "c5"
                  ? <MessageSquare size={16} style={{ color: !c.enabled ? "var(--primary-foreground)" : "var(--muted-foreground)" }} />
                  : c.icon,
            }
          : c
      )
    );
  };

  const toggleField = (id: string) => {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, enabled: !f.enabled } : f)));
  };

  const enabledFieldCount = fields.filter((f) => f.enabled).length;
  const selectedTpl = compositeTemplates.find((t) => t.id === selectedTemplate);
  const selectedAlgoPackage = ALGO_RESOURCE_OPTIONS.find((item) => item.id === algoPackageId) || null;

  useEffect(() => subscribeAlgorithms(() => setStrategyList(buildStrategyList(loadAlgorithms()))), []);

  const handleSaveDraft = () => {
    toast.success("草稿已保存");
    console.log("Save draft:", { templateName, algoPackageId, confidence, iou });
  };

  const handlePublish = () => {
    if (!templateName.trim()) {
      toast.error("请填写模板名称");
      return;
    }
    if (!algoPackageId) {
      toast.error("请先选择关联算法包");
      return;
    }
    const allAlgorithms = loadAlgorithms();
    const scene = selectedAlgoPackage?.scene || "交通非现场执法";
    const iconKey = buildIconKey(scene);
    const baseDisplayName = templateName.trim().replace(/\s+/g, " ");
    const existingNames = new Set(allAlgorithms.map((item) => item.displayName));
    let displayName = baseDisplayName;
    let index = 1;
    while (existingNames.has(displayName)) {
      index += 1;
      displayName = `${baseDisplayName}-${index}`;
    }

    const customAlgo: AlgoRecord = {
      id: `alg-strategy-${Date.now()}`,
      name: `strategy_${Date.now()}`,
      displayName,
      version: "v1.0.0",
      status: "running",
      scene,
      type: selectedAlgoPackage?.type || "目标检测",
      confidence: Math.round(confidence * 100),
      iou: Math.round(iou * 100),
      alertCooldown: Math.max(10, reviewInterval * 60),
      alertFrames: Math.max(1, triggerThreshold),
      description: `${displayName}（由算法策略发布，关联算法包：${selectedAlgoPackage?.displayName || "-"}）`,
      iconKey,
      deployEnv: edgeAccel ? ["云端", "边缘"] : ["云端"],
      lastUpdated: todayText(),
      routeReference: `${scene}巡航策略；最小识别面积${minArea}px²；复核间隔${reviewInterval}分钟；推送频率${pushFreq}分钟`,
      llmReviewEnabled: multiFrame,
      linkedStrategyConfig: templateName.trim(),
      sourcePackageIds: selectedAlgoPackage ? [selectedAlgoPackage.id] : [],
    };

    saveAlgorithms([customAlgo, ...allAlgorithms]);
    toast.success(`模板已发布，并生成算法：${displayName}`);
    console.log("Publish template:", {
      templateName,
      algoScene: scene,
      algoPackage: selectedAlgoPackage?.displayName,
      generatedAlgorithm: displayName,
    });
  };

  return (
    <div
      data-cmp="StrategyConfig"
      className="flex flex-col"
      style={{ minHeight: "100%", background: "var(--background)" }}
    >
      {/* 顶部标题栏 */}
      <div
        className="flex items-center justify-between px-8 py-4 flex-shrink-0"
        style={{ borderBottom: "1px solid var(--border)", background: "var(--card)" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center rounded-lg"
            style={{ width: 36, height: 36, background: "var(--accent)" }}
          >
            <SlidersHorizontal size={18} style={{ color: "var(--primary)" }} />
          </div>
          <div>
            <div className="font-semibold text-base" style={{ color: "var(--foreground)" }}>
              算法策略
            </div>
            <div className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
              填写算法基础参数并封装为可复用策略模板，定义规则链、合成输出与告警方式
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="flex items-center gap-1.5 btn-primary text-sm px-4 py-2"
            onClick={() => setCreateDrawerOpen(true)}
          >
            <Plus size={14} />
            新增策略
          </button>
        </div>
      </div>

      {/* 主内容区（可滚动）+ 底部固定栏 留出底部空间 */}
      <div className="flex-1 overflow-y-auto" style={{ paddingBottom: 80 }}>
        <div className="px-8 py-6 max-w-5xl mx-auto">

          {/* ── 策略列表 ── */}
          <div
            className="rounded-xl mb-4 p-6"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div
              className="flex items-center justify-between gap-3 text-sm font-semibold mb-4"
              style={{ color: "var(--foreground)" }}
            >
              <div className="flex items-center gap-3">
                <span style={{ borderLeft: "3px solid var(--primary)", paddingLeft: 10 }}>算法策略</span>
                <span className="text-xs font-normal" style={{ color: "var(--muted-foreground)" }}>
                  当前共 {strategyList.length} 条策略
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="flex items-center rounded-md"
                  style={{ border: "1px solid var(--border)", background: "var(--input)" }}
                >
                  <button
                    type="button"
                    onClick={() => setStrategyView("list")}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs"
                    style={{
                      color: strategyView === "list" ? "var(--primary)" : "var(--muted-foreground)",
                      background: strategyView === "list" ? "var(--accent)" : "transparent",
                    }}
                  >
                    <List size={12} />
                    列表
                  </button>
                  <button
                    type="button"
                    onClick={() => setStrategyView("card")}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs"
                    style={{
                      color: strategyView === "card" ? "var(--primary)" : "var(--muted-foreground)",
                      background: strategyView === "card" ? "var(--accent)" : "transparent",
                    }}
                  >
                    <LayoutGrid size={12} />
                    卡片
                  </button>
                </div>
              </div>
            </div>
            {strategyList.length === 0 ? (
              <div className="text-xs px-3 py-3 rounded" style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}>
                暂无已保存策略，发布后将自动加入策略列表。
              </div>
            ) : (
              <>
                {strategyView === "list" ? (
                  <div className="rounded-lg overflow-hidden" style={{ border: "1px solid var(--border)" }}>
                    <div
                      className="grid text-xs px-3 py-2"
                      style={{
                        gridTemplateColumns: "2fr 1fr 1fr",
                        background: "var(--muted)",
                        color: "var(--muted-foreground)",
                      }}
                    >
                      <span>策略名称</span>
                      <span>关联算法数</span>
                      <span>更新时间</span>
                    </div>
                    {strategyList.map((item) => (
                      <div
                        key={item.name}
                        className="grid text-xs px-3 py-2.5"
                        style={{
                          gridTemplateColumns: "2fr 1fr 1fr",
                          borderTop: "1px solid var(--border)",
                          color: "var(--foreground)",
                        }}
                      >
                        <span>{item.name}</span>
                        <span>{item.algoCount}</span>
                        <span style={{ color: "var(--muted-foreground)" }}>{item.updatedAt}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-3">
                    {strategyList.map((item) => (
                      <div key={item.name} className="rounded px-3 py-2" style={{ border: "1px solid var(--border)", background: "var(--muted)" }}>
                        <div className="text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>{item.name}</div>
                        <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                          关联算法 {item.algoCount} 个 · 更新于 {item.updatedAt}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {!createDrawerOpen && (
            <div
              className="rounded-xl p-6 text-sm"
              style={{ background: "var(--card)", border: "1px solid var(--border)", color: "var(--muted-foreground)" }}
            >
              点击右上角【新增策略】后，将以抽屉方式打开完整策略配置页。
            </div>
          )}
        </div>
      </div>

      {createDrawerOpen && (
        <>
          <div
            className="fixed inset-0 z-[60]"
            style={{ background: "rgba(0, 0, 0, 0.45)" }}
            onClick={() => setCreateDrawerOpen(false)}
          />
          <div
            className="fixed inset-y-0 right-0 z-[70] flex flex-col"
            style={{
              width: "min(1200px, 95vw)",
              background: "var(--background)",
              borderLeft: "1px solid var(--border)",
            }}
          >
            <div
              className="flex items-center justify-between px-6 py-4 flex-shrink-0"
              style={{ borderBottom: "1px solid var(--border)", background: "var(--card)" }}
            >
              <div>
                <div className="font-semibold text-base" style={{ color: "var(--foreground)" }}>
                  新增算法策略
                </div>
                <div className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
                  配置检测参数、规则引擎、输出合成与告警方式
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCreateDrawerOpen(false)}
                className="flex items-center justify-center rounded-md"
                style={{
                  width: 30,
                  height: 30,
                  border: "1px solid var(--border)",
                  color: "var(--muted-foreground)",
                }}
              >
                <X size={14} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto" style={{ paddingBottom: 96 }}>
              <div className="px-8 py-6 max-w-5xl mx-auto">
          {/* ── 新建算法策略 ── */}
          <div
            className="rounded-xl mb-4 p-6"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div
              className="flex items-center gap-2 text-sm font-semibold mb-4"
              style={{ color: "var(--foreground)", borderLeft: "3px solid var(--primary)", paddingLeft: 10 }}
            >
              新建算法策略
            </div>
            <div className="flex items-start gap-6">
              <div className="flex-1">
                <div className="text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                  <span style={{ color: "var(--destructive)" }}>* </span>模板名称
                </div>
                <input
                  className="input-tech w-full"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="请输入模板名称"
                />
              </div>
              <div className="flex-1">
                <div className="text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                  <span style={{ color: "var(--destructive)" }}>* </span>关联算法包
                </div>
                <select
                  className="input-tech w-full"
                  value={algoPackageId}
                  onChange={(e) => setAlgoPackageId(e.target.value)}
                >
                  {ALGO_RESOURCE_OPTIONS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.displayName}（{item.version}）— {item.type}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {/* 版本/场景 信息 */}
            <div
              className="flex items-center gap-2 mt-3 px-3 py-2 rounded text-xs"
              style={{
                background: "var(--accent)",
                border: "1px solid var(--border)",
                color: "var(--muted-foreground)",
              }}
            >
              <Clock size={12} style={{ color: "var(--primary)" }} />
              <span style={{ color: "var(--primary)" }}>版本: {selectedAlgoPackage?.version || "-"}</span>
              <span>·</span>
              <span>算法包场景: {selectedAlgoPackage?.scene || "-"}</span>
            </div>
          </div>

          {/* ── 参数配置区 ── */}
          <Section
            icon={<SlidersHorizontal size={16} style={{ color: "var(--primary)" }} />}
            title="参数配置区"
            badge="动态生成"
            subtitle={`已根据算法包 ${selectedAlgoPackage?.displayName || "-"} 自动生成配置项，修改将影响所有关联任务`}
            completed={true}
            defaultOpen={true}
          >
            <div className="px-5 pb-2">
              {/* 警告提示 */}
              <div
                className="flex items-center gap-2 px-4 py-2.5 rounded-lg my-4 text-xs"
                style={{
                  background: "rgba(245,158,11,0.06)",
                  border: "1px solid rgba(245,158,11,0.2)",
                  color: "var(--warning)",
                }}
              >
                <AlertTriangle size={13} />
                参数来自“算力接入-算法包”中的算法包，修改后将影响该模板下所有关联的执行任务
              </div>

              {/* ---- 检测阈值参数 ---- */}
              <div className="mt-2 mb-4">
                <div
                  className="flex items-center justify-between py-3 cursor-pointer"
                  style={{ borderBottom: "1px solid var(--border)" }}
                >
                  <span className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
                    检测阈值参数
                  </span>
                  <ChevronUp size={14} style={{ color: "var(--muted-foreground)" }} />
                </div>
                <SliderRow
                  label="置信度阈值"
                  required={true}
                  value={confidence}
                  min={0}
                  max={1}
                  step={0.01}
                  hint={`建议范围 0.65 ～ 0.85，当前: ${confidence}`}
                  onChange={setConfidence}
                />
                <SliderRow
                  label="IoU 阈值"
                  value={iou}
                  min={0}
                  max={1}
                  step={0.01}
                  hint={`NMS 去重时使用的 IoU 阈值，当前: ${iou}`}
                  onChange={setIou}
                />
                {/* 最小识别面积 */}
                <div className="py-4" style={{ borderBottom: "1px solid var(--border)" }}>
                  <div className="flex items-center gap-4">
                    <div className="text-sm" style={{ width: 100, flexShrink: 0, color: "var(--foreground)" }}>
                      最小识别面积
                    </div>
                    <div className="flex items-center gap-2">
                      <Stepper value={minArea} unit="px²" onChange={setMinArea} />
                    </div>
                  </div>
                  <div className="text-xs mt-1.5 ml-[116px]" style={{ color: "var(--muted-foreground)" }}>
                    小于此面积的检测框将被忽略
                  </div>
                </div>
              </div>

              {/* ---- 时间与触发参数 ---- */}
              <div className="mb-4">
                <div
                  className="flex items-center justify-between py-3 cursor-pointer"
                  style={{ borderBottom: "1px solid var(--border)" }}
                >
                  <span className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
                    时间与触发参数
                  </span>
                  <ChevronUp size={14} style={{ color: "var(--muted-foreground)" }} />
                </div>
                <div className="py-4" style={{ borderBottom: "1px solid var(--border)" }}>
                  <div className="flex items-center gap-4">
                    <div className="text-sm" style={{ width: 100, flexShrink: 0, color: "var(--foreground)" }}>
                      <span style={{ color: "var(--destructive)" }}>* </span>复核间隔
                    </div>
                    <Stepper value={reviewInterval} unit="分钟" onChange={setReviewInterval} />
                  </div>
                  <div className="text-xs mt-1.5 ml-[116px]" style={{ color: "var(--muted-foreground)" }}>
                    同一目标触发告警后，下次复核的最小间隔
                  </div>
                </div>
              </div>

              {/* ---- 功能开关 ---- */}
              <div className="mb-2">
                <div
                  className="flex items-center justify-between py-3 cursor-pointer"
                  style={{ borderBottom: "1px solid var(--border)" }}
                >
                  <span className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
                    功能开关
                  </span>
                  <ChevronUp size={14} style={{ color: "var(--muted-foreground)" }} />
                </div>

                {/* 开启位置比对 */}
                <div className="py-4" style={{ borderBottom: "1px solid var(--border)" }}>
                  <div className="flex items-start gap-4">
                    <div className="text-sm flex-shrink-0" style={{ width: 100, color: "var(--foreground)", paddingTop: 2 }}>
                      开启位置比对
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <Toggle value={posCompare} onChange={setPosCompare} />
                        <span
                          className="text-xs font-medium"
                          style={{ color: posCompare ? "var(--primary)" : "var(--muted-foreground)" }}
                        >
                          {posCompare ? "已开启" : "已关闭"}
                        </span>
                        {posCompare && (
                          <div
                            className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded text-xs"
                            style={{
                              background: "var(--accent)",
                              border: "1px solid var(--border)",
                              color: "var(--muted-foreground)",
                            }}
                          >
                            <CheckCircle2 size={12} style={{ color: "var(--success)" }} />
                            连续帧目标 IoU &gt; 0.3 → 确认为同一目标
                          </div>
                        )}
                      </div>
                      <div className="text-xs mt-1.5" style={{ color: "var(--muted-foreground)" }}>
                        对连续帧检测目标进行位置校验，减少误报
                      </div>
                    </div>
                  </div>
                </div>

                {/* 夜间增强模式 */}
                <div className="py-4" style={{ borderBottom: "1px solid var(--border)" }}>
                  <div className="flex items-start gap-4">
                    <div className="text-sm flex-shrink-0" style={{ width: 100, color: "var(--foreground)", paddingTop: 2 }}>
                      夜间增强模式
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <Toggle value={nightEnhance} onChange={setNightEnhance} />
                        <span
                          className="text-xs font-medium"
                          style={{ color: nightEnhance ? "var(--primary)" : "var(--muted-foreground)" }}
                        >
                          {nightEnhance ? "已开启" : "已关闭"}
                        </span>
                        {!nightEnhance && (
                          <div
                            className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded text-xs"
                            style={{
                              background: "var(--accent)",
                              border: "1px solid var(--border)",
                              color: "var(--muted-foreground)",
                            }}
                          >
                            × 未启用，使用原始帧
                          </div>
                        )}
                      </div>
                      <div className="text-xs mt-1.5" style={{ color: "var(--muted-foreground)" }}>
                        低光照环境提高识别灵敏度（可能增加误报率）
                      </div>
                    </div>
                  </div>
                </div>

                {/* 多帧融合 */}
                <div className="py-4" style={{ borderBottom: "1px solid var(--border)" }}>
                  <div className="flex items-start gap-4">
                    <div className="text-sm flex-shrink-0" style={{ width: 100, color: "var(--foreground)", paddingTop: 2 }}>
                      多帧融合
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <Toggle value={multiFrame} onChange={setMultiFrame} />
                        <span
                          className="text-xs font-medium"
                          style={{ color: multiFrame ? "var(--primary)" : "var(--muted-foreground)" }}
                        >
                          {multiFrame ? "已开启" : "已关闭"}
                        </span>
                        {multiFrame && (
                          <div
                            className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded text-xs"
                            style={{
                              background: "var(--accent)",
                              border: "1px solid var(--border)",
                              color: "var(--muted-foreground)",
                            }}
                          >
                            <CheckCircle2 size={12} style={{ color: "var(--success)" }} />
                            连续 5 帧投票累融合，少数服从多数
                          </div>
                        )}
                      </div>
                      <div className="text-xs mt-1.5" style={{ color: "var(--muted-foreground)" }}>
                        对多帧检测结果进行融合以提高准确率
                      </div>
                    </div>
                  </div>
                </div>

                {/* 边缘端加速 */}
                <div className="py-4">
                  <div className="flex items-start gap-4">
                    <div className="text-sm flex-shrink-0" style={{ width: 100, color: "var(--foreground)", paddingTop: 2 }}>
                      边缘端加速
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <Toggle value={edgeAccel} onChange={setEdgeAccel} />
                        <span
                          className="text-xs font-medium"
                          style={{ color: edgeAccel ? "var(--primary)" : "var(--muted-foreground)" }}
                        >
                          {edgeAccel ? "已开启" : "已关闭"}
                        </span>
                        {!edgeAccel && (
                          <div
                            className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded text-xs"
                            style={{
                              background: "var(--accent)",
                              border: "1px solid var(--border)",
                              color: "var(--muted-foreground)",
                            }}
                          >
                            × 未启用，使用 CPU 推理
                          </div>
                        )}
                      </div>
                      <div className="text-xs mt-1.5" style={{ color: "var(--muted-foreground)" }}>
                        在 GPU / NPU 硬件上启用推理加速
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Section>

          {/* ── 业务规则引擎 ── */}
          <Section
            icon={<Zap size={16} style={{ color: "var(--primary)" }} />}
            title="业务规则引擎"
            subtitle="规则节点横向排列，按序执行，拖拽调整顺序，右键弹出操作菜单"
            completed={true}
            defaultOpen={true}
          >
            <div className="px-5 pb-5">
              {/* 已挂载信息 + 添加规则 */}
              <div className="flex items-center justify-between py-3">
                <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                  已挂载{" "}
                  <span style={{ color: "var(--primary)" }}>{ruleNodes.length} 条规则</span>
                  {" "}· 执行流：
                  <span style={{ color: "var(--foreground)" }}>
                    {" "}算法检测 → 规则链 → 合成输出 → 告警推送
                  </span>
                </div>
                <button
                  type="button"
                  className="flex items-center gap-1.5 btn-primary text-xs px-3 py-1.5"
                  onClick={() => toast.info("添加新规则节点")}
                >
                  <Plus size={13} />
                  + 添加规则
                </button>
              </div>

              {/* 规则链横向流程 */}
              <div className="flex items-stretch gap-0 overflow-x-auto py-2">
                {/* 起始节点 */}
                <div className="flex-shrink-0 flex flex-col items-center justify-center">
                  <div
                    className="flex flex-col items-center justify-center rounded-lg text-xs text-center px-3 py-4"
                    style={{
                      width: 88,
                      minHeight: 100,
                      background: "var(--input)",
                      border: "1px dashed var(--border)",
                      color: "var(--muted-foreground)",
                    }}
                  >
                    <Zap size={14} style={{ color: "var(--muted-foreground)", marginBottom: 6 }} />
                    算法检测结果
                    <br />输入
                  </div>
                </div>

                {ruleNodes.map((node, idx) => {
                  const colors = tagColorMap[node.tagColor];
                  return (
                    <div key={node.id} className="flex items-center flex-shrink-0">
                      {/* 箭头 */}
                      <div className="flex items-center justify-center" style={{ width: 28 }}>
                        <ArrowRight size={14} style={{ color: "var(--muted-foreground)" }} />
                      </div>
                      {/* 节点卡片 */}
                      <div
                        className="rounded-lg p-3 cursor-pointer transition-all"
                        style={{
                          width: 170,
                          minHeight: 100,
                          border: `1px solid ${colors.border}`,
                          background: colors.bg,
                          position: "relative",
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          toast.info(`右键菜单：${node.title}`);
                        }}
                      >
                        {/* 拖拽手柄 */}
                        <div className="absolute top-2 right-2 opacity-40">
                          <GripVertical size={12} style={{ color: "var(--muted-foreground)" }} />
                        </div>
                        {/* 状态点 */}
                        <div
                          className="rounded-full flex-shrink-0 mb-2"
                          style={{
                            width: 8,
                            height: 8,
                            background: statusDotColor[node.status],
                            boxShadow: `0 0 4px ${statusDotColor[node.status]}`,
                          }}
                        />
                        <div
                          className="text-xs font-semibold mb-1"
                          style={{ color: colors.text }}
                        >
                          {node.title}
                        </div>
                        <div
                          className="inline-block text-xs px-1.5 py-0.5 rounded mb-2"
                          style={{
                            background: colors.border,
                            color: colors.text,
                            border: `1px solid ${colors.border}`,
                          }}
                        >
                          {node.tag}
                        </div>
                        <div className="text-xs leading-relaxed" style={{ color: "var(--muted-foreground)" }}>
                          {node.desc}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* 箭头 + 尾节点 */}
                <div className="flex items-center flex-shrink-0">
                  <div className="flex items-center justify-center" style={{ width: 28 }}>
                    <ArrowRight size={14} style={{ color: "var(--muted-foreground)" }} />
                  </div>
                  <div className="flex items-center justify-center" style={{ width: 28 }}>
                    <ArrowRight size={14} style={{ color: "var(--muted-foreground)" }} />
                  </div>
                </div>
                <div className="flex-shrink-0 flex items-center justify-center">
                  <div
                    className="flex flex-col items-center justify-center rounded-lg text-xs text-center px-3 py-4"
                    style={{
                      width: 80,
                      minHeight: 100,
                      background: "rgba(16,185,129,0.05)",
                      border: "1px dashed rgba(16,185,129,0.4)",
                      color: "var(--success)",
                    }}
                  >
                    <CheckCircle2 size={14} style={{ color: "var(--success)", marginBottom: 6 }} />
                    合成输出
                  </div>
                </div>
              </div>

              {/* 图例 */}
              <div
                className="flex items-center gap-4 pt-3 text-xs"
                style={{ borderTop: "1px solid var(--border)", color: "var(--muted-foreground)" }}
              >
                <div className="flex items-center gap-1.5">
                  <div className="rounded-full" style={{ width: 7, height: 7, background: "var(--success)" }} />
                  已启用
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="rounded-full" style={{ width: 7, height: 7, background: "var(--warning)" }} />
                  警告
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="rounded-full" style={{ width: 7, height: 7, background: "var(--muted-foreground)" }} />
                  已禁用
                </div>
                <span style={{ color: "var(--primary)" }}>右键节点可添加 / 删除 / 复制</span>
              </div>
            </div>
          </Section>

          {/* ── 输出与合成配置 ── */}
          <Section
            icon={<Eye size={16} style={{ color: "var(--primary)" }} />}
            title="输出与合成配置"
            subtitle="选择图片合成模板，配置叠加字段信息，右侧实时预览效果"
            completed={true}
            defaultOpen={true}
          >
            <div className="px-5 pb-5">
              <div className="flex gap-6 mt-4">
                {/* 左侧：模板 + 字段 */}
                <div className="flex-1 min-w-0">
                  <div className="text-xs mb-3" style={{ color: "var(--muted-foreground)" }}>
                    <span style={{ color: "var(--destructive)" }}>* </span>合成模板选择
                  </div>
                  {/* 模板卡片网格 */}
                  <div className="flex flex-wrap gap-3 mb-5">
                    {compositeTemplates.map((tpl) => (
                      <div
                        key={tpl.id}
                        className="cursor-pointer rounded-lg transition-all"
                        style={{
                          width: 130,
                          border:
                            selectedTemplate === tpl.id
                              ? "2px solid var(--primary)"
                              : "1px solid var(--border)",
                          background:
                            selectedTemplate === tpl.id ? "var(--accent)" : "var(--input)",
                          padding: 8,
                          position: "relative",
                        }}
                        onClick={() => setSelectedTemplate(tpl.id)}
                      >
                        {selectedTemplate === tpl.id && (
                          <div
                            className="absolute top-2 right-2 rounded-full flex items-center justify-center"
                            style={{
                              width: 16,
                              height: 16,
                              background: "var(--primary)",
                            }}
                          >
                            <CheckCircle2 size={11} style={{ color: "var(--primary-foreground)" }} />
                          </div>
                        )}
                        {/* 缩略图占位 */}
                        <div
                          className="rounded mb-2 flex items-end gap-0.5"
                          style={{
                            height: 56,
                            background: "var(--muted)",
                            padding: "0 4px 4px",
                            overflow: "hidden",
                          }}
                        >
                          {tpl.layout.map((l, i) => (
                            <div
                              key={i}
                              className="flex-1 flex items-center justify-center rounded-sm text-[9px]"
                              style={{
                                background: "var(--secondary)",
                                height: i === 0 ? "100%" : "60%",
                                color: "var(--muted-foreground)",
                              }}
                            >
                              {l.length > 3 ? l.slice(0, 3) : l}
                            </div>
                          ))}
                        </div>
                        <div className="text-xs font-medium" style={{ color: "var(--foreground)" }}>
                          {tpl.name}
                        </div>
                        <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                          {tpl.version}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* 字段叠加配置表格 */}
                  <div className="text-xs mb-2" style={{ color: "var(--muted-foreground)" }}>
                    字段叠加配置
                  </div>
                  <div
                    className="rounded-lg overflow-hidden"
                    style={{ border: "1px solid var(--border)" }}
                  >
                    {/* 表头 */}
                    <div
                      className="flex items-center text-xs px-3 py-2"
                      style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
                    >
                      <div style={{ width: 24 }} />
                      <div className="flex-1">字段名</div>
                      <div style={{ width: 90 }}>数据来源</div>
                      <div style={{ width: 110 }}>格式</div>
                    </div>
                    {fields.map((f) => (
                      <div
                        key={f.id}
                        className="flex items-center text-xs px-3 py-2.5"
                        style={{ borderTop: "1px solid var(--border)", color: "var(--foreground)" }}
                      >
                        <div style={{ width: 24 }}>
                          <input
                            type="checkbox"
                            checked={f.enabled}
                            onChange={() => toggleField(f.id)}
                            className="cursor-pointer"
                            style={{ accentColor: "var(--primary)" }}
                          />
                        </div>
                        <div className="flex-1" style={{ color: f.enabled ? "var(--primary)" : "var(--foreground)" }}>
                          {f.name}
                        </div>
                        <div style={{ width: 90, color: "var(--muted-foreground)" }}>{f.source}</div>
                        <div style={{ width: 110, color: "var(--muted-foreground)" }}>{f.format}</div>
                      </div>
                    ))}
                  </div>

                  {/* 输出分辨率 + 水印 */}
                  <div className="flex items-center gap-4 mt-4">
                    <div className="text-sm" style={{ width: 80, flexShrink: 0, color: "var(--foreground)" }}>
                      输出分辨率
                    </div>
                    <div
                      className="flex-1 flex items-center justify-between px-3 rounded cursor-pointer"
                      style={{
                        height: 34,
                        background: "var(--input)",
                        border: "1px solid var(--border)",
                      }}
                      onClick={() => {
                        const idx = resolutionOptions.indexOf(resolution);
                        setResolution(resolutionOptions[(idx + 1) % resolutionOptions.length]);
                      }}
                    >
                      <span className="text-sm" style={{ color: "var(--foreground)" }}>
                        {resolution}
                      </span>
                      <ChevronDown size={13} style={{ color: "var(--muted-foreground)" }} />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mt-3">
                    <div className="text-sm" style={{ width: 80, flexShrink: 0, color: "var(--foreground)" }}>
                      水印文字
                    </div>
                    <input
                      className="input-tech flex-1"
                      placeholder="如：松江交警"
                      value={watermark}
                      onChange={(e) => setWatermark(e.target.value)}
                      style={{ height: 34, fontSize: 13 }}
                    />
                    <div
                      className="flex items-center gap-1 px-2 rounded cursor-pointer text-xs"
                      style={{
                        height: 34,
                        background: "var(--input)",
                        border: "1px solid var(--border)",
                        color: "var(--foreground)",
                      }}
                    >
                      右 <ChevronDown size={12} style={{ color: "var(--muted-foreground)" }} />
                    </div>
                  </div>
                </div>

                {/* 右侧：实时预览 */}
                <div className="flex-shrink-0" style={{ width: 320 }}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium" style={{ color: "var(--foreground)" }}>
                      实时预览画布
                    </span>
                    <div className="flex items-center gap-1 text-xs" style={{ color: "var(--primary)" }}>
                      <Eye size={11} />
                      实时渲染
                    </div>
                  </div>
                  <div
                    className="rounded-lg overflow-hidden"
                    style={{
                      border: "1px solid var(--border)",
                      background: "var(--muted)",
                      minHeight: 260,
                    }}
                  >
                    {/* 预览标题 */}
                    <div
                      className="text-xs px-3 py-1.5"
                      style={{ background: "var(--input)", color: "var(--muted-foreground)", borderBottom: "1px solid var(--border)" }}
                    >
                      {selectedTpl?.name} · 实时预览
                    </div>
                    {/* 画布区域 */}
                    <div className="p-3 flex gap-2" style={{ minHeight: 200 }}>
                      {/* 全景图 */}
                      <div
                        className="flex-1 rounded flex flex-col items-center justify-center relative"
                        style={{ background: "var(--input)", minHeight: 180 }}
                      >
                        {/* 检测框 */}
                        <div
                          style={{
                            position: "absolute",
                            top: "20%",
                            left: "25%",
                            width: "45%",
                            height: "55%",
                            border: "2px solid var(--success)",
                          }}
                        >
                          <div
                            className="absolute px-1.5 py-0.5 text-[9px] font-bold"
                            style={{
                              top: -16,
                              left: -1,
                              background: "var(--success)",
                              color: "var(--primary-foreground)",
                              borderRadius: "3px 3px 0 0",
                            }}
                          >
                            沪A-12345 0.87
                          </div>
                        </div>
                        <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                          全景图
                        </span>
                      </div>
                      {/* 车牌特写 */}
                      {selectedTpl && selectedTpl.layout.length > 1 && (
                        <div
                          className="rounded flex items-center justify-center"
                          style={{
                            width: 70,
                            background: "var(--input)",
                            color: "var(--muted-foreground)",
                            fontSize: 10,
                            minHeight: 180,
                          }}
                        >
                          {selectedTpl.layout[1]}
                        </div>
                      )}
                    </div>
                    {/* 字段标签 */}
                    <div className="px-3 pb-3 flex flex-wrap gap-1.5">
                      {fields
                        .filter((f) => f.enabled)
                        .slice(0, 4)
                        .map((f) => (
                          <span
                            key={f.id}
                            className="text-[10px] px-2 py-1 rounded"
                            style={{
                              background: "var(--secondary)",
                              color: "var(--foreground)",
                              border: "1px solid var(--border)",
                            }}
                          >
                            {f.name}：示例值
                          </span>
                        ))}
                    </div>
                  </div>
                  {/* 选中信息 */}
                  <div className="text-xs mt-2" style={{ color: "var(--muted-foreground)" }}>
                    已选：
                    <span style={{ color: "var(--primary)" }}>{selectedTpl?.name}</span>
                    {" · "}违停取证 · 已启用 {enabledFieldCount} 个叠加字段
                  </div>
                </div>
              </div>
            </div>
          </Section>

          {/* ── 告警方式配置 ── */}
          <Section
            icon={<Bell size={16} style={{ color: "var(--primary)" }} />}
            title="告警方式配置"
            subtitle="选择并配置告警推送渠道，点击卡片展开详细配置项"
            completed={true}
            defaultOpen={true}
          >
            <div className="px-5 pb-5">
              <div className="mt-3 flex flex-col gap-2">
                {channels.map((ch) => (
                  <div
                    key={ch.id}
                    className="flex items-center gap-4 px-4 py-3 rounded-lg cursor-pointer transition-all"
                    style={{
                      border: ch.enabled ? "1px solid var(--primary)" : "1px solid var(--border)",
                      background: ch.enabled ? "var(--accent)" : "var(--input)",
                    }}
                    onClick={() => toggleChannel(ch.id)}
                  >
                    <div
                      className="flex items-center justify-center rounded-lg flex-shrink-0"
                      style={{
                        width: 36,
                        height: 36,
                        background: ch.enabled ? "var(--primary)" : "var(--muted)",
                      }}
                    >
                      {ch.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
                        {ch.name}
                      </div>
                      <div className="text-xs truncate" style={{ color: "var(--muted-foreground)" }}>
                        {ch.desc}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Toggle
                        value={ch.enabled}
                        onChange={() => toggleChannel(ch.id)}
                      />
                      <span
                        className="text-xs"
                        style={{ color: ch.enabled ? "var(--primary)" : "var(--muted-foreground)", minWidth: 36 }}
                      >
                        {ch.enabled ? "已开启" : "已关闭"}
                      </span>
                      <ChevronDown size={14} style={{ color: "var(--muted-foreground)" }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* 推送策略 */}
              <div className="mt-5">
                <div
                  className="flex items-center gap-1.5 text-sm font-medium mb-4"
                  style={{ color: "var(--foreground)" }}
                >
                  <Info size={14} style={{ color: "var(--primary)" }} />
                  推送策略
                </div>
                <div className="flex items-center gap-8 flex-wrap">
                  <div className="flex items-center gap-3">
                    <span className="text-sm" style={{ color: "var(--muted-foreground)" }}>
                      推送频率
                    </span>
                    <Stepper value={pushFreq} unit="分钟/次" onChange={setPushFreq} />
                    <div className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
                      同一目标最小推送间隔
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm" style={{ color: "var(--muted-foreground)" }}>
                      触发阈值
                    </span>
                    <Stepper value={triggerThreshold} unit="次" onChange={setTriggerThreshold} />
                    <div className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
                      连续检测 N 次后才触发告警
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm" style={{ color: "var(--muted-foreground)" }}>
                      告警等级
                    </span>
                    <div
                      className="flex items-center gap-1 px-3 rounded cursor-pointer"
                      style={{
                        height: 32,
                        background: "var(--input)",
                        border: "1px solid var(--border)",
                        color: "var(--foreground)",
                        fontSize: 13,
                      }}
                      onClick={() => {
                        const levels = ["一级（高）", "二级（中）", "三级（低）"];
                        const idx = levels.indexOf(alertLevel);
                        setAlertLevel(levels[(idx + 1) % levels.length]);
                      }}
                    >
                      {alertLevel}
                      <ChevronDown size={12} style={{ color: "var(--muted-foreground)" }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Section>

              </div>
            </div>

      {/* ── 底部固定操作栏 ── */}
      <div
        className="fixed bottom-0 flex items-center justify-between px-8 py-4"
        style={{
          left: "auto",
          right: 0,
          width: "min(1200px, 95vw)",
          background: "var(--card)",
          borderTop: "1px solid var(--border)",
          zIndex: 80,
        }}
      >
        <div className="flex items-center gap-4 text-xs" style={{ color: "var(--muted-foreground)" }}>
          <div className="flex items-center gap-1.5">
            <CircleDot size={10} style={{ color: "var(--warning)" }} />
            最后保存：未保存
          </div>
          <span>·</span>
          <span>
            配置进度{" "}
            <span style={{ color: "var(--primary)" }}>76%</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="text-sm px-4 py-2 rounded cursor-pointer transition-all"
            style={{
              background: "transparent",
              border: "1px solid var(--border)",
              color: "var(--muted-foreground)",
            }}
            onClick={() => setCreateDrawerOpen(false)}
          >
            取消
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 text-sm px-4 py-2 rounded cursor-pointer transition-all btn-secondary"
            onClick={handleSaveDraft}
          >
            <Save size={13} />
            保存草稿
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 btn-primary text-sm px-5 py-2"
            onClick={() => {
              handlePublish();
              setCreateDrawerOpen(false);
            }}
          >
            <Send size={13} />
            发布模板
          </button>
        </div>
      </div>
          </div>
        </>
      )}
    </div>
  );
}
