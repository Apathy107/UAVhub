import { useState } from "react";
import {
  Sliders,
  AlertOctagon,
  CheckCircle,
  Save,
  RefreshCw,
  ArrowRight,
  Zap,
  Target,
  DollarSign,
  ShieldAlert,
  RotateCcw,
  Clock,
} from "lucide-react";
import { toast } from "sonner";

type PriorityMode = "low-latency" | "high-accuracy" | "cost-first";

interface FailoverRule {
  id: string;
  name: string;
  triggerCondition: string;
  targetTier: string;
  delay: number;
  enabled: boolean;
}

interface ScheduleConfig {
  priorityMode: PriorityMode;
  onboardWeight: number;
  edgeWeight: number;
  cloudWeight: number;
  maxQueueTime: number;
  retryCount: number;
  healthCheckInterval: number;
  failoverRules: FailoverRule[];
}

const DEFAULT_CONFIG: ScheduleConfig = {
  priorityMode: "low-latency",
  onboardWeight: 50,
  edgeWeight: 35,
  cloudWeight: 15,
  maxQueueTime: 5,
  retryCount: 3,
  healthCheckInterval: 30,
  failoverRules: [
    {
      id: "f1",
      name: "机载 → 边缘故障转移",
      triggerCondition: "机载模块离线 / CPU温度 ≥ 过热阈值",
      targetTier: "边缘算力",
      delay: 0,
      enabled: true,
    },
    {
      id: "f2",
      name: "边缘 → 云端故障转移",
      triggerCondition: "边缘设备离线 / 负载 ≥ 90%",
      targetTier: "云端算力",
      delay: 3,
      enabled: true,
    },
    {
      id: "f3",
      name: "边缘横向扩容",
      triggerCondition: "单节点负载 ≥ 80% 且持续 60s",
      targetTier: "同层其他边缘节点",
      delay: 5,
      enabled: false,
    },
    {
      id: "f4",
      name: "全链路降级",
      triggerCondition: "所有在线节点异常",
      targetTier: "仅存储录像，暂停推理",
      delay: 0,
      enabled: true,
    },
  ],
};

const PRIORITY_OPTIONS: { value: PriorityMode; label: string; desc: string; Icon: React.FC<{ size?: number }> }[] = [
  {
    value: "low-latency",
    label: "低延迟优先",
    desc: "任务按就近原则分配：机载 → 边缘 → 云端，确保实时响应 ≤ 200ms",
    Icon: Zap,
  },
  {
    value: "high-accuracy",
    label: "高精度优先",
    desc: "优先使用大模型云端推理，边缘/机载仅处理低分辨率帧",
    Icon: Target,
  },
  {
    value: "cost-first",
    label: "成本优先",
    desc: "优先消耗机载/边缘免费算力，云端作为弹性补充，按量计费最小化",
    Icon: DollarSign,
  },
];

function WeightBar({ label, color, value, onChange }: { label: string; color: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>{label}</span>
        <span className="text-xs font-bold font-mono" style={{ color }}>{value}%</span>
      </div>
      <div className="relative" style={{ height: 24 }}>
        <div className="absolute inset-0 rounded-full overflow-hidden" style={{ height: 6, top: 9, background: "var(--muted)" }}>
          <div style={{ width: `${value}%`, height: "100%", background: color, borderRadius: 4, transition: "width 0.15s" }} />
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="slider-track absolute inset-0 w-full"
          style={{ opacity: 0, cursor: "pointer" }}
        />
      </div>
    </div>
  );
}

