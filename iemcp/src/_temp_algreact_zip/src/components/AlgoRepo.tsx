import { useState } from "react";
import {
  Database,
  Search,
  CheckCircle,
  XCircle,
  PauseCircle,
  AlertTriangle,
  RefreshCw,
  Download,
  Eye,
  Cpu,
  Clock,
  Tag,
  BarChart2,
  Layers,
  Filter,
  Activity,
  ChevronDown,
  Globe,
  Package,
} from "lucide-react";
import { toast } from "sonner";

type AlgoStatus = "running" | "stopped" | "error" | "updating";
type AlgoSource = "local" | "hikvision" | "baidu" | "cloudwalk" | "dahua";

interface RepoAlgo {
  id: string;
  name: string;
  version: string;
  type: string;
  status: AlgoStatus;
  source: AlgoSource;
  integratedAt: string;
  confidence: number;
  iou: number;
  deployCount: number;
  todayCalls: number;
  scene: string;
  framework: string;
  size: string;
}

const repoAlgos: RepoAlgo[] = [
  {
    id: "repo-001",
    name: "安全帽检测算法",
    version: "v2.4.1",
    type: "目标检测",
    status: "running",
    source: "local",
    integratedAt: "2024-03-12",
    confidence: 80,
    iou: 45,
    deployCount: 34,
    todayCalls: 18420,
    scene: "工地安全",
    framework: "TensorRT",
    size: "128MB",
  },
  {
    id: "repo-002",
    name: "周界入侵识别",
    version: "v1.8.0",
    type: "区域分析",
    status: "running",
    source: "local",
    integratedAt: "2024-02-28",
    confidence: 75,
    iou: 50,
    deployCount: 21,
    todayCalls: 9840,
    scene: "安防监控",
    framework: "ONNX",
    size: "96MB",
  },
  {
    id: "repo-003",
    name: "人员跌倒检测",
    version: "v1.2.3",
    type: "行为识别",
    status: "running",
    source: "local",
    integratedAt: "2024-01-15",
    confidence: 85,
    iou: 40,
    deployCount: 18,
    todayCalls: 6210,
    scene: "养老看护",
    framework: "TensorRT",
    size: "112MB",
  },
  {
    id: "repo-004",
    name: "海康车牌识别引擎",
    version: "v5.3.1",
    type: "文字识别",
    status: "running",
    source: "hikvision",
    integratedAt: "2024-04-01",
    confidence: 92,
    iou: 35,
    deployCount: 45,
    todayCalls: 8920,
    scene: "车辆识别",
    framework: "SDK",
    size: "—",
  },
  {
    id: "repo-005",
    name: "百度OCR文字识别",
    version: "v2.0",
    type: "文字识别",
    status: "running",
    source: "baidu",
    integratedAt: "2024-03-20",
    confidence: 90,
    iou: 30,
    deployCount: 12,
    todayCalls: 3410,
    scene: "文档处理",
    framework: "REST",
    size: "—",
  },
  {
    id: "repo-006",
    name: "云从人脸比对服务",
    version: "v3.1",
    type: "人脸识别",
    status: "error",
    source: "cloudwalk",
    integratedAt: "2024-02-10",
    confidence: 88,
    iou: 40,
    deployCount: 8,
    todayCalls: 0,
    scene: "身份核验",
    framework: "gRPC",
    size: "—",
  },
  {
    id: "repo-007",
    name: "大华行为分析算法",
    version: "v2.8",
    type: "行为分析",
    status: "stopped",
    source: "dahua",
    integratedAt: "2024-01-30",
    confidence: 78,
    iou: 48,
    deployCount: 6,
    todayCalls: 0,
    scene: "行为分析",
    framework: "SDK",
    size: "—",
  },
  {
    id: "repo-008",
    name: "消防通道占用检测",
    version: "v1.1.0",
    type: "目标检测",
    status: "updating",
    source: "local",
    integratedAt: "2024-04-10",
    confidence: 82,
    iou: 42,
    deployCount: 11,
    todayCalls: 2130,
    scene: "消防安全",
    framework: "TensorRT",
    size: "145MB",
  },
];

