import { useState } from "react";
import {
  Search,
  Download,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  SlidersHorizontal,
  Camera,
  Clock,
  Database,
  Play,
  FileJson,
  Shield,
  Flame,
  Car,
  Users,
  Zap,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

interface AlgoAlert {
  id: string;
  thumbnailColor: string;
  bboxLabel: string;
  algoType: string;
  algoIcon: string;
  recognizeTime: string;
  dataSourceId: string;
  coreContent: string;
  confidence: number;
  bbox: { x: number; y: number; w: number; h: number };
  sourceLocation: string;
  videoAvailable: boolean;
  rawJson: Record<string, unknown>;
}

const mockAlerts: AlgoAlert[] = [
  {
    id: "AG-2024-0001",
    thumbnailColor: "from-red-900 to-red-700",
    bboxLabel: "未戴安全帽",
    algoType: "安全帽检测",
    algoIcon: "shield",
    recognizeTime: "2024-06-15 14:32:18",
    dataSourceId: "CAM-SITE-A-001",
    coreContent: "未戴安全帽",
    confidence: 0.935,
    bbox: { x: 0.3, y: 0.18, w: 0.22, h: 0.44 },
    sourceLocation: "施工现场 A 栋入口",
    videoAvailable: true,
    rawJson: { id: "AG-2024-0001", algo: "helmet_detect", class: "no_helmet", score: 0.935, bbox: [0.3, 0.18, 0.52, 0.62], frame: 4821, camera: "CAM-SITE-A-001", timestamp: 1718436738 },
  },
  {
    id: "AG-2024-0002",
    thumbnailColor: "from-orange-900 to-orange-700",
    bboxLabel: "火焰",
    algoType: "烟火检测",
    algoIcon: "flame",
    recognizeTime: "2024-06-15 02:18:45",
    dataSourceId: "CAM-FOREST-S-002",
    coreContent: "明火/浓烟",
    confidence: 0.872,
    bbox: { x: 0.42, y: 0.28, w: 0.28, h: 0.36 },
    sourceLocation: "南区森林防火带 2 号点位",
    videoAvailable: true,
    rawJson: { id: "AG-2024-0002", algo: "fire_smoke_detect", class: "fire", score: 0.872, bbox: [0.42, 0.28, 0.7, 0.64], frame: 1123, camera: "CAM-FOREST-S-002", timestamp: 1718382725 },
  },
  {
    id: "AG-2024-0003",
    thumbnailColor: "from-yellow-900 to-yellow-700",
    bboxLabel: "违停车辆",
    algoType: "车辆检测",
    algoIcon: "car",
    recognizeTime: "2024-06-15 10:05:22",
    dataSourceId: "CAM-ROAD-M-003",
    coreContent: "违规停车 京A-8K521",
    confidence: 0.788,
    bbox: { x: 0.12, y: 0.38, w: 0.42, h: 0.32 },
    sourceLocation: "朝阳路主干道双黄线路段",
    videoAvailable: false,
    rawJson: { id: "AG-2024-0003", algo: "vehicle_detect", class: "illegal_parking", plate: "京A-8K521", score: 0.788, bbox: [0.12, 0.38, 0.54, 0.7], frame: 3344, camera: "CAM-ROAD-M-003", timestamp: 1718409922 },
  },
  {
    id: "AG-2024-0004",
    thumbnailColor: "from-purple-900 to-purple-700",
    bboxLabel: "入侵人员",
    algoType: "区域入侵",
    algoIcon: "users",
    recognizeTime: "2024-06-15 23:47:11",
    dataSourceId: "CAM-DC-FENCE-004",
    coreContent: "非法入侵西侧围墙",
    confidence: 0.910,
    bbox: { x: 0.52, y: 0.22, w: 0.2, h: 0.5 },
    sourceLocation: "数据中心西侧围界",
    videoAvailable: true,
    rawJson: { id: "AG-2024-0004", algo: "intrusion_detect", class: "person_intrusion", score: 0.91, bbox: [0.52, 0.22, 0.72, 0.72], frame: 8801, camera: "CAM-DC-FENCE-004", timestamp: 1718466431 },
  },
  {
    id: "AG-2024-0005",
    thumbnailColor: "from-blue-900 to-blue-700",
    bboxLabel: "密集人群",
    algoType: "人群密度",
    algoIcon: "users",
    recognizeTime: "2024-06-15 18:22:33",
    dataSourceId: "CAM-PLAZA-C-005",
    coreContent: "人群密度超阈值 86人",
    confidence: 0.824,
    bbox: { x: 0.08, y: 0.08, w: 0.82, h: 0.62 },
    sourceLocation: "城市广场 A3 区",
    videoAvailable: false,
    rawJson: { id: "AG-2024-0005", algo: "crowd_density", count: 86, density: 0.8, score: 0.824, bbox: [0.08, 0.08, 0.9, 0.7], frame: 6612, camera: "CAM-PLAZA-C-005", timestamp: 1718454153 },
  },
  {
    id: "AG-2024-0006",
    thumbnailColor: "from-sky-900 to-sky-700",
    bboxLabel: "线路异物",
    algoType: "输电线巡检",
    algoIcon: "zap",
    recognizeTime: "2024-06-14 09:15:00",
    dataSourceId: "UAV-POWER-006",
    coreContent: "高压线挂载风筝",
    confidence: 0.412,
    bbox: { x: 0.36, y: 0.12, w: 0.18, h: 0.28 },
    sourceLocation: "朝密线第5号塔 A 相",
    videoAvailable: false,
    rawJson: { id: "AG-2024-0006", algo: "power_line_inspect", class: "foreign_object", obj_type: "kite", score: 0.412, bbox: [0.36, 0.12, 0.54, 0.4], frame: 214, camera: "UAV-POWER-006", timestamp: 1718327700 },
  },
  {
    id: "AG-2024-0007",
    thumbnailColor: "from-red-950 to-red-800",
    bboxLabel: "未戴安全帽",
    algoType: "安全帽检测",
    algoIcon: "shield",
    recognizeTime: "2024-06-16 08:11:55",
    dataSourceId: "CAM-SITE-B-007",
    coreContent: "未戴安全帽",
    confidence: 0.963,
    bbox: { x: 0.22, y: 0.15, w: 0.25, h: 0.48 },
    sourceLocation: "施工现场 B 栋脚手架区",
    videoAvailable: true,
    rawJson: { id: "AG-2024-0007", algo: "helmet_detect", class: "no_helmet", score: 0.963, bbox: [0.22, 0.15, 0.47, 0.63], frame: 2911, camera: "CAM-SITE-B-007", timestamp: 1718496715 },
  },
  {
    id: "AG-2024-0008",
    thumbnailColor: "from-orange-950 to-orange-800",
    bboxLabel: "烟雾",
    algoType: "烟火检测",
    algoIcon: "flame",
    recognizeTime: "2024-06-16 11:30:04",
    dataSourceId: "CAM-WARE-N-008",
    coreContent: "疑似烟雾扩散",
    confidence: 0.471,
    bbox: { x: 0.5, y: 0.05, w: 0.35, h: 0.4 },
    sourceLocation: "北仓库屋顶监控",
    videoAvailable: true,
    rawJson: { id: "AG-2024-0008", algo: "fire_smoke_detect", class: "smoke", score: 0.471, bbox: [0.5, 0.05, 0.85, 0.45], frame: 774, camera: "CAM-WARE-N-008", timestamp: 1718508604 },
  },
];

const algoTypeOptions = [
  `全部类型`,
  `安全帽检测`,
  `烟火检测`,
  `车辆检测`,
  `区域入侵`,
  `人群密度`,
  `输电线巡检`,
];

const PAGE_SIZE = 6;

function ThumbnailBox({
  alert,
  size = 64,
}: {
  alert: AlgoAlert;
  size?: number;
}) {
  return (
    <div
      className={`relative rounded overflow-hidden flex items-center justify-center bg-gradient-to-br ${alert.thumbnailColor}`}
      style={{ width: size, height: size, flexShrink: 0 }}
    >
      <div className="absolute inset-0 opacity-20"
        style={{ backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(255,255,255,0.04) 4px, rgba(255,255,255,0.04) 8px)` }}
      />
      {/* simulated bbox */}
      <div
        className="absolute border border-red-400"
        style={{
          left: `${alert.bbox.x * 100}%`,
          top: `${alert.bbox.y * 100}%`,
          width: `${alert.bbox.w * 100}%`,
          height: `${alert.bbox.h * 100}%`,
        }}
      />
      <Camera size={size === 64 ? 18 : 12} style={{ color: `rgba(255,255,255,0.35)` }} />
    </div>
  );
}

function ConfidenceBadge({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color =
    value >= 0.8
      ? `var(--success)`
      : value >= 0.5
      ? `var(--warning)`
      : `var(--destructive)`;
  const bg =
    value >= 0.8
      ? `rgba(16,185,129,0.12)`
      : value >= 0.5
      ? `rgba(245,158,11,0.12)`
      : `rgba(239,68,68,0.12)`;
  const border =
    value >= 0.8
      ? `rgba(16,185,129,0.3)`
      : value >= 0.5
      ? `rgba(245,158,11,0.3)`
      : `rgba(239,68,68,0.3)`;

  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-mono font-semibold"
      style={{ background: bg, color, border: `1px solid ${border}` }}
    >
      {value < 0.5 && <AlertTriangle size={10} />}
      {pct}%
    </span>
  );
}

function AlgoTypeIcon({ type }: { type: string }) {
  const map: Record<string, React.ReactNode> = {
    shield: <Shield size={13} style={{ color: `var(--primary)` }} />,
    flame: <Flame size={13} style={{ color: `var(--warning)` }} />,
    car: <Car size={13} style={{ color: `var(--chart-4)` }} />,
    users: <Users size={13} style={{ color: `var(--chart-2)` }} />,
    zap: <Zap size={13} style={{ color: `var(--chart-3)` }} />,
  };
  return <>{map[type] ?? <Camera size={13} style={{ color: `var(--muted-foreground)` }} />}</>;
}

interface DetailPanelProps {
  alert: AlgoAlert | null;
  onClose: () => void;
}

function DetailPanel({ alert, onClose }: DetailPanelProps) {
  const [jsonExpanded, setJsonExpanded] = useState(false);

  const visible = alert !== null;

  return (
    <div
      className="flex flex-col h-full transition-all overflow-hidden"
      style={{
        width: visible ? 360 : 0,
        minWidth: visible ? 360 : 0,
        opacity: visible ? 1 : 0,
        borderLeft: visible ? `1px solid var(--border)` : `none`,
        background: `var(--card)`,
        transition: `width 0.28s ease, opacity 0.22s ease`,
        flexShrink: 0,
      }}
    >
      {/* 始终渲染内容，通过宽度/透明度控制显示 */}
      <div className="flex flex-col h-full" style={{ minWidth: 360 }}>
        {/* 详情顶栏 */}
        <div
          className="flex items-center justify-between px-4 py-3"
          style={{ borderBottom: `1px solid var(--border)`, flexShrink: 0 }}
        >
          <div>
            <div className="text-xs font-semibold" style={{ color: `var(--primary)` }}>
              告警详情
            </div>
            <div className="text-xs mt-0.5" style={{ color: `var(--muted-foreground)` }}>
              {alert?.id ?? `—`}
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center rounded p-1"
            style={{ background: `var(--muted)`, border: `1px solid var(--border)`, cursor: `pointer`, color: `var(--muted-foreground)` }}
          >
            <X size={14} />
          </button>
        </div>

        {/* 滚动内容 */}
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">
          {/* 高清大图 */}
          <div>
            <div className="text-xs font-medium mb-2 flex items-center gap-1.5" style={{ color: `var(--muted-foreground)` }}>
              <Camera size={12} />
              告警截图
            </div>
            <div
              className={`relative rounded-lg overflow-hidden bg-gradient-to-br ${alert?.thumbnailColor ?? `from-slate-900 to-slate-700`}`}
              style={{ height: 180 }}
            >
              <div
                className="absolute inset-0 opacity-20"
                style={{ backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 6px, rgba(255,255,255,0.04) 6px, rgba(255,255,255,0.04) 12px)` }}
              />
              {/* Bounding Box */}
              {alert && (
                <div
                  className="absolute"
                  style={{
                    left: `${alert.bbox.x * 100}%`,
                    top: `${alert.bbox.y * 100}%`,
                    width: `${alert.bbox.w * 100}%`,
                    height: `${alert.bbox.h * 100}%`,
                    border: `2px solid var(--destructive)`,
                    boxShadow: `0 0 8px rgba(239,68,68,0.4)`,
                  }}
                >
                  <div
                    className="absolute -top-5 left-0 text-xs px-1.5 py-0.5 whitespace-nowrap"
                    style={{ background: `var(--destructive)`, color: `var(--destructive-foreground)`, borderRadius: `2px 2px 2px 0`, fontSize: 10 }}
                  >
                    {alert.bboxLabel} {Math.round(alert.confidence * 100)}%
                  </div>
                </div>
              )}
              {/* OSD bar */}
              <div
                className="absolute bottom-0 left-0 right-0 px-3 py-1.5 text-xs flex items-center justify-between"
                style={{ background: `rgba(0,0,0,0.65)`, color: `rgba(255,255,255,0.8)` }}
              >
                <span>{alert?.recognizeTime ?? `—`}</span>
                <span>{alert?.dataSourceId ?? `—`}</span>
              </div>
              {/* 下载按钮 */}
              <button
                className="absolute top-2 right-2 flex items-center gap-1 text-xs px-2 py-1 rounded"
                style={{ background: `rgba(0,0,0,0.55)`, color: `rgba(255,255,255,0.85)`, border: `1px solid rgba(255,255,255,0.15)`, cursor: `pointer` }}
                onClick={() => toast.success(`截图已下载`)}
              >
                <Download size={11} />
                下载
              </button>
            </div>
          </div>

          {/* 基本信息 */}
          <div
            className="rounded-lg p-3"
            style={{ background: `var(--muted)`, border: `1px solid var(--border)` }}
          >
            <div className="text-xs font-medium mb-2" style={{ color: `var(--muted-foreground)` }}>基础信息</div>
            {[
              { label: `算法类型`, value: alert?.algoType },
              { label: `识别时间`, value: alert?.recognizeTime },
              { label: `数据源 ID`, value: alert?.dataSourceId },
              { label: `来源位置`, value: alert?.sourceLocation },
              { label: `核心内容`, value: alert?.coreContent },
              { label: `置信度`, value: alert ? `${Math.round(alert.confidence * 100)}%` : undefined },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-1" style={{ borderBottom: `1px solid var(--border)` }}>
                <span className="text-xs" style={{ color: `var(--muted-foreground)` }}>{label}</span>
                <span className="text-xs font-medium" style={{ color: `var(--foreground)` }}>{value ?? `—`}</span>
              </div>
            ))}
          </div>

          {/* 视频播放窗口 */}
          <div>
            <div className="text-xs font-medium mb-2 flex items-center gap-1.5" style={{ color: `var(--muted-foreground)` }}>
              <Play size={12} />
              视频回放
            </div>
            <div
              className="rounded-lg flex flex-col items-center justify-center gap-2"
              style={{
                height: 120,
                background: `var(--muted)`,
                border: `1px solid var(--border)`,
              }}
            >
              {alert?.videoAvailable ? (
                <>
                  <button
                    className="flex items-center justify-center rounded-full"
                    style={{ width: 40, height: 40, background: `var(--primary)`, color: `var(--primary-foreground)`, border: `none`, cursor: `pointer` }}
                    onClick={() => toast.info(`正在加载视频片段...`)}
                  >
                    <Play size={18} />
                  </button>
                  <span className="text-xs" style={{ color: `var(--muted-foreground)` }}>点击播放告警片段</span>
                </>
              ) : (
                <>
                  <Play size={22} style={{ color: `var(--muted-foreground)`, opacity: 0.35 }} />
                  <span className="text-xs" style={{ color: `var(--muted-foreground)` }}>该告警无视频记录</span>
                </>
              )}
            </div>
          </div>

          {/* JSON 原始数据 */}
          <div>
            <button
              className="w-full flex items-center justify-between text-xs font-medium mb-2"
              style={{ background: `none`, border: `none`, cursor: `pointer`, color: `var(--muted-foreground)`, padding: 0 }}
              onClick={() => setJsonExpanded(!jsonExpanded)}
            >
              <span className="flex items-center gap-1.5">
                <FileJson size={12} />
                原始 JSON 数据
              </span>
              <span style={{ color: `var(--primary)`, fontSize: 10 }}>{jsonExpanded ? `收起` : `展开`}</span>
            </button>
            <div
              className="rounded-lg overflow-hidden transition-all"
              style={{
                maxHeight: jsonExpanded ? 300 : 0,
                opacity: jsonExpanded ? 1 : 0,
                transition: `max-height 0.25s ease, opacity 0.2s ease`,
              }}
            >
              <div
                className="p-3 text-xs font-mono overflow-auto"
                style={{
                  background: `#0a1628`,
                  border: `1px solid var(--border)`,
                  borderRadius: 8,
                  color: `#7dd3fc`,
                  maxHeight: 300,
                  whiteSpace: `pre`,
                }}
              >
                {JSON.stringify(alert?.rawJson ?? {}, null, 2)}
              </div>
            </div>
            {/* 始终占位，避免折叠时高度突变 */}
            <div style={{ height: jsonExpanded ? 0 : 8 }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AlgoAlertCenter() {
  // 筛选状态
  const [dateFrom, setDateFrom] = useState(`2024-06-14`);
  const [dateTo, setDateTo] = useState(`2024-06-16`);
  const [algoType, setAlgoType] = useState(`全部类型`);
  const [dataSource, setDataSource] = useState(``);
  const [confidenceMin, setConfidenceMin] = useState(0);
  const [activeFilters, setActiveFilters] = useState({
    dateFrom: `2024-06-14`,
    dateTo: `2024-06-16`,
    algoType: `全部类型`,
    dataSource: ``,
    confidenceMin: 0,
  });

  // 分页
  const [page, setPage] = useState(1);

  // 详情选中
  const [selectedAlert, setSelectedAlert] = useState<AlgoAlert | null>(null);

  // 应用筛选
  const filtered = mockAlerts.filter((a) => {
    const matchType = activeFilters.algoType === `全部类型` || a.algoType === activeFilters.algoType;
    const matchDS = !activeFilters.dataSource || a.dataSourceId.toLowerCase().includes(activeFilters.dataSource.toLowerCase());
    const matchConf = a.confidence >= activeFilters.confidenceMin / 100;
    const matchDate = a.recognizeTime >= activeFilters.dateFrom && a.recognizeTime <= activeFilters.dateTo + ` 23:59:59`;
    return matchType && matchDS && matchConf && matchDate;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageData = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleQuery = () => {
    setActiveFilters({ dateFrom, dateTo, algoType, dataSource, confidenceMin });
    setPage(1);
    toast.success(`查询完成，共 ${mockAlerts.filter((a) => {
      const matchType = algoType === `全部类型` || a.algoType === algoType;
      const matchDS = !dataSource || a.dataSourceId.toLowerCase().includes(dataSource.toLowerCase());
      const matchConf = a.confidence >= confidenceMin / 100;
      const matchDate = a.recognizeTime >= dateFrom && a.recognizeTime <= dateTo + ` 23:59:59`;
      return matchType && matchDS && matchConf && matchDate;
    }).length} 条记录`);
  };

  const handleReset = () => {
    setDateFrom(`2024-06-14`);
    setDateTo(`2024-06-16`);
    setAlgoType(`全部类型`);
    setDataSource(``);
    setConfidenceMin(0);
    setActiveFilters({ dateFrom: `2024-06-14`, dateTo: `2024-06-16`, algoType: `全部类型`, dataSource: ``, confidenceMin: 0 });
    setPage(1);
  };

  const handleExport = () => {
    toast.success(`已导出 ${filtered.length} 条告警数据`);
  };

  console.log(`AlgoAlertCenter rendered, filtered count: ${filtered.length}, page: ${page}`);

  return (
    <div data-cmp="AlgoAlertCenter" className="flex h-full" style={{ minHeight: 0 }}>
      {/* ─── 左侧筛选区 ─── */}
      <div
        className="flex flex-col gap-4 px-4 py-4 overflow-y-auto"
        style={{
          width: 220,
          minWidth: 220,
          flexShrink: 0,
          background: `var(--card)`,
          borderRight: `1px solid var(--border)`,
        }}
      >
        {/* 筛选标题 */}
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={14} style={{ color: `var(--primary)` }} />
          <span className="text-xs font-semibold" style={{ color: `var(--foreground)` }}>条件筛选</span>
        </div>

        {/* 时间范围 */}
        <div>
          <div className="text-xs mb-1.5 font-medium" style={{ color: `var(--muted-foreground)` }}>时间范围</div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5">
              <span className="text-xs" style={{ color: `var(--muted-foreground)`, width: 20 }}>起</span>
              <input
                type="date"
                className="input-tech flex-1 text-xs"
                style={{ padding: `0.3rem 0.5rem`, fontSize: 11 }}
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs" style={{ color: `var(--muted-foreground)`, width: 20 }}>止</span>
              <input
                type="date"
                className="input-tech flex-1 text-xs"
                style={{ padding: `0.3rem 0.5rem`, fontSize: 11 }}
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* 算法类型 */}
        <div>
          <div className="text-xs mb-1.5 font-medium" style={{ color: `var(--muted-foreground)` }}>算法类型</div>
          <select
            className="input-tech w-full text-xs"
            style={{ padding: `0.3rem 0.5rem`, fontSize: 12 }}
            value={algoType}
            onChange={(e) => setAlgoType(e.target.value)}
          >
            {algoTypeOptions.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {/* 数据源 */}
        <div>
          <div className="text-xs mb-1.5 font-medium" style={{ color: `var(--muted-foreground)` }}>数据源 ID</div>
          <div className="relative">
            <Search size={11} className="absolute left-2 top-1/2 -translate-y-1/2" style={{ color: `var(--muted-foreground)` }} />
            <input
              className="input-tech w-full"
              style={{ paddingLeft: `1.6rem`, fontSize: 12, padding: `0.3rem 0.5rem 0.3rem 1.6rem` }}
              placeholder={`输入设备 ID...`}
              value={dataSource}
              onChange={(e) => setDataSource(e.target.value)}
            />
          </div>
        </div>

        {/* 置信度滑块 */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium" style={{ color: `var(--muted-foreground)` }}>最低置信度</span>
            <span
              className="text-xs font-mono font-semibold"
              style={{ color: `var(--primary)` }}
            >
              {confidenceMin}%
            </span>
          </div>
          <input
            type="range"
            className="slider-track"
            min={0}
            max={100}
            step={5}
            value={confidenceMin}
            onChange={(e) => setConfidenceMin(Number(e.target.value))}
          />
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs" style={{ color: `var(--muted-foreground)`, fontSize: 10 }}>0%</span>
            <span className="text-xs" style={{ color: `var(--muted-foreground)`, fontSize: 10 }}>100%</span>
          </div>
          {/* 色阶说明 */}
          <div className="flex flex-col gap-1 mt-2">
            {[
              { label: `≥ 80%  高置信`, color: `var(--success)` },
              { label: `50–79%  中置信`, color: `var(--warning)` },
              { label: `< 50%  低置信`, color: `var(--destructive)` },
            ].map(({ label, color }) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className="rounded-full" style={{ width: 6, height: 6, background: color, flexShrink: 0 }} />
                <span className="text-xs" style={{ color: `var(--muted-foreground)`, fontSize: 10 }}>{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 查询 & 重置 */}
        <div className="flex flex-col gap-2">
          <button className="btn-primary w-full flex items-center justify-center gap-1.5 text-xs" onClick={handleQuery}>
            <Search size={12} />
            查询
          </button>
          <button className="btn-secondary w-full flex items-center justify-center gap-1.5 text-xs" onClick={handleReset}>
            <RotateCcw size={12} />
            重置
          </button>
        </div>

        {/* 分隔线 */}
        <div style={{ height: 1, background: `var(--border)` }} />

        {/* 导出 */}
        <button
          className="btn-secondary w-full flex items-center justify-center gap-1.5 text-xs"
          onClick={handleExport}
        >
          <Download size={12} />
          导出数据
        </button>

        {/* 统计小卡片 */}
        <div className="flex flex-col gap-2 mt-1">
          {[
            { label: `全部`, count: mockAlerts.length, color: `var(--foreground)` },
            { label: `高置信 ≥80%`, count: mockAlerts.filter((a) => a.confidence >= 0.8).length, color: `var(--success)` },
            { label: `中置信 50-79%`, count: mockAlerts.filter((a) => a.confidence >= 0.5 && a.confidence < 0.8).length, color: `var(--warning)` },
            { label: `低置信 <50%`, count: mockAlerts.filter((a) => a.confidence < 0.5).length, color: `var(--destructive)` },
          ].map(({ label, count, color }) => (
            <div
              key={label}
              className="flex items-center justify-between rounded px-2 py-1.5"
              style={{ background: `var(--muted)`, border: `1px solid var(--border)` }}
            >
              <span className="text-xs" style={{ color: `var(--muted-foreground)`, fontSize: 11 }}>{label}</span>
              <span className="text-xs font-bold" style={{ color }}>{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ─── 中间内容区 + 右侧详情并排 ─── */}
      <div className="flex flex-1 min-w-0 overflow-hidden">
        {/* 核心列表区 */}
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          {/* 列表工具栏 */}
          <div
            className="flex items-center justify-between px-5 py-3"
            style={{ borderBottom: `1px solid var(--border)`, background: `var(--muted)`, flexShrink: 0 }}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle size={14} style={{ color: `var(--warning)` }} />
              <span className="text-sm font-semibold" style={{ color: `var(--foreground)` }}>告警记录</span>
              <span
                className="text-xs px-2 py-0.5 rounded-full"
                style={{ background: `rgba(56,189,248,0.12)`, color: `var(--primary)`, border: `1px solid rgba(56,189,248,0.25)` }}
              >
                {filtered.length} 条
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs" style={{ color: `var(--muted-foreground)` }}>
              <Clock size={12} />
              最近更新: 2024-06-16 11:30
            </div>
          </div>

          {/* 表格 */}
          <div className="flex-1 overflow-auto">
            <table className="w-full text-sm" style={{ borderCollapse: `collapse` }}>
              <thead style={{ position: `sticky`, top: 0, zIndex: 2 }}>
                <tr style={{ background: `var(--muted)`, borderBottom: `1px solid var(--border)` }}>
                  {[
                    { label: `抓拍图`, w: 80 },
                    { label: `算法类型`, w: 120 },
                    { label: `识别时间`, w: 150 },
                    { label: `数据源 ID`, w: 140 },
                    { label: `核心识别内容`, w: 180 },
                    { label: `置信度`, w: 90 },
                    { label: `操作`, w: 70 },
                  ].map(({ label, w }) => (
                    <th
                      key={label}
                      className="text-left px-3 py-2.5 text-xs font-medium"
                      style={{ color: `var(--muted-foreground)`, width: w }}
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageData.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-xs" style={{ color: `var(--muted-foreground)` }}>
                      暂无符合条件的告警记录
                    </td>
                  </tr>
                )}
                {pageData.map((alert, idx) => {
                  const isSelected = selectedAlert?.id === alert.id;
                  return (
                    <tr
                      key={alert.id}
                      style={{
                        background: isSelected
                          ? `rgba(56,189,248,0.07)`
                          : idx % 2 === 0 ? `var(--card)` : `var(--muted)`,
                        borderBottom: `1px solid var(--border)`,
                        borderLeft: isSelected ? `2px solid var(--primary)` : `2px solid transparent`,
                        cursor: `pointer`,
                        transition: `background 0.15s`,
                      }}
                      onClick={() => setSelectedAlert(isSelected ? null : alert)}
                    >
                      {/* 抓拍图 */}
                      <td className="px-3 py-2.5">
                        <ThumbnailBox alert={alert} size={64} />
                      </td>

                      {/* 算法类型 */}
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1.5">
                          <AlgoTypeIcon type={alert.algoIcon} />
                          <span className="text-xs font-medium" style={{ color: `var(--foreground)` }}>
                            {alert.algoType}
                          </span>
                        </div>
                      </td>

                      {/* 识别时间 */}
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1.5 text-xs" style={{ color: `var(--muted-foreground)` }}>
                          <Clock size={11} />
                          {alert.recognizeTime}
                        </div>
                      </td>

                      {/* 数据源ID */}
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1.5 text-xs" style={{ color: `var(--muted-foreground)` }}>
                          <Database size={11} />
                          <span className="font-mono">{alert.dataSourceId}</span>
                        </div>
                      </td>

                      {/* 核心识别内容 */}
                      <td className="px-3 py-2.5">
                        <span className="text-xs" style={{ color: `var(--foreground)` }}>
                          {alert.coreContent}
                        </span>
                      </td>

                      {/* 置信度 */}
                      <td className="px-3 py-2.5">
                        <ConfidenceBadge value={alert.confidence} />
                      </td>

                      {/* 操作 */}
                      <td className="px-3 py-2.5">
                        <button
                          className="flex items-center gap-1 text-xs px-2 py-1 rounded"
                          style={{
                            background: isSelected ? `rgba(56,189,248,0.18)` : `var(--secondary)`,
                            color: isSelected ? `var(--primary)` : `var(--foreground)`,
                            border: `1px solid ${isSelected ? `rgba(56,189,248,0.4)` : `var(--border)`}`,
                            cursor: `pointer`,
                          }}
                          onClick={(e) => { e.stopPropagation(); setSelectedAlert(isSelected ? null : alert); }}
                        >
                          <Eye size={11} />
                          查看
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 分页器 */}
          <div
            className="flex items-center justify-between px-5 py-3"
            style={{ borderTop: `1px solid var(--border)`, background: `var(--muted)`, flexShrink: 0 }}
          >
            <span className="text-xs" style={{ color: `var(--muted-foreground)` }}>
              共 {filtered.length} 条，第 {page} / {totalPages} 页
            </span>
            <div className="flex items-center gap-1">
              <button
                className="flex items-center justify-center rounded px-2 py-1 text-xs"
                style={{
                  background: page === 1 ? `var(--muted)` : `var(--secondary)`,
                  color: page === 1 ? `var(--muted-foreground)` : `var(--foreground)`,
                  border: `1px solid var(--border)`,
                  cursor: page === 1 ? `not-allowed` : `pointer`,
                  opacity: page === 1 ? 0.5 : 1,
                }}
                onClick={() => setPage(Math.max(1, page - 1))}
              >
                <ChevronLeft size={13} />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  className="flex items-center justify-center rounded text-xs"
                  style={{
                    width: 28,
                    height: 28,
                    background: p === page ? `var(--primary)` : `var(--secondary)`,
                    color: p === page ? `var(--primary-foreground)` : `var(--foreground)`,
                    border: `1px solid ${p === page ? `var(--primary)` : `var(--border)`}`,
                    cursor: `pointer`,
                    fontWeight: p === page ? 600 : 400,
                  }}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              ))}
              <button
                className="flex items-center justify-center rounded px-2 py-1 text-xs"
                style={{
                  background: page === totalPages ? `var(--muted)` : `var(--secondary)`,
                  color: page === totalPages ? `var(--muted-foreground)` : `var(--foreground)`,
                  border: `1px solid var(--border)`,
                  cursor: page === totalPages ? `not-allowed` : `pointer`,
                  opacity: page === totalPages ? 0.5 : 1,
                }}
                onClick={() => setPage(Math.min(totalPages, page + 1))}
              >
                <ChevronRight size={13} />
              </button>
            </div>
            <div className="flex items-center gap-1.5 text-xs" style={{ color: `var(--muted-foreground)` }}>
              每页
              <span
                className="px-1.5 py-0.5 rounded"
                style={{ background: `var(--secondary)`, border: `1px solid var(--border)`, color: `var(--foreground)` }}
              >
                {PAGE_SIZE}
              </span>
              条
            </div>
          </div>
        </div>

        {/* ─── 右侧详情面板 ─── */}
        <DetailPanel
          alert={selectedAlert}
          onClose={() => setSelectedAlert(null)}
        />
      </div>
    </div>
  );
}
