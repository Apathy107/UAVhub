import { useState, useEffect } from "react";
import { Wifi, WifiOff, AlertTriangle, Cloud, Server, Cpu, Plane } from "lucide-react";

type NodeStatus = "online" | "offline" | "high-load" | "error";

interface TopoNode {
  id: string;
  label: string;
  sublabel: string;
  type: "drone" | "edge" | "cloud" | "onboard";
  status: NodeStatus;
  x: number;
  y: number;
}

interface TopoLink {
  from: string;
  to: string;
  active: boolean;
  label: string;
}

const STATUS_CONFIG: Record<NodeStatus, { color: string; label: string; glow: string }> = {
  online: { color: "var(--success)", label: "在线", glow: "glow-success" },
  offline: { color: "var(--muted-foreground)", label: "离线", glow: "" },
  "high-load": { color: "var(--warning)", label: "高负载", glow: "" },
  error: { color: "var(--destructive)", label: "异常", glow: "" },
};

const NODES: TopoNode[] = [
  { id: "drone1", label: "无人机 #UAV-01", sublabel: "M300 RTK", type: "drone", status: "online", x: 80, y: 200 },
  { id: "drone2", label: "无人机 #UAV-02", sublabel: "Mavic 3E", type: "drone", status: "online", x: 80, y: 360 },
  { id: "onboard1", label: "机载算力 M1", sublabel: "DJI Manifold 2", type: "onboard", status: "online", x: 260, y: 200 },
  { id: "edge1", label: "边缘盒子 E1", sublabel: "Jetson Orin · 华东机房", type: "edge", status: "online", x: 450, y: 140 },
  { id: "edge2", label: "边缘盒子 E2", sublabel: "Atlas 500 · 华南机房", type: "edge", status: "high-load", x: 450, y: 320 },
  { id: "cloud1", label: "云端集群 C1", sublabel: "阿里云华东 · A10 ×4", type: "cloud", status: "online", x: 660, y: 200 },
  { id: "cloud2", label: "云端集群 C2", sublabel: "私有云 · Tesla V100 ×8", type: "cloud", status: "error", x: 660, y: 360 },
];

const LINKS: TopoLink[] = [
  { from: "drone1", to: "onboard1", active: true, label: "实时推理" },
  { from: "onboard1", to: "edge1", active: true, label: "结果上报" },
  { from: "drone2", to: "edge2", active: true, label: "RTSP推流" },
  { from: "edge1", to: "cloud1", active: true, label: "溢出转发" },
  { from: "edge2", to: "cloud1", active: true, label: "故障转移" },
  { from: "edge2", to: "cloud2", active: false, label: "离线" },
];

function getNodeCenter(node: TopoNode) {
  return { cx: node.x + 48, cy: node.y + 32 };
}

function StatusDot({ status }: { status: NodeStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className="inline-block rounded-full"
      style={{
        width: 7,
        height: 7,
        background: cfg.color,
        boxShadow: status === "online" ? `0 0 6px ${cfg.color}` : "none",
        flexShrink: 0,
      }}
    />
  );
}

function NodeIcon({ type, size = 20 }: { type: TopoNode["type"]; size?: number }) {
  if (type === "drone") return <Plane size={size} />;
  if (type === "onboard") return <Cpu size={size} />;
  if (type === "edge") return <Server size={size} />;
  return <Cloud size={size} />;
}

