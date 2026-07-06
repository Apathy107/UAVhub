import { useState } from "react";
import {
  Plus,
  Cloud,
  Wifi,
  WifiOff,
  AlertTriangle,
  Zap,
  Trash2,
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
  Activity,
  Settings,
  PlayCircle,
} from "lucide-react";
import { toast } from "sonner";

type NodeStatus = "online" | "offline" | "high-load" | "error";
type AuthType = "none" | "basic" | "apikey" | "token";
type Protocol = "RTSP" | "HTTP" | "HTTPS" | "gRPC";
type ScaleMode = "manual" | "auto";

interface CloudNode {
  id: string;
  name: string;
  provider: string;
  region: string;
  protocol: Protocol;
  host: string;
  port: string;
  apiPath: string;
  authType: AuthType;
  credential: string;
  maxConcurrent: number;
  gpuModel: string;
  vram: string;
  scaleMode: ScaleMode;
  instanceCount: number;
  cpuThreshold: number;
  gpuThreshold: number;
  status: NodeStatus;
  load: number;
}

const PROVIDERS = ["阿里云", "AWS", "腾讯云", "华为云", "私有云"];
const REGIONS = ["华东（上海）", "华北（北京）", "华南（广州）", "美国东部", "欧洲（法兰克福）"];
const PROTOCOLS: Protocol[] = ["RTSP", "HTTP", "HTTPS", "gRPC"];
const AUTH_TYPES: { value: AuthType; label: string }[] = [
  { value: "none", label: "无鉴权" },
  { value: "basic", label: "Basic Auth" },
  { value: "apikey", label: "API Key" },
  { value: "token", label: "Token" },
];
const GPU_MODELS = ["NVIDIA A10 24GB", "NVIDIA A100 80GB", "NVIDIA V100 32GB", "NVIDIA T4 16GB", "NVIDIA 3090 24GB"];

const STATUS_META: Record<NodeStatus, { label: string; tagClass: string; icon: React.ReactNode }> = {
  online: { label: "在线", tagClass: "tag-running", icon: <CheckCircle size={12} /> },
  offline: { label: "离线", tagClass: "tag-stopped", icon: <XCircle size={12} /> },
  "high-load": { label: "高负载", tagClass: "tag-warning", icon: <AlertTriangle size={12} /> },
  error: { label: "异常", tagClass: "tag-error", icon: <XCircle size={12} /> },
};

const MOCK_NODES: CloudNode[] = [
  {
    id: "c1",
    name: "华东区-阿里云-GPU集群01",
    provider: "阿里云",
    region: "华东（上海）",
    protocol: "gRPC",
    host: "inference.aliyun.example.com",
    port: "8443",
    apiPath: "/api/v1/inference",
    authType: "apikey",
    credential: "sk-**********************8f2a",
    maxConcurrent: 48,
    gpuModel: "NVIDIA A10 24GB",
    vram: "24GB",
    scaleMode: "auto",
    instanceCount: 4,
    cpuThreshold: 80,
    gpuThreshold: 85,
    status: "online",
    load: 42,
  },
  {
    id: "c2",
    name: "华南区-私有云-推理服务02",
    provider: "私有云",
    region: "华南（广州）",
    protocol: "HTTP",
    host: "192.168.10.100",
    port: "8080",
    apiPath: "/infer/v2/detect",
    authType: "basic",
    credential: "admin:****",
    maxConcurrent: 16,
    gpuModel: "NVIDIA V100 32GB",
    vram: "32GB",
    scaleMode: "manual",
    instanceCount: 2,
    cpuThreshold: 70,
    gpuThreshold: 75,
    status: "high-load",
    load: 91,
  },
];

function LoadBar({ value }: { value: number }) {
  const color = value >= 90 ? "var(--destructive)" : value >= 70 ? "var(--warning)" : "var(--success)";
  return (
    <div className="flex items-center gap-2">
      <div
        className="flex-1 rounded-full overflow-hidden"
        style={{ height: 5, background: "var(--muted)" }}
      >
        <div
          style={{ width: `${value}%`, height: "100%", background: color, transition: "width 0.3s", borderRadius: 4 }}
        />
      </div>
      <span className="text-xs" style={{ color, minWidth: 30 }}>
        {value}%
      </span>
    </div>
  );
}

