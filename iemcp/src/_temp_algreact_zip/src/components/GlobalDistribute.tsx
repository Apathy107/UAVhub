import { useState } from "react";
import {
  Globe,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
  Send,
  ChevronDown,
  ChevronRight,
  Building2,
  Server,
} from "lucide-react";
import { toast } from "sonner";

interface OrgNode {
  id: string;
  name: string;
  type: "org" | "region" | "site";
  children?: OrgNode[];
  deviceCount: number;
  syncStatus: "synced" | "pending" | "failed" | "partial";
  lastSync: string;
}

interface DistributeTask {
  id: string;
  algoName: string;
  version: string;
  targetOrg: string;
  status: "success" | "running" | "failed";
  progress: number;
  total: number;
  startedAt: string;
}

const orgTree: OrgNode[] = [
  {
    id: "org-001",
    name: "总集团",
    type: "org",
    deviceCount: 128,
    syncStatus: "synced",
    lastSync: "10分钟前",
    children: [
      {
        id: "org-002",
        name: "华东区域",
        type: "region",
        deviceCount: 56,
        syncStatus: "synced",
        lastSync: "8分钟前",
        children: [
          { id: "site-001", name: "上海建工A项目", type: "site", deviceCount: 18, syncStatus: "synced", lastSync: "5分钟前" },
          { id: "site-002", name: "杭州高速K12", type: "site", deviceCount: 22, syncStatus: "partial", lastSync: "20分钟前" },
          { id: "site-003", name: "宁波仓储中心", type: "site", deviceCount: 16, syncStatus: "failed", lastSync: "2小时前" },
        ],
      },
      {
        id: "org-003",
        name: "华南区域",
        type: "region",
        deviceCount: 44,
        syncStatus: "partial",
        lastSync: "30分钟前",
        children: [
          { id: "site-004", name: "广州CBD监控点", type: "site", deviceCount: 30, syncStatus: "synced", lastSync: "15分钟前" },
          { id: "site-005", name: "韶关林业防火站", type: "site", deviceCount: 14, syncStatus: "pending", lastSync: "待同步" },
        ],
      },
      {
        id: "org-004",
        name: "华北区域",
        type: "region",
        deviceCount: 28,
        syncStatus: "synced",
        lastSync: "12分钟前",
        children: [
          { id: "site-006", name: "北京施工C区", type: "site", deviceCount: 28, syncStatus: "synced", lastSync: "10分钟前" },
        ],
      },
    ],
  },
];

const distributeTasks: DistributeTask[] = [
  {
    id: "task-001",
    algoName: "安全帽检测",
    version: "v3.2.1",
    targetOrg: "华东区域",
    status: "success",
    progress: 56,
    total: 56,
    startedAt: "2024-06-10 14:30",
  },
  {
    id: "task-002",
    algoName: "烟火识别",
    version: "v2.5.0",
    targetOrg: "华南区域",
    status: "running",
    progress: 22,
    total: 44,
    startedAt: "2024-06-10 16:00",
  },
  {
    id: "task-003",
    algoName: "车辆违规检测",
    version: "v2.4.0",
    targetOrg: "华北区域",
    status: "failed",
    progress: 10,
    total: 28,
    startedAt: "2024-06-09 09:00",
  },
];

const syncStatusConfig = {
  synced: { label: "已同步", className: "tag-running", icon: <CheckCircle size={11} /> },
  pending: { label: "待同步", className: "tag-warning", icon: <Clock size={11} /> },
  failed: { label: "同步失败", className: "tag-error", icon: <XCircle size={11} /> },
  partial: { label: "部分同步", className: "tag-warning", icon: <RefreshCw size={11} /> },
};

const taskStatusConfig = {
  success: { label: "成功", className: "tag-running" },
  running: { label: "进行中", className: "tag-warning" },
  failed: { label: "失败", className: "tag-error" },
};

function OrgTreeNode({ node, depth = 0 }: { node: OrgNode; depth?: number }) {
  const [expanded, setExpanded] = useState(depth < 2);
  const sc = syncStatusConfig[node.syncStatus];
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div>
      <div
        className="flex items-center gap-2 py-2 px-2 rounded cursor-pointer transition-all hover:bg-accent"
        style={{ paddingLeft: 8 + depth * 20 }}
        onClick={() => setExpanded(!expanded)}
      >
        <span style={{ color: "var(--muted-foreground)", width: 14, flexShrink: 0 }}>
          {hasChildren ? (
            expanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />
          ) : (
            <div style={{ width: 13 }} />
          )}
        </span>
        {node.type === "org" ? (
          <Globe size={13} style={{ color: "var(--primary)", flexShrink: 0 }} />
        ) : node.type === "region" ? (
          <Building2 size={13} style={{ color: "var(--warning)", flexShrink: 0 }} />
        ) : (
          <Server size={13} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
        )}
        <span className="flex-1 text-sm" style={{ color: "var(--foreground)" }}>
          {node.name}
        </span>
        <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
          {node.deviceCount}台
        </span>
        <span className={`inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full ${sc.className}`}>
          {sc.icon}
          {sc.label}
        </span>
        <button
          className="flex items-center justify-center rounded p-1"
          style={{
            background: "rgba(56,189,248,0.1)",
            border: "1px solid rgba(56,189,248,0.2)",
            color: "var(--primary)",
            cursor: "pointer",
          }}
          onClick={(e) => {
            e.stopPropagation();
            toast.success(`已触发 ${node.name} 全量同步`);
          }}
          title="触发同步"
        >
          <RefreshCw size={11} />
        </button>
      </div>
      {expanded && hasChildren && node.children?.map((child) => (
        <OrgTreeNode key={child.id} node={child} depth={depth + 1} />
      ))}
    </div>
  );
}