export default function ComputeTopology({ compact = false }: { compact?: boolean }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((p) => p + 1), 1800);
    return () => clearInterval(t);
  }, []);

  const svgW = 820;
  const svgH = 520;

  return (
    <div data-cmp="ComputeTopology" className="card-tech p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <span className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
            算力拓扑视图
          </span>
          <span className="ml-2 text-xs" style={{ color: "var(--muted-foreground)" }}>
            实时连接状态可视化
          </span>
        </div>
        {/* 图例 */}
        <div className="flex items-center gap-4">
          {(["online", "offline", "high-load", "error"] as NodeStatus[]).map((s) => (
            <div key={s} className="flex items-center gap-1.5">
              <StatusDot status={s} />
              <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                {STATUS_CONFIG[s].label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <svg
          width={svgW}
          height={svgH}
          viewBox={`0 0 ${svgW} ${svgH}`}
          style={{ display: "block", minWidth: svgW }}
        >
          {/* 层级标签 */}
          {[
            { x: 56, label: "无人机层" },
            { x: 236, label: "机载层" },
            { x: 418, label: "边缘层" },
            { x: 624, label: "云端层" },
          ].map((col) => (
            <text
              key={col.label}
              x={col.x + 48}
              y={30}
              textAnchor="middle"
              fontSize={11}
              fill="var(--muted-foreground)"
              fontFamily="var(--fontSans)"
            >
              {col.label}
            </text>
          ))}

          {/* 连接线 */}
          {LINKS.map((link, i) => {
            const fromNode = NODES.find((n) => n.id === link.from)!;
            const toNode = NODES.find((n) => n.id === link.to)!;
            const { cx: x1, cy: y1 } = getNodeCenter(fromNode);
            const { cx: x2, cy: y2 } = getNodeCenter(toNode);
            const mx = (x1 + x2) / 2;
            const active = link.active;
            const dashOffset = active ? -(tick * 8) % 32 : 0;
            return (
              <g key={i}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={active ? "var(--primary)" : "var(--border)"}
                  strokeWidth={active ? 1.5 : 1}
                  strokeDasharray={active ? "8 4" : "4 4"}
                  strokeDashoffset={dashOffset}
                  opacity={active ? 0.6 : 0.3}
                />
                <text
                  x={mx}
                  y={(y1 + y2) / 2 - 6}
                  textAnchor="middle"
                  fontSize={10}
                  fill={active ? "var(--accent-foreground)" : "var(--muted-foreground)"}
                  fontFamily="var(--fontSans)"
                  opacity={0.8}
                >
                  {link.label}
                </text>
              </g>
            );
          })}

          {/* 节点 */}
          {NODES.map((node) => {
            const cfg = STATUS_CONFIG[node.status];
            const isActive = node.status === "online" || node.status === "high-load";
            return (
              <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                {/* 节点背景框 */}
                <rect
                  x={0}
                  y={0}
                  width={96}
                  height={64}
                  rx={8}
                  fill="var(--card)"
                  stroke={isActive ? cfg.color : "var(--border)"}
                  strokeWidth={isActive ? 1.5 : 1}
                  opacity={isActive ? 1 : 0.6}
                />
                {/* 图标背景 */}
                <rect
                  x={4}
                  y={8}
                  width={30}
                  height={30}
                  rx={6}
                  fill="var(--muted)"
                  opacity={0.8}
                />
                {/* 状态色角标 */}
                <circle cx={86} cy={10} r={5} fill={cfg.color} opacity={0.9} />
                {/* 标签文字 */}
                <text
                  x={40}
                  y={22}
                  fontSize={10}
                  fill="var(--foreground)"
                  fontFamily="var(--fontSans)"
                  fontWeight={600}
                >
                  {node.label.slice(0, 8)}
                </text>
                <text
                  x={40}
                  y={34}
                  fontSize={9}
                  fill="var(--muted-foreground)"
                  fontFamily="var(--fontSans)"
                >
                  {node.sublabel.slice(0, 10)}
                </text>
                <text
                  x={40}
                  y={55}
                  fontSize={9}
                  fill={cfg.color}
                  fontFamily="var(--fontSans)"
                >
                  ● {cfg.label}
                </text>
                {/* SVG图标占位符用文字替代 */}
                <text
                  x={19}
                  y={27}
                  textAnchor="middle"
                  fontSize={13}
                  fill={cfg.color}
                  fontFamily="var(--fontSans)"
                >
                  {node.type === "drone" ? "✈" : node.type === "onboard" ? "⬡" : node.type === "edge" ? "▣" : "☁"}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* 底部统计 */}
      <div className="flex items-center gap-6 mt-3 pt-3 section-divider">
        <StatItem label="接入无人机" value="2" color="var(--primary)" />
        <StatItem label="机载算力节点" value="1" color="var(--info)" />
        <StatItem label="边缘算力节点" value="2" color="var(--warning)" />
        <StatItem label="云端算力节点" value="2" color="var(--success)" />
        <div className="ml-auto flex items-center gap-1.5">
          <Wifi size={13} style={{ color: "var(--success)" }} />
          <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
            拓扑自动刷新中
          </span>
        </div>
      </div>
    </div>
  );
}

function StatItem({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-bold" style={{ color }}>
        {value}
      </span>
      <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
        {label}
      </span>
    </div>
  );
}