function FailoverCard({ rule, onToggle }: { rule: FailoverRule; onToggle: (id: string) => void }) {
  const tierColor: Record<string, string> = {
    "边缘算力": "var(--warning)",
    "云端算力": "var(--primary)",
    "同层其他边缘节点": "var(--info)",
    "仅存储录像，暂停推理": "var(--destructive)",
  };
  const color = tierColor[rule.targetTier] ?? "var(--muted-foreground)";

  return (
    <div
      className="flex items-start gap-3 p-3 rounded-lg mb-2"
      style={{ background: "var(--muted)", border: `1px solid ${rule.enabled ? "var(--border)" : "transparent"}`, opacity: rule.enabled ? 1 : 0.5 }}
    >
      {/* 状态指示 */}
      <div className="flex-shrink-0 mt-0.5">
        {rule.enabled
          ? <CheckCircle size={15} style={{ color: "var(--success)" }} />
          : <ShieldAlert size={15} style={{ color: "var(--muted-foreground)" }} />
        }
      </div>

      {/* 内容 */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-semibold" style={{ color: "var(--foreground)" }}>{rule.name}</span>
          {rule.delay > 0 && (
            <span className="text-xs px-1.5 py-0 rounded" style={{ background: "var(--card)", color: "var(--muted-foreground)", border: "1px solid var(--border)" }}>
              延迟 {rule.delay}s
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>{rule.triggerCondition}</span>
          <ArrowRight size={10} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
          <span className="text-xs font-medium" style={{ color }}>
            转移至 {rule.targetTier}
          </span>
        </div>
      </div>

      {/* 开关 */}
      <button
        type="button"
        onClick={() => onToggle(rule.id)}
        className="flex-shrink-0"
        style={{ cursor: "pointer", background: "none", border: "none", padding: 0 }}
      >
        <div
          className="rounded-full transition-all"
          style={{ width: 36, height: 20, background: rule.enabled ? "var(--success)" : "var(--muted)", position: "relative" }}
        >
          <div
            className="rounded-full absolute"
            style={{
              width: 16,
              height: 16,
              background: "var(--foreground)",
              top: 2,
              left: rule.enabled ? 18 : 2,
              transition: "left 0.2s",
            }}
          />
        </div>
      </button>
    </div>
  );
}

export default function ComputeSchedule() {
  const [config, setConfig] = useState<ScheduleConfig>(DEFAULT_CONFIG);
  const [dirty, setDirty] = useState(false);

  const update = <K extends keyof ScheduleConfig>(key: K, value: ScheduleConfig[K]) => {
    setConfig((p) => ({ ...p, [key]: value }));
    setDirty(true);
  };

  const setWeight = (tier: "onboard" | "edge" | "cloud", v: number) => {
    const total = 100;
    const others = (["onboard", "edge", "cloud"] as const).filter((t) => t !== tier);
    const remaining = total - v;
    const sum = config[`${others[0]}Weight`] + config[`${others[1]}Weight`];
    if (sum === 0) {
      setConfig((p) => ({
        ...p,
        [`${tier}Weight`]: v,
        [`${others[0]}Weight`]: Math.round(remaining / 2),
        [`${others[1]}Weight`]: remaining - Math.round(remaining / 2),
      }));
    } else {
      const r0 = Math.round((config[`${others[0]}Weight`] / sum) * remaining);
      const r1 = remaining - r0;
      setConfig((p) => ({
        ...p,
        [`${tier}Weight`]: v,
        [`${others[0]}Weight`]: r0,
        [`${others[1]}Weight`]: r1,
      }));
    }
    setDirty(true);
  };

  const toggleFailover = (id: string) => {
    setConfig((p) => ({
      ...p,
      failoverRules: p.failoverRules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
    }));
    setDirty(true);
  };

  const handleSave = () => {
    toast.success("调度策略配置已保存并下发生效");
    setDirty(false);
  };

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
    setDirty(false);
    toast.info("已恢复默认调度策略配置");
  };

  return (
    <div data-cmp="ComputeSchedule">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center rounded-lg" style={{ width: 36, height: 36, background: "var(--muted)" }}>
            <Sliders size={18} style={{ color: "var(--success)" }} />
          </div>
          <div>
            <div className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>全局调度策略配置</div>
            <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
              配置算力层级间的优先级路由与故障自动转移规则
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleReset} className="btn-secondary flex items-center gap-1.5 text-xs">
            <RotateCcw size={13} />
            恢复默认
          </button>
          <button onClick={handleSave} className={`flex items-center gap-1.5 text-xs ${dirty ? "btn-primary" : "btn-secondary"}`}>
            <Save size={13} />
            {dirty ? "保存并下发" : "已保存"}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {/* 优先级模式选择 */}
        <div className="card-tech p-4">
          <div className="text-xs font-medium mb-3" style={{ color: "var(--accent-foreground)" }}>
            调度优先级模式
          </div>
          <div className="flex gap-3 flex-wrap">
            {PRIORITY_OPTIONS.map(({ value, label, desc, Icon }) => {
              const selected = config.priorityMode === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => update("priorityMode", value)}
                  className="flex flex-col items-start p-3 rounded-lg transition-all text-left"
                  style={{
                    flex: "1 1 180px",
                    background: selected ? "var(--accent)" : "var(--muted)",
                    border: `1px solid ${selected ? "var(--primary)" : "var(--border)"}`,
                    boxShadow: selected ? "0 0 10px rgba(56,189,248,0.15)" : "none",
                    cursor: "pointer",
                  }}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span style={{ color: selected ? "var(--primary)" : "var(--muted-foreground)" }}><Icon size={15} /></span>
                    <span className="text-xs font-semibold" style={{ color: selected ? "var(--foreground)" : "var(--muted-foreground)" }}>
                      {label}
                    </span>
                    {selected && (
                      <CheckCircle size={12} style={{ color: "var(--primary)", marginLeft: "auto" }} />
                    )}
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: selected ? "var(--muted-foreground)" : "var(--muted-foreground)", opacity: selected ? 1 : 0.7 }}>
                    {desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex gap-4 flex-wrap">
          {/* 算力权重分配 */}
          <div className="card-tech p-4 flex-1" style={{ minWidth: 260 }}>
            <div className="text-xs font-medium mb-3" style={{ color: "var(--accent-foreground)" }}>
              算力层级权重分配
            </div>
            <div className="flex flex-col gap-3">
              <WeightBar label="机载算力" color="var(--info)" value={config.onboardWeight} onChange={(v) => setWeight("onboard", v)} />
              <WeightBar label="边缘算力" color="var(--warning)" value={config.edgeWeight} onChange={(v) => setWeight("edge", v)} />
              <WeightBar label="云端算力" color="var(--primary)" value={config.cloudWeight} onChange={(v) => setWeight("cloud", v)} />
            </div>
            {/* 可视化分布 */}
            <div className="mt-3 rounded-full overflow-hidden flex" style={{ height: 8 }}>
              <div style={{ width: `${config.onboardWeight}%`, background: "var(--info)", transition: "width 0.15s" }} />
              <div style={{ width: `${config.edgeWeight}%`, background: "var(--warning)", transition: "width 0.15s" }} />
              <div style={{ width: `${config.cloudWeight}%`, background: "var(--primary)", transition: "width 0.15s" }} />
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-xs" style={{ color: "var(--info)" }}>机载 {config.onboardWeight}%</span>
              <span className="text-xs" style={{ color: "var(--warning)" }}>边缘 {config.edgeWeight}%</span>
              <span className="text-xs" style={{ color: "var(--primary)" }}>云端 {config.cloudWeight}%</span>
            </div>
          </div>

          {/* 调度参数 */}
          <div className="card-tech p-4" style={{ minWidth: 240 }}>
            <div className="text-xs font-medium mb-3" style={{ color: "var(--accent-foreground)" }}>
              任务调度参数
            </div>
            <div className="flex flex-col gap-3">
              {/* 最大排队时间 */}
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                    <Clock size={11} style={{ display: "inline", marginRight: 4 }} />
                    最大等待时间
                  </span>
                  <span className="text-xs font-mono" style={{ color: "var(--foreground)" }}>{config.maxQueueTime}s</span>
                </div>
                <input className="slider-track w-full" type="range" min={1} max={30} value={config.maxQueueTime} onChange={(e) => update("maxQueueTime", Number(e.target.value))} />
              </div>

              {/* 重试次数 */}
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                    <RefreshCw size={11} style={{ display: "inline", marginRight: 4 }} />
                    故障转移重试次数
                  </span>
                  <span className="text-xs font-mono" style={{ color: "var(--foreground)" }}>{config.retryCount} 次</span>
                </div>
                <input className="slider-track w-full" type="range" min={1} max={10} value={config.retryCount} onChange={(e) => update("retryCount", Number(e.target.value))} />
              </div>

              {/* 健康检查间隔 */}
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                    <CheckCircle size={11} style={{ display: "inline", marginRight: 4 }} />
                    节点健康检查间隔
                  </span>
                  <span className="text-xs font-mono" style={{ color: "var(--foreground)" }}>{config.healthCheckInterval}s</span>
                </div>
                <input className="slider-track w-full" type="range" min={10} max={120} step={5} value={config.healthCheckInterval} onChange={(e) => update("healthCheckInterval", Number(e.target.value))} />
              </div>
            </div>
          </div>
        </div>

        {/* 故障转移配置 */}
        <div className="card-tech p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertOctagon size={14} style={{ color: "var(--destructive)" }} />
            <span className="text-xs font-medium" style={{ color: "var(--accent-foreground)" }}>
              故障转移规则
            </span>
            <span className="text-xs ml-auto" style={{ color: "var(--muted-foreground)" }}>
              {config.failoverRules.filter((r) => r.enabled).length} / {config.failoverRules.length} 条规则已启用
            </span>
          </div>
          {config.failoverRules.map((rule) => (
            <FailoverCard key={rule.id} rule={rule} onToggle={toggleFailover} />
          ))}
        </div>
      </div>
    </div>
  );
}
