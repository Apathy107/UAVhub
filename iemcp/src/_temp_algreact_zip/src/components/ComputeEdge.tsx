import { useState } from "react";
import {
  Plus,
  Server,
  Trash2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Settings,
  PlayCircle,
  Zap,
  Activity,
  Heart,
} from "lucide-react";
import { toast } from "sonner";

type NodeStatus = "online" | "offline" | "high-load" | "error";

interface EdgeNode {
  id: string;
  name: string;
  sn: string;
  model: string;
  org: string;
  ip: string;
  mqttBroker: string;
  heartbeatInterval: number;
  cores: string[];
  memReserve: number;
  dockerImage: string;
  mountPath: string;
  status: NodeStatus;
  cpuLoad: number;
  memLoad: number;
  lastHeartbeat: string;
}

const EDGE_MODELS = [
  "NVIDIA Jetson Orin",
  "NVIDIA Jetson AGX Xavier",
  "华为 Atlas 500",
  "华为 Atlas 200I DK",
  "瑞芯微 RK3588",
  "自研边缘盒子",
];

const CORE_OPTIONS = ["CPU", "GPU", "NPU", "DSP"];

const STATUS_META: Record<NodeStatus, { label: string; tagClass: string; icon: React.ReactNode }> = {
  online: { label: "在线", tagClass: "tag-running", icon: <CheckCircle size={12} /> },
  offline: { label: "离线", tagClass: "tag-stopped", icon: <XCircle size={12} /> },
  "high-load": { label: "高负载", tagClass: "tag-warning", icon: <AlertTriangle size={12} /> },
  error: { label: "异常", tagClass: "tag-error", icon: <XCircle size={12} /> },
};

const MOCK_EDGES: EdgeNode[] = [
  {
    id: "e1",
    name: "华东机房-边缘盒子E1",
    sn: "JO-2024-SN-00128",
    model: "NVIDIA Jetson Orin",
    org: "华东运维部",
    ip: "192.168.1.101",
    mqttBroker: "mqtt.platform.local:1883",
    heartbeatInterval: 30,
    cores: ["CPU", "GPU"],
    memReserve: 20,
    dockerImage: "registry.example.com/algo/detect:v2.1",
    mountPath: "/data/edge/logs",
    status: "online",
    cpuLoad: 45,
    memLoad: 60,
    lastHeartbeat: "2024-12-01 14:32:18",
  },
  {
    id: "e2",
    name: "华南机房-边缘盒子E2",
    sn: "AT-2024-SN-00056",
    model: "华为 Atlas 500",
    org: "华南运维部",
    ip: "192.168.2.88",
    mqttBroker: "mqtt.platform.local:1883",
    heartbeatInterval: 30,
    cores: ["NPU"],
    memReserve: 15,
    dockerImage: "registry.example.com/algo/detect-npu:v1.8",
    mountPath: "/data/edge/logs",
    status: "high-load",
    cpuLoad: 78,
    memLoad: 89,
    lastHeartbeat: "2024-12-01 14:32:05",
  },
];

function LoadBar({ value, label }: { value: number; label: string }) {
  const color = value >= 90 ? "var(--destructive)" : value >= 70 ? "var(--warning)" : "var(--success)";
  return (
    <div>
      <div className="flex justify-between mb-1">
        <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
          {label}
        </span>
        <span className="text-xs font-mono" style={{ color }}>
          {value}%
        </span>
      </div>
      <div className="rounded-full overflow-hidden" style={{ height: 4, background: "var(--muted)" }}>
        <div style={{ width: `${value}%`, height: "100%", background: color, borderRadius: 4, transition: "width 0.3s" }} />
      </div>
    </div>
  );
}

