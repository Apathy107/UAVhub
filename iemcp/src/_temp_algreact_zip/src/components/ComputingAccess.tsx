import { useState } from "react";
import { Cloud, Server, Cpu, Database } from "lucide-react";
import ComputeCloud from "./ComputeCloud";
import ComputeEdge from "./ComputeEdge";
import ComputeOnboard from "./ComputeOnboard";
import AlgoResourcePool from "./AlgoResourcePool";

type TabKey = "algo-pool" | "cloud" | "edge" | "onboard";

interface TabMeta {
  key: TabKey;
  label: string;
  Icon: React.FC<{ size?: number; className?: string }>;
  accentColor: string;
  desc: string;
}

const TABS: TabMeta[] = [
  {
    key: "algo-pool",
    label: "算法包",
    Icon: Database,
    accentColor: "var(--accent-foreground)",
    desc: "可用算法包目录与下发管理",
  },
  {
    key: "cloud",
    label: "云端算力",
    Icon: Cloud,
    accentColor: "var(--primary)",
    desc: "高性能 GPU 集群",
  },
  {
    key: "edge",
    label: "边缘算力",
    Icon: Server,
    accentColor: "var(--warning)",
    desc: "边缘计算盒子",
  },
  {
    key: "onboard",
    label: "机载算力",
    Icon: Cpu,
    accentColor: "var(--info)",
    desc: "机身集成芯片",
  },
];

function TabBar({
  active,
  onChange,
}: {
  active: TabKey;
  onChange: (t: TabKey) => void;
}) {
  return (
    <div
      className="flex items-center p-1 rounded-xl mb-5"
      style={{ background: "var(--muted)", gap: 2 }}
    >
      {TABS.map(({ key, label, Icon, accentColor }) => {
        const isActive = active === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className="relative flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-xs flex-1 justify-center overflow-hidden"
            style={{
              background: isActive ? "var(--card)" : "transparent",
              color: isActive ? "var(--foreground)" : "var(--muted-foreground)",
              border: isActive ? `1px solid var(--border)` : "1px solid transparent",
              boxShadow: isActive ? `0 2px 8px rgba(0,0,0,0.35), 0 0 0 1px ${accentColor}22` : "none",
              cursor: "pointer",
              fontWeight: isActive ? 600 : 400,
              whiteSpace: "nowrap",
              transition: "all 0.2s",
            }}
          >
            {isActive && (
              <span
                style={{
                  position: "absolute",
                  top: 0,
                  left: "20%",
                  right: "20%",
                  height: 2,
                  background: accentColor,
                  borderRadius: "0 0 2px 2px",
                  opacity: 0.9,
                }}
              />
            )}
            <span
              style={{
                color: isActive ? accentColor : "inherit",
                flexShrink: 0,
                display: "inline-flex",
                transition: "color 0.2s",
              }}
            >
              <Icon size={13} />
            </span>
            <span className="hidden sm:inline">{label}</span>
            <span className="inline sm:hidden">{label.slice(0, 2)}</span>
          </button>
        );
      })}
    </div>
  );
}

function StatusSummaryBar() {
  const stats = [
    {
      label: "云端节点",
      online: 1,
      total: 2,
      color: "var(--primary)",
      icon: "☁",
    },
    {
      label: "边缘节点",
      online: 1,
      total: 2,
      color: "var(--warning)",
      icon: "⬡",
    },
    {
      label: "机载模块",
      online: 1,
      total: 2,
      color: "var(--info)",
      icon: "◎",
    },
    {
      label: "累计分析帧",
      value: "2.4M",
      color: "var(--success)",
      icon: "▣",
    },
    {
      label: "今日调度次数",
      value: "7",
      color: "var(--muted-foreground)",
      icon: "⇄",
    },
    {
      label: "平均推理延迟",
      value: "84ms",
      color: "var(--success)",
      icon: "◷",
    },
  ];

  return (
    <div
      className="flex items-center rounded-xl overflow-hidden mb-5"
      style={{
        border: "1px solid var(--border)",
        background: "var(--card)",
      }}
    >
      {stats.map((s, i) => (
        <div
          key={s.label}
          className="flex flex-col items-center flex-1 py-3 px-2 transition-colors"
          style={{
            borderRight: i < stats.length - 1 ? "1px solid var(--border)" : "none",
          }}
        >
          <span
            className="text-base font-bold font-mono"
            style={{ color: s.color, letterSpacing: "0.02em" }}
          >
            {"value" in s ? s.value : `${s.online}/${s.total}`}
          </span>
          <span
            className="text-xs mt-0.5"
            style={{ color: "var(--muted-foreground)" }}
          >
            {s.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function ComputingAccess() {
  const [activeTab, setActiveTab] = useState<TabKey>("algo-pool");

  const activeTabMeta = TABS.find((t) => t.key === activeTab)!;

  return (
    <div data-cmp="ComputingAccess" className="flex flex-col h-full">
      {/* 状态概览条 */}
      <StatusSummaryBar />

      {/* Tab 导航 */}
      <TabBar active={activeTab} onChange={setActiveTab} />

      {/* 当前 Tab 标题提示 */}
      <div
        className="flex items-center gap-2 mb-4 px-3 py-2 rounded-lg"
        style={{
          background: "var(--muted)",
          borderLeft: `3px solid ${activeTabMeta.accentColor}`,
        }}
      >
        <span style={{ color: activeTabMeta.accentColor, display: "inline-flex" }}>
          <activeTabMeta.Icon size={14} />
        </span>
        <span className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
          {activeTabMeta.label}
        </span>
        <span
          className="text-xs"
          style={{ color: "var(--muted-foreground)" }}
        >
          — {activeTabMeta.desc}
        </span>
      </div>

      {/* 内容区 */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        {activeTab === "algo-pool" && <AlgoResourcePool />}
        {activeTab === "cloud" && <ComputeCloud />}
        {activeTab === "edge" && <ComputeEdge />}
        {activeTab === "onboard" && <ComputeOnboard />}
      </div>
    </div>
  );
}