function NodeCard({
  node,
  onDelete,
  onTest,
}: {
  node: CloudNode;
  onDelete: (id: string) => void;
  onTest: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const meta = STATUS_META[node.status];

  return (
    <div className="card-tech mb-3">
      {/* 头部 */}
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ borderBottom: expanded ? "1px solid var(--border)" : "none" }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center rounded-lg"
            style={{ width: 38, height: 38, background: "var(--muted)", flexShrink: 0 }}
          >
            <Cloud size={18} style={{ color: "var(--primary)" }} />
          </div>
          <div>
            <div className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
              {node.name}
            </div>
            <div className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
              {node.provider} · {node.region} · {node.protocol}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${meta.tagClass}`}>
            {meta.icon}
            {meta.label}
          </span>
          <div style={{ minWidth: 100 }}>
            <LoadBar value={node.load} />
          </div>
          <button
            onClick={() => onTest(node.id)}
            className="btn-secondary text-xs px-2 py-1 flex items-center gap-1"
          >
            <PlayCircle size={12} />
            测试
          </button>
          <button
            onClick={() => setExpanded((p) => !p)}
            className="btn-secondary text-xs px-2 py-1 flex items-center gap-1"
          >
            <Settings size={12} />
            {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
          <button onClick={() => onDelete(node.id)} className="btn-danger text-xs px-2 py-1">
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* 展开详情 */}
      {expanded && (
        <div className="px-4 py-3">
          <div className="flex gap-6 flex-wrap">
            <InfoGroup title="服务地址">
              <InfoRow label="协议" value={node.protocol} />
              <InfoRow label="主机/域名" value={node.host} />
              <InfoRow label="端口" value={node.port} />
              <InfoRow label="API路径" value={node.apiPath} />
            </InfoGroup>
            <InfoGroup title="鉴权信息">
              <InfoRow label="鉴权方式" value={AUTH_TYPES.find((a) => a.value === node.authType)?.label ?? "-"} />
              <InfoRow label="凭证" value={node.credential} />
            </InfoGroup>
            <InfoGroup title="资源规格">
              <InfoRow label="最大并发路数" value={`${node.maxConcurrent} 路`} />
              <InfoRow label="GPU型号" value={node.gpuModel} />
              <InfoRow label="弹性伸缩" value={node.scaleMode === "auto" ? `自动 · CPU≥${node.cpuThreshold}% / GPU≥${node.gpuThreshold}%` : `手动 · ${node.instanceCount} 实例`} />
            </InfoGroup>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-w-48">
      <div className="text-xs font-medium mb-2" style={{ color: "var(--accent-foreground)" }}>
        {title}
      </div>
      <div data-px-slot className="flex flex-col gap-1">
        {children}
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs" style={{ color: "var(--muted-foreground)", minWidth: 72 }}>
        {label}
      </span>
      <span className="text-xs font-mono" style={{ color: "var(--foreground)" }}>
        {value}
      </span>
    </div>
  );
}

// 新增表单
function AddCloudForm({ onClose, onAdd }: { onClose: () => void; onAdd: (node: CloudNode) => void }) {
  const [form, setForm] = useState({
    name: "",
    provider: "阿里云",
    region: "华东（上海）",
    protocol: "gRPC" as Protocol,
    host: "",
    port: "8443",
    apiPath: "/api/v1/inference",
    authType: "apikey" as AuthType,
    credential: "",
    maxConcurrent: 16,
    gpuModel: "NVIDIA A10 24GB",
    vram: "24GB",
    scaleMode: "auto" as ScaleMode,
    instanceCount: 2,
    cpuThreshold: 80,
    gpuThreshold: 85,
  });

  const set = (k: string, v: string | number) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = () => {
    if (!form.name || !form.host) {
      toast.error("请填写节点名称和服务地址");
      return;
    }
    const newNode: CloudNode = {
      ...form,
      id: `c${Date.now()}`,
      status: "offline",
      load: 0,
    };
    onAdd(newNode);
    toast.success(`云端节点「${form.name}」已添加，连接测试中…`);
    onClose();
  };

  return (
    <div
      className="card-tech p-5 mb-4"
      style={{ borderColor: "var(--primary)", boxShadow: "0 0 12px rgba(56,189,248,0.1)" }}
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
          新增云端接入点
        </span>
        <button onClick={onClose} className="btn-secondary text-xs px-2 py-1">
          取消
        </button>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-3">
        {/* 基础信息 */}
        <FormSection title="基础信息">
          <FormField label="节点名称 *">
            <input
              className="input-tech w-full"
              placeholder={`例如：华东区-阿里云-GPU集群01`}
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
            />
          </FormField>
          <FormField label="服务商">
            <select className="input-tech w-full" value={form.provider} onChange={(e) => set("provider", e.target.value)}>
              {PROVIDERS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </FormField>
          <FormField label="区域">
            <select className="input-tech w-full" value={form.region} onChange={(e) => set("region", e.target.value)}>
              {REGIONS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </FormField>
        </FormSection>

        {/* 服务地址 */}
        <FormSection title="服务地址">
          <FormField label="接入协议">
            <select className="input-tech w-full" value={form.protocol} onChange={(e) => set("protocol", e.target.value as Protocol)}>
              {PROTOCOLS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </FormField>
          <FormField label="服务IP/域名 *">
            <input
              className="input-tech w-full"
              placeholder="例如：inference.example.com"
              value={form.host}
              onChange={(e) => set("host", e.target.value)}
            />
          </FormField>
          <FormField label="端口">
            <input className="input-tech w-full" value={form.port} onChange={(e) => set("port", e.target.value)} />
          </FormField>
          <FormField label="API路径">
            <input className="input-tech w-full" value={form.apiPath} onChange={(e) => set("apiPath", e.target.value)} />
          </FormField>
        </FormSection>

        {/* 鉴权 */}
        <FormSection title="鉴权与安全">
          <FormField label="鉴权方式">
            <select className="input-tech w-full" value={form.authType} onChange={(e) => set("authType", e.target.value as AuthType)}>
              {AUTH_TYPES.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
            </select>
          </FormField>
          {form.authType !== "none" && (
            <FormField label="凭证">
              <input
                className="input-tech w-full"
                type="password"
                placeholder={form.authType === "basic" ? "用户名:密码" : "粘贴凭证"}
                value={form.credential}
                onChange={(e) => set("credential", e.target.value)}
              />
            </FormField>
          )}
        </FormSection>

        {/* 资源规格 */}
        <FormSection title="资源规格">
          <FormField label="最大并发路数">
            <input
              className="input-tech w-full"
              type="number"
              min={1}
              value={form.maxConcurrent}
              onChange={(e) => set("maxConcurrent", Number(e.target.value))}
            />
          </FormField>
          <FormField label="GPU型号">
            <select className="input-tech w-full" value={form.gpuModel} onChange={(e) => set("gpuModel", e.target.value)}>
              {GPU_MODELS.map((g) => <option key={g}>{g}</option>)}
            </select>
          </FormField>
          <FormField label="弹性伸缩">
            <select className="input-tech w-full" value={form.scaleMode} onChange={(e) => set("scaleMode", e.target.value as ScaleMode)}>
              <option value="manual">手动（固定实例）</option>
              <option value="auto">自动（阈值触发）</option>
            </select>
          </FormField>
          {form.scaleMode === "auto" ? (
            <>
              <FormField label="CPU阈值 (%)">
                <div className="flex items-center gap-2">
                  <input className="slider-track flex-1" type="range" min={50} max={100} value={form.cpuThreshold} onChange={(e) => set("cpuThreshold", Number(e.target.value))} />
                  <span className="text-xs font-mono" style={{ color: "var(--foreground)", minWidth: 32 }}>{form.cpuThreshold}%</span>
                </div>
              </FormField>
              <FormField label="GPU阈值 (%)">
                <div className="flex items-center gap-2">
                  <input className="slider-track flex-1" type="range" min={50} max={100} value={form.gpuThreshold} onChange={(e) => set("gpuThreshold", Number(e.target.value))} />
                  <span className="text-xs font-mono" style={{ color: "var(--foreground)", minWidth: 32 }}>{form.gpuThreshold}%</span>
                </div>
              </FormField>
            </>
          ) : (
            <FormField label="实例数量">
              <input className="input-tech w-full" type="number" min={1} value={form.instanceCount} onChange={(e) => set("instanceCount", Number(e.target.value))} />
            </FormField>
          )}
        </FormSection>
      </div>

      <div className="flex items-center justify-end gap-3 mt-4 pt-4 section-divider">
        <button onClick={onClose} className="btn-secondary">
          取消
        </button>
        <button onClick={handleSubmit} className="btn-primary flex items-center gap-1.5">
          <Zap size={14} />
          确认接入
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
      <div data-px-slot className="flex flex-col gap-2">
        {children}
      </div>
    </div>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>
        {label}
      </label>
      <div data-px-slot>{children}</div>
    </div>
  );
}

export default function ComputeCloud() {
  const [nodes, setNodes] = useState<CloudNode[]>(MOCK_NODES);
  const [showAdd, setShowAdd] = useState(false);

  const handleDelete = (id: string) => {
    setNodes((p) => p.filter((n) => n.id !== id));
    toast.success("节点已删除");
  };

  const handleTest = (id: string) => {
    const node = nodes.find((n) => n.id === id);
    toast.info(`正在测试节点「${node?.name}」的网络连通性…`);
    setTimeout(() => {
      toast.success(`节点「${node?.name}」连接正常，延迟 38ms`);
    }, 1800);
  };

  const handleAdd = (node: CloudNode) => {
    setNodes((p) => [node, ...p]);
  };

  return (
    <div data-cmp="ComputeCloud">
      {/* 操作栏 */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center rounded-lg"
            style={{ width: 36, height: 36, background: "var(--muted)" }}
          >
            <Cloud size={18} style={{ color: "var(--primary)" }} />
          </div>
          <div>
            <div className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
              云端算力接入配置
            </div>
            <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
              管理高性能 GPU 服务器集群，处理高并发视频流分析
            </div>
          </div>
        </div>
        <button
          onClick={() => setShowAdd((p) => !p)}
          className="btn-primary flex items-center gap-1.5"
        >
          <Plus size={14} />
          新增接入点
        </button>
      </div>

      {/* 数据流说明 */}
      <div
        className="flex items-center gap-2 px-4 py-2 rounded mb-4 text-xs"
        style={{ background: "var(--muted)", color: "var(--muted-foreground)", borderLeft: "3px solid var(--primary)" }}
      >
        <Activity size={13} style={{ color: "var(--primary)", flexShrink: 0 }} />
        <span>
          数据流：平台推送 RTSP 流地址至云端服务 → 云端拉流分析 → 分析结果通过 HTTP POST 回调回平台
        </span>
      </div>

      {/* 表单 */}
      {showAdd && <AddCloudForm onClose={() => setShowAdd(false)} onAdd={handleAdd} />}

      {/* 节点列表 */}
      {nodes.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-lg py-16"
          style={{ border: "1px dashed var(--border)", color: "var(--muted-foreground)" }}
        >
          <Cloud size={32} style={{ opacity: 0.3 }} />
          <p className="mt-3 text-sm">暂无云端算力节点，点击「新增接入点」添加</p>
        </div>
      ) : (
        nodes.map((node) => (
          <NodeCard key={node.id} node={node} onDelete={handleDelete} onTest={handleTest} />
        ))
      )}
    </div>
  );
}