function CoreBadge({ core, active }: { core: string; active: boolean }) {
  return (
    <span
      className="text-xs px-2 py-0.5 rounded"
      style={{
        background: active ? "var(--accent)" : "var(--muted)",
        color: active ? "var(--accent-foreground)" : "var(--muted-foreground)",
        border: `1px solid ${active ? "var(--primary)" : "var(--border)"}`,
      }}
    >
      {core}
    </span>
  );
}

function NodeCard({
  node,
  onDelete,
  onTest,
}: {
  node: EdgeNode;
  onDelete: (id: string) => void;
  onTest: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const meta = STATUS_META[node.status];

  return (
    <div className="card-tech mb-3">
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ borderBottom: expanded ? "1px solid var(--border)" : "none" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center rounded-lg"
            style={{ width: 38, height: 38, background: "var(--muted)", flexShrink: 0 }}
          >
            <Server size={18} style={{ color: "var(--warning)" }} />
          </div>
          <div>
            <div className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
              {node.name}
            </div>
            <div className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
              {node.model} · SN: {node.sn} · {node.ip}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${meta.tagClass}`}>
            {meta.icon}
            {meta.label}
          </span>
          <div className="flex items-center gap-1.5" style={{ minWidth: 100 }}>
            <Heart size={11} style={{ color: "var(--success)" }} />
            <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
              {node.lastHeartbeat.slice(11)}
            </span>
          </div>
          <button onClick={() => onTest(node.id)} className="btn-secondary text-xs px-2 py-1 flex items-center gap-1">
            <PlayCircle size={12} />
            测试
          </button>
          <button onClick={() => setExpanded((p) => !p)} className="btn-secondary text-xs px-2 py-1 flex items-center gap-1">
            <Settings size={12} />
            {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
          <button onClick={() => onDelete(node.id)} className="btn-danger text-xs px-2 py-1">
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 py-3 flex gap-6 flex-wrap">
          {/* 负载 */}
          <div style={{ minWidth: 180 }}>
            <div className="text-xs font-medium mb-2" style={{ color: "var(--accent-foreground)" }}>
              实时负载
            </div>
            <div className="flex flex-col gap-2">
              <LoadBar value={node.cpuLoad} label="CPU 使用率" />
              <LoadBar value={node.memLoad} label="内存占用" />
            </div>
          </div>

          {/* 算力核心 */}
          <div style={{ minWidth: 180 }}>
            <div className="text-xs font-medium mb-2" style={{ color: "var(--accent-foreground)" }}>
              算力核心
            </div>
            <div className="flex gap-2 flex-wrap">
              {CORE_OPTIONS.map((c) => (
                <CoreBadge key={c} core={c} active={node.cores.includes(c)} />
              ))}
            </div>
            <div className="mt-2 text-xs" style={{ color: "var(--muted-foreground)" }}>
              系统预留内存：{node.memReserve}%
            </div>
          </div>

          {/* 网络通信 */}
          <div style={{ minWidth: 200 }}>
            <div className="text-xs font-medium mb-2" style={{ color: "var(--accent-foreground)" }}>
              网络通信
            </div>
            <div className="flex flex-col gap-1">
              <InfoRow label="设备IP" value={node.ip} />
              <InfoRow label="MQTT Broker" value={node.mqttBroker} />
              <InfoRow label="心跳间隔" value={`${node.heartbeatInterval}s`} />
              <InfoRow label="所属组织" value={node.org} />
            </div>
          </div>

          {/* 算法容器 */}
          <div style={{ minWidth: 220 }}>
            <div className="text-xs font-medium mb-2" style={{ color: "var(--accent-foreground)" }}>
              算法容器
            </div>
            <div className="flex flex-col gap-1">
              <InfoRow label="镜像地址" value={node.dockerImage} />
              <InfoRow label="挂载路径" value={node.mountPath} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-xs" style={{ color: "var(--muted-foreground)", minWidth: 72, flexShrink: 0 }}>
        {label}
      </span>
      <span className="text-xs font-mono break-all" style={{ color: "var(--foreground)" }}>
        {value}
      </span>
    </div>
  );
}

function AddEdgeForm({ onClose, onAdd }: { onClose: () => void; onAdd: (node: EdgeNode) => void }) {
  const [form, setForm] = useState({
    name: "",
    sn: "",
    model: "NVIDIA Jetson Orin",
    org: "",
    ip: "",
    mqttBroker: "mqtt.platform.local:1883",
    heartbeatInterval: 30,
    cores: ["CPU", "GPU"] as string[],
    memReserve: 20,
    dockerImage: "",
    mountPath: "/data/edge/logs",
  });

  const set = (k: string, v: string | number | string[]) => setForm((p) => ({ ...p, [k]: v }));

  const toggleCore = (core: string) => {
    set("cores", form.cores.includes(core) ? form.cores.filter((c) => c !== core) : [...form.cores, core]);
  };

  const handleSubmit = () => {
    if (!form.name || !form.sn || !form.ip) {
      toast.error("请填写设备名称、SN码和IP地址");
      return;
    }
    const newNode: EdgeNode = {
      ...form,
      id: `e${Date.now()}`,
      status: "offline",
      cpuLoad: 0,
      memLoad: 0,
      lastHeartbeat: "-",
    };
    onAdd(newNode);
    toast.success(`边缘设备「${form.name}」已注册，等待心跳连接…`);
    onClose();
  };

  return (
    <div className="card-tech p-5 mb-4" style={{ borderColor: "var(--warning)", boxShadow: "0 0 12px rgba(245,158,11,0.08)" }}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
          新增边缘设备
        </span>
        <button onClick={onClose} className="btn-secondary text-xs px-2 py-1">
          取消
        </button>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-3">
        {/* 设备身份 */}
        <FormSection title="设备身份绑定">
          <FormField label="设备名称 *">
            <input className="input-tech w-full" placeholder="例如：华东机房-边缘盒子E3" value={form.name} onChange={(e) => set("name", e.target.value)} />
          </FormField>
          <FormField label="设备SN码 *">
            <input className="input-tech w-full" placeholder="扫描或手动输入SN码" value={form.sn} onChange={(e) => set("sn", e.target.value)} />
          </FormField>
          <FormField label="设备型号">
            <select className="input-tech w-full" value={form.model} onChange={(e) => set("model", e.target.value)}>
              {EDGE_MODELS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </FormField>
          <FormField label="所属组织">
            <input className="input-tech w-full" placeholder="例如：华东运维部" value={form.org} onChange={(e) => set("org", e.target.value)} />
          </FormField>
        </FormSection>

        {/* 网络通信 */}
        <FormSection title="网络通信配置">
          <FormField label="IP地址 *">
            <input className="input-tech w-full" placeholder="例如：192.168.1.100" value={form.ip} onChange={(e) => set("ip", e.target.value)} />
          </FormField>
          <FormField label="MQTT Broker">
            <input className="input-tech w-full" value={form.mqttBroker} onChange={(e) => set("mqttBroker", e.target.value)} />
          </FormField>
          <FormField label={`心跳间隔 (${form.heartbeatInterval}s)`}>
            <input className="slider-track w-full" type="range" min={10} max={120} step={5} value={form.heartbeatInterval} onChange={(e) => set("heartbeatInterval", Number(e.target.value))} />
          </FormField>
        </FormSection>

        {/* 算力分配 */}
        <FormSection title="算力分配配置">
          <FormField label="启用核心">
            <div className="flex gap-2 flex-wrap">
              {CORE_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCore(c)}
                  className="text-xs px-2.5 py-1 rounded transition-all"
                  style={{
                    background: form.cores.includes(c) ? "var(--accent)" : "var(--muted)",
                    color: form.cores.includes(c) ? "var(--accent-foreground)" : "var(--muted-foreground)",
                    border: `1px solid ${form.cores.includes(c) ? "var(--primary)" : "var(--border)"}`,
                    cursor: "pointer",
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          </FormField>
          <FormField label={`系统内存预留 (${form.memReserve}%)`}>
            <input className="slider-track w-full" type="range" min={5} max={50} step={5} value={form.memReserve} onChange={(e) => set("memReserve", Number(e.target.value))} />
          </FormField>
        </FormSection>

        {/* 算法容器 */}
        <FormSection title="算法容器配置">
          <FormField label="Docker镜像">
            <input className="input-tech w-full" placeholder="registry.example.com/algo/detect:v1.0" value={form.dockerImage} onChange={(e) => set("dockerImage", e.target.value)} />
          </FormField>
          <FormField label="挂载路径">
            <input className="input-tech w-full" value={form.mountPath} onChange={(e) => set("mountPath", e.target.value)} />
          </FormField>
        </FormSection>
      </div>

      <div className="flex items-center justify-end gap-3 mt-4 pt-4 section-divider">
        <button onClick={onClose} className="btn-secondary">取消</button>
        <button onClick={handleSubmit} className="btn-primary flex items-center gap-1.5">
          <Zap size={14} />
          注册设备
        </button>
      </div>
    </div>
  );
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ minWidth: 220, flex: "1 1 220px" }}>
      <div className="text-xs font-medium mb-2 pb-1 section-divider" style={{ color: "var(--accent-foreground)" }}>
        {title}
      </div>
      <div data-px-slot className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>{label}</label>
      <div data-px-slot>{children}</div>
    </div>
  );
}

export default function ComputeEdge() {
  const [nodes, setNodes] = useState<EdgeNode[]>(MOCK_EDGES);
  const [showAdd, setShowAdd] = useState(false);

  const handleDelete = (id: string) => {
    setNodes((p) => p.filter((n) => n.id !== id));
    toast.success("边缘设备已移除");
  };

  const handleTest = (id: string) => {
    const node = nodes.find((n) => n.id === id);
    toast.info(`正在 Ping 设备「${node?.name}」(${node?.ip})…`);
    setTimeout(() => {
      toast.success(`设备「${node?.name}」心跳正常，RTT 12ms`);
    }, 1600);
  };

  return (
    <div data-cmp="ComputeEdge">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center rounded-lg" style={{ width: 36, height: 36, background: "var(--muted)" }}>
            <Server size={18} style={{ color: "var(--warning)" }} />
          </div>
          <div>
            <div className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>边缘算力接入配置</div>
            <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>管理靠近无人机侧的边缘计算盒子，实现低延迟实时分析</div>
          </div>
        </div>
        <button onClick={() => setShowAdd((p) => !p)} className="btn-primary flex items-center gap-1.5">
          <Plus size={14} />
          新增设备
        </button>
      </div>

      <div className="flex items-center gap-2 px-4 py-2 rounded mb-4 text-xs" style={{ background: "var(--muted)", color: "var(--muted-foreground)", borderLeft: "3px solid var(--warning)" }}>
        <Activity size={13} style={{ color: "var(--warning)", flexShrink: 0 }} />
        <span>数据流：无人机图传将视频流推送至边缘盒子 → 本地解码推理 → 结果通过 MQTT/HTTP 实时上报平台</span>
      </div>

      {showAdd && <AddEdgeForm onClose={() => setShowAdd(false)} onAdd={(n) => setNodes((p) => [n, ...p])} />}

      {nodes.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg py-16" style={{ border: "1px dashed var(--border)", color: "var(--muted-foreground)" }}>
          <Server size={32} style={{ opacity: 0.3 }} />
          <p className="mt-3 text-sm">暂无边缘算力设备，点击「新增设备」添加</p>
        </div>
      ) : (
        nodes.map((node) => (
          <NodeCard key={node.id} node={node} onDelete={handleDelete} onTest={handleTest} />
        ))
      )}
    </div>
  );
}