export default function GlobalDistribute() {
  const [activeTab, setActiveTab] = useState<"tree" | "tasks">("tree");

  return (
    <div data-cmp="GlobalDistribute" className="flex flex-col h-full">
      {/* 标签页 */}
      <div
        className="flex items-center gap-0 mb-5"
        style={{ borderBottom: "1px solid var(--border)", paddingBottom: 0 }}
      >
        {[
          { key: "tree", label: "组织同步树", icon: <Globe size={14} /> },
          { key: "tasks", label: "分发任务记录", icon: <Send size={14} /> },
        ].map((tab) => (
          <button
            key={tab.key}
            className="flex items-center gap-2 px-4 py-2.5 text-sm transition-all"
            style={{
              background: "none",
              border: "none",
              borderBottom: `2px solid ${activeTab === tab.key ? "var(--primary)" : "transparent"}`,
              color: activeTab === tab.key ? "var(--primary)" : "var(--muted-foreground)",
              cursor: "pointer",
              marginBottom: -1,
            }}
            onClick={() => setActiveTab(tab.key as "tree" | "tasks")}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
        <div className="ml-auto pb-1">
          <button
            className="flex items-center gap-1.5 btn-primary"
            onClick={() => toast.success("已触发全局一键同步")}
          >
            <Send size={13} />
            一键全量分发
          </button>
        </div>
      </div>

      {activeTab === "tree" && (
        <div className="flex gap-5 flex-1 overflow-auto">
          {/* 组织树 */}
          <div
            className="flex-1 rounded-lg overflow-hidden"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div
              className="px-4 py-3 text-xs font-medium"
              style={{ color: "var(--muted-foreground)", borderBottom: "1px solid var(--border)" }}
            >
              全局算法分发状态树
            </div>
            <div className="p-3 overflow-y-auto" style={{ maxHeight: 480 }}>
              {orgTree.map((node) => (
                <OrgTreeNode key={node.id} node={node} depth={0} />
              ))}
            </div>
          </div>

          {/* 统计面板 */}
          <div className="flex flex-col gap-4" style={{ width: 220 }}>
            {[
              { label: "总设备数", value: "128", sub: "全局在线" },
              { label: "已同步", value: "98", sub: "76.6%" },
              { label: "待同步", value: "14", sub: "需处理" },
              { label: "同步失败", value: "16", sub: "需重试" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg px-4 py-3"
                style={{ background: "var(--card)", border: "1px solid var(--border)" }}
              >
                <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                  {stat.label}
                </div>
                <div className="text-2xl font-bold mt-1" style={{ color: "var(--foreground)" }}>
                  {stat.value}
                </div>
                <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                  {stat.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "tasks" && (
        <div className="flex-1 overflow-y-auto">
          <div className="rounded overflow-hidden" style={{ border: "1px solid var(--border)" }}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "var(--muted)", borderBottom: "1px solid var(--border)" }}>
                  {["算法名称", "版本", "目标组织", "分发状态", "进度", "开始时间", "操作"].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-xs font-medium"
                      style={{ color: "var(--muted-foreground)" }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {distributeTasks.map((task, idx) => {
                  const sc = taskStatusConfig[task.status];
                  const pct = Math.round((task.progress / task.total) * 100);
                  return (
                    <tr
                      key={task.id}
                      style={{
                        background: idx % 2 === 0 ? "var(--card)" : "var(--muted)",
                        borderBottom: "1px solid var(--border)",
                      }}
                    >
                      <td className="px-4 py-3">
                        <span className="font-medium" style={{ color: "var(--foreground)" }}>
                          {task.algoName}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <code className="text-xs" style={{ color: "var(--primary)", fontFamily: "monospace" }}>
                          {task.version}
                        </code>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs" style={{ color: "var(--foreground)" }}>
                          {task.targetOrg}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${sc.className}`}>
                          {sc.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div
                            className="rounded-full overflow-hidden"
                            style={{ width: 100, height: 6, background: "var(--muted)" }}
                          >
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${pct}%`,
                                background:
                                  task.status === "success"
                                    ? "var(--success)"
                                    : task.status === "failed"
                                    ? "var(--destructive)"
                                    : "var(--primary)",
                              }}
                            />
                          </div>
                          <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                            {task.progress}/{task.total}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                          {task.startedAt}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {task.status === "failed" && (
                          <button
                            className="flex items-center gap-1 text-xs py-1 px-2 rounded"
                            style={{
                              background: "rgba(56,189,248,0.1)",
                              color: "var(--primary)",
                              border: "1px solid rgba(56,189,248,0.25)",
                              cursor: "pointer",
                            }}
                            onClick={() => toast.success(`任务 ${task.id} 已重新触发`)}
                          >
                            <RefreshCw size={11} />
                            重试
                          </button>
                        )}
                        {task.status !== "failed" && (
                          <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