const statusCfg: Record<AlgoStatus, { label: string; className: string; icon: React.ReactNode; dot: string }> = {
  running: { label: "运行中", className: "tag-running", icon: <CheckCircle size={11} />, dot: "var(--success)" },
  stopped: { label: "已停用", className: "tag-stopped", icon: <PauseCircle size={11} />, dot: "var(--muted-foreground)" },
  error: { label: "异常", className: "tag-error", icon: <XCircle size={11} />, dot: "var(--destructive)" },
  updating: { label: "更新中", className: "tag-warning", icon: <RefreshCw size={11} />, dot: "var(--warning)" },
};

const sourceCfg: Record<AlgoSource, { label: string; color: string; bg: string }> = {
  local: { label: "本地自研", color: "var(--primary)", bg: "rgba(56,189,248,0.1)" },
  hikvision: { label: "海康威视", color: "var(--success)", bg: "rgba(16,185,129,0.1)" },
  baidu: { label: "百度智能云", color: "var(--warning)", bg: "rgba(245,158,11,0.1)" },
  cloudwalk: { label: "云从科技", color: "var(--info)", bg: "rgba(99,102,241,0.1)" },
  dahua: { label: "大华股份", color: "var(--chart-4)", bg: "rgba(167,139,250,0.1)" },
};

const typeColors: Record<string, string> = {
  "目标检测": "var(--primary)",
  "行为识别": "var(--success)",
  "行为分析": "var(--success)",
  "文字识别": "var(--warning)",
  "人脸识别": "var(--info)",
  "区域分析": "var(--chart-4)",
};

function MiniStatCard({
  icon = <Database size={18} />,
  label = "",
  value = "",
  sub = "",
  accent = false,
}: {
  icon?: React.ReactNode;
  label?: string;
  value?: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <div
      className="flex-1 flex flex-col justify-between rounded-xl px-5 py-4"
      style={{
        background: accent
          ? `linear-gradient(135deg, rgba(56,189,248,0.12) 0%, rgba(56,189,248,0.04) 100%)`
          : "var(--card)",
        border: accent ? "1px solid rgba(56,189,248,0.3)" : "1px solid var(--border)",
        minWidth: 0,
        boxShadow: accent ? `0 0 20px rgba(56,189,248,0.08)` : "none",
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <div
          className="flex items-center justify-center rounded-lg"
          style={{
            width: 36,
            height: 36,
            background: accent ? "rgba(56,189,248,0.15)" : "var(--muted)",
            border: accent ? "1px solid rgba(56,189,248,0.25)" : "1px solid var(--border)",
          }}
        >
          <span style={{ color: accent ? "var(--primary)" : "var(--muted-foreground)" }}>{icon}</span>
        </div>
      </div>
      <div>
        <div
          className="text-2xl font-bold tracking-tight"
          style={{ color: accent ? "var(--primary)" : "var(--foreground)", lineHeight: 1 }}
        >
          {value}
        </div>
        <div className="text-xs mt-1.5" style={{ color: "var(--muted-foreground)" }}>
          {label}
        </div>
        {sub && (
          <div className="text-xs mt-1 font-medium" style={{ color: accent ? "var(--primary)" : "var(--success)" }}>
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AlgoRepo() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterSource, setFilterSource] = useState<string>("all");

  const filtered = repoAlgos.filter((a) => {
    const matchSearch =
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.type.toLowerCase().includes(search.toLowerCase()) ||
      a.scene.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || a.status === filterStatus;
    const matchSource = filterSource === "all" || a.source === filterSource;
    return matchSearch && matchStatus && matchSource;
  });

  const runCount = repoAlgos.filter((a) => a.status === "running").length;
  const errorCount = repoAlgos.filter((a) => a.status === "error").length;
  const stoppedCount = repoAlgos.filter((a) => a.status === "stopped").length;
  const totalCalls = repoAlgos.reduce((s, a) => s + a.todayCalls, 0);
  const totalDeploy = repoAlgos.reduce((s, a) => s + a.deployCount, 0);

  console.log("AlgoRepo filtered:", filtered.length, "of", repoAlgos.length);

  return (
    <div data-cmp="AlgoRepo" className="flex flex-col gap-6">
      {/* 顶部统计条 */}
      <div className="flex gap-4">
        <MiniStatCard
          icon={<Database size={18} />}
          label="已接入算法总数"
          value={String(repoAlgos.length)}
          sub={`${runCount} 个正常运行`}
          accent
        />
        <MiniStatCard
          icon={<Activity size={18} />}
          label="运行中"
          value={String(runCount)}
          sub="运行率 100%"
        />
        <MiniStatCard
          icon={<AlertTriangle size={18} />}
          label="异常 / 停用"
          value={String(errorCount + stoppedCount)}
          sub={errorCount > 0 ? `${errorCount} 个需处理` : "暂无异常"}
        />
        <MiniStatCard
          icon={<BarChart2 size={18} />}
          label="今日总调用"
          value={totalCalls.toLocaleString()}
          sub="较昨日 +12%"
        />
        <MiniStatCard
          icon={<Layers size={18} />}
          label="部署节点总数"
          value={String(totalDeploy)}
          sub="覆盖边缘 / 云端"
        />
      </div>

      {/* 搜索筛选栏 */}
      <div
        className="flex items-center gap-3 px-4 py-3 rounded-xl"
        style={{ background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <div className="relative" style={{ width: 280 }}>
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: "var(--muted-foreground)" }}
          />
          <input
            className="input-tech w-full pl-8 text-xs"
            placeholder="搜索算法名称、类型或场景..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div
          className="w-px self-stretch"
          style={{ background: "var(--border)" }}
        />

        <div className="flex items-center gap-2">
          <Filter size={12} style={{ color: "var(--muted-foreground)" }} />
          <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
            状态
          </span>
          <div className="relative">
            <select
              className="input-tech text-xs appearance-none pr-7"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              style={{ paddingRight: 28, minWidth: 90 }}
            >
              <option value="all">全部状态</option>
              <option value="running">运行中</option>
              <option value="stopped">已停用</option>
              <option value="error">异常</option>
              <option value="updating">更新中</option>
            </select>
            <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--muted-foreground)" }} />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Globe size={12} style={{ color: "var(--muted-foreground)" }} />
          <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
            来源
          </span>
          <div className="relative">
            <select
              className="input-tech text-xs appearance-none pr-7"
              value={filterSource}
              onChange={(e) => setFilterSource(e.target.value)}
              style={{ paddingRight: 28, minWidth: 100 }}
            >
              <option value="all">全部来源</option>
              <option value="local">本地自研</option>
              <option value="hikvision">海康威视</option>
              <option value="baidu">百度智能云</option>
              <option value="cloudwalk">云从科技</option>
              <option value="dahua">大华股份</option>
            </select>
            <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--muted-foreground)" }} />
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
            显示 <span style={{ color: "var(--primary)", fontWeight: 700 }}>{filtered.length}</span> / {repoAlgos.length} 条
          </span>
        </div>
      </div>

      {/* 算法列表 */}
      <div className="flex flex-col gap-3">
        {filtered.length === 0 && (
          <div
            className="flex flex-col items-center justify-center py-16 rounded-xl"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <Database size={40} style={{ color: "var(--border)", marginBottom: 14 }} />
            <div className="text-sm" style={{ color: "var(--muted-foreground)" }}>
              未找到匹配的算法
            </div>
          </div>
        )}

        {filtered.map((algo) => {
          const sc = statusCfg[algo.status];
          const src = sourceCfg[algo.source];
          const typeColor = typeColors[algo.type] ?? "var(--muted-foreground)";
          const isRunning = algo.status === "running";
          const isError = algo.status === "error";

          return (
            <div
              key={algo.id}
              className="rounded-xl overflow-hidden"
              style={{
                background: "var(--card)",
                border: isRunning
                  ? "1px solid rgba(56,189,248,0.22)"
                  : isError
                  ? "1px solid rgba(239,68,68,0.22)"
                  : "1px solid var(--border)",
                transition: "border-color 0.2s, box-shadow 0.2s",
              }}
            >
              {/* 卡片顶部彩色带 */}
              <div
                style={{
                  height: 3,
                  background: isRunning
                    ? `linear-gradient(90deg, var(--primary) 0%, var(--success) 100%)`
                    : isError
                    ? "var(--destructive)"
                    : algo.status === "updating"
                    ? "var(--warning)"
                    : "var(--border)",
                }}
              />

              {/* 主行 */}
              <div className="flex items-center gap-5 px-5 py-4">
                {/* 图标区 */}
                <div
                  className="flex items-center justify-center rounded-xl"
                  style={{
                    width: 50,
                    height: 50,
                    flexShrink: 0,
                    background: isRunning
                      ? "rgba(56,189,248,0.08)"
                      : "var(--muted)",
                    border: isRunning
                      ? "1px solid rgba(56,189,248,0.2)"
                      : "1px solid var(--border)",
                    position: "relative",
                  }}
                >
                  <Cpu size={22} style={{ color: isRunning ? "var(--primary)" : "var(--muted-foreground)" }} />
                  {/* 状态点 */}
                  <div
                    className="absolute -bottom-1 -right-1 rounded-full"
                    style={{
                      width: 11,
                      height: 11,
                      background: sc.dot,
                      border: "2px solid var(--card)",
                      boxShadow: isRunning ? `0 0 6px var(--success)` : "none",
                    }}
                  />
                </div>

                {/* 名称 & 标签区 */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>
                      {algo.name}
                    </span>
                    <span
                      className="text-xs px-1.5 py-0.5 rounded font-mono"
                      style={{ color: "var(--muted-foreground)", background: "var(--muted)", border: "1px solid var(--border)" }}
                    >
                      {algo.version}
                    </span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        color: typeColor,
                        background: `${typeColor}15`,
                        border: `1px solid ${typeColor}30`,
                      }}
                    >
                      {algo.type}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full ${sc.className}`}
                    >
                      {sc.icon}
                      {sc.label}
                    </span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{
                        color: src.color,
                        background: src.bg,
                        border: `1px solid ${src.color}30`,
                      }}
                    >
                      {src.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 mt-2 flex-wrap">
                    <span className="text-xs flex items-center gap-1" style={{ color: "var(--muted-foreground)" }}>
                      <Tag size={10} />
                      {algo.scene}
                    </span>
                    <span className="text-xs flex items-center gap-1" style={{ color: "var(--muted-foreground)" }}>
                      <Package size={10} />
                      {algo.framework}
                    </span>
                    <span className="text-xs flex items-center gap-1" style={{ color: "var(--muted-foreground)" }}>
                      <Clock size={10} />
                      接入于 {algo.integratedAt}
                    </span>
                    {algo.size !== "—" && (
                      <span className="text-xs flex items-center gap-1" style={{ color: "var(--muted-foreground)" }}>
                        <Download size={10} />
                        {algo.size}
                      </span>
                    )}
                  </div>
                </div>

                {/* 统计区 */}
                <div className="flex items-center gap-1">
                  <div
                    className="flex flex-col items-center justify-center px-4 py-2 rounded-lg"
                    style={{ background: "var(--muted)", border: "1px solid var(--border)", minWidth: 72 }}
                  >
                    <div className="text-base font-bold" style={{ color: "var(--primary)", lineHeight: 1.2 }}>
                      {algo.confidence}%
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
                      置信度
                    </div>
                  </div>
                  <div
                    className="flex flex-col items-center justify-center px-4 py-2 rounded-lg"
                    style={{ background: "var(--muted)", border: "1px solid var(--border)", minWidth: 72 }}
                  >
                    <div className="text-base font-bold" style={{ color: "var(--foreground)", lineHeight: 1.2 }}>
                      {algo.deployCount}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
                      部署节点
                    </div>
                  </div>
                  <div
                    className="flex flex-col items-center justify-center px-4 py-2 rounded-lg"
                    style={{ background: "var(--muted)", border: "1px solid var(--border)", minWidth: 88 }}
                  >
                    <div
                      className="text-base font-bold"
                      style={{ color: algo.todayCalls > 0 ? "var(--success)" : "var(--muted-foreground)", lineHeight: 1.2 }}
                    >
                      {algo.todayCalls > 0 ? algo.todayCalls.toLocaleString() : "—"}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
                      今日调用
                    </div>
                  </div>
                </div>

                {/* 操作区 */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    className="flex items-center gap-1.5 btn-secondary text-xs"
                    onClick={() => toast.info(`查看 ${algo.name} 详情`)}
                  >
                    <Eye size={12} />
                    详情
                  </button>
                  {isError ? (
                    <button
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md font-medium"
                      style={{
                        background: "rgba(239,68,68,0.1)",
                        color: "var(--destructive)",
                        border: "1px solid rgba(239,68,68,0.3)",
                        cursor: "pointer",
                      }}
                      onClick={() => toast.error(`正在诊断 ${algo.name} 连接异常`)}
                    >
                      <AlertTriangle size={12} />
                      诊断
                    </button>
                  ) : algo.status === "stopped" ? (
                    <button
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md font-medium"
                      style={{
                        background: "rgba(16,185,129,0.1)",
                        color: "var(--success)",
                        border: "1px solid rgba(16,185,129,0.25)",
                        cursor: "pointer",
                      }}
                      onClick={() => toast.success(`${algo.name} 已启用`)}
                    >
                      <CheckCircle size={12} />
                      启用
                    </button>
                  ) : algo.status === "updating" ? (
                    <button
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md font-medium"
                      style={{
                        background: "rgba(245,158,11,0.1)",
                        color: "var(--warning)",
                        border: "1px solid rgba(245,158,11,0.25)",
                        cursor: "pointer",
                      }}
                      onClick={() => toast.info(`${algo.name} 更新中，请稍候`)}
                    >
                      <RefreshCw size={12} />
                      更新中
                    </button>
                  ) : (
                    <button
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md font-medium"
                      style={{
                        background: "rgba(100,116,139,0.1)",
                        color: "var(--muted-foreground)",
                        border: "1px solid rgba(100,116,139,0.2)",
                        cursor: "pointer",
                      }}
                      onClick={() => toast.info(`${algo.name} 已停用`)}
                    >
                      <PauseCircle size={12} />
                      停用
                    </button>
                  )}
                </div>
              </div>

              {/* 底部进度条行 */}
              <div
                className="flex items-center gap-4 px-5 py-2.5"
                style={{ borderTop: "1px solid var(--border)", background: "var(--muted)" }}
              >
                <span className="text-xs flex-shrink-0" style={{ color: "var(--muted-foreground)", minWidth: 56 }}>
                  置信度 <span style={{ color: "var(--primary)", fontWeight: 600 }}>{algo.confidence}%</span>
                </span>
                <div className="flex-1 rounded-full overflow-hidden" style={{ height: 3, background: "var(--input)" }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${algo.confidence}%`,
                      background: isRunning
                        ? `linear-gradient(90deg, var(--primary), var(--success))`
                        : isError
                        ? "var(--destructive)"
                        : "var(--muted-foreground)",
                      transition: "width 0.6s ease",
                    }}
                  />
                </div>
                <div
                  className="w-px self-stretch"
                  style={{ background: "var(--border)" }}
                />
                <span className="text-xs flex-shrink-0" style={{ color: "var(--muted-foreground)", minWidth: 56 }}>
                  IOU <span style={{ color: "var(--warning)", fontWeight: 600 }}>{algo.iou}%</span>
                </span>
                <div style={{ width: 100, flexShrink: 0 }}>
                  <div
                    className="rounded-full overflow-hidden"
                    style={{ height: 3, background: "var(--input)" }}
                  >
                    <div
                      style={{
                        width: `${algo.iou}%`,
                        height: "100%",
                        background: "var(--warning)",
                        borderRadius: 2,
                        transition: "width 0.6s ease",
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
