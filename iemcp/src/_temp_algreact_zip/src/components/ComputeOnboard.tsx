import { useState } from "react";
import {
  Plus,
  Cpu,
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
  Thermometer,
  Upload,
} from "lucide-react";
import { toast } from "sonner";

type NodeStatus = "online" | "offline" | "high-load" | "error";
type UploadMode = "usb" | "ota";
type PowerMode = "eco" | "performance";
type ModelFormat = "ONNX" | "TensorRT" | "OpenVINO" | "CoreML" | "Paddle Lite";

interface OnboardNode {
  id: string;
  name: string;
  droneModel: string;
  moduleType: string;
  firmwareMin: string;
  modelFormat: ModelFormat;
  uploadMode: UploadMode;
  otaMaxMb: number;
  powerMode: PowerMode;
  thermalThreshold: number;
  offlineStore: boolean;
  status: NodeStatus;
  temperature: number;
  lastSync: string;
}

const DRONE_MODELS = ["DJI M300 RTK", "DJI Mavic 3E", "DJI M350 RTK", "DJI Matrice 30T", "大疆 Agras T50", "自研机型"];
const MODULE_TYPES = ["DJI Manifold 2-G", "DJI Manifold 2-C", "PSDK 开发板", "NVIDIA Jetson Nano (机载)", "瑞芯微 RK3568 (机载)", "高通 QCS610"];
const MODEL_FORMATS: ModelFormat[] = ["ONNX", "TensorRT", "OpenVINO", "CoreML", "Paddle Lite"];

const STATUS_META: Record<NodeStatus, { label: string; tagClass: string; icon: React.ReactNode }> = {
  online: { label: "飞行中", tagClass: "tag-running", icon: <CheckCircle size={12} /> },
  offline: { label: "地面待机", tagClass: "tag-stopped", icon: <XCircle size={12} /> },
  "high-load": { label: "高温告警", tagClass: "tag-warning", icon: <AlertTriangle size={12} /> },
  error: { label: "模块异常", tagClass: "tag-error", icon: <XCircle size={12} /> },
};

const MOCK_NODES: OnboardNode[] = [
  {
    id: "ob1",
    name: "M300-机载模块01",
    droneModel: "DJI M300 RTK",
    moduleType: "DJI Manifold 2-G",
    firmwareMin: "07.00.0110",
    modelFormat: "TensorRT",
    uploadMode: "ota",
    otaMaxMb: 500,
    powerMode: "performance",
    thermalThreshold: 65,
    offlineStore: true,
    status: "online",
    temperature: 52,
    lastSync: "2024-12-01 14:20:00",
  },
  {
    id: "ob2",
    name: "Mavic3E-机载模块02",
    droneModel: "DJI Mavic 3E",
    moduleType: "PSDK 开发板",
    firmwareMin: "06.01.0060",
    modelFormat: "ONNX",
    uploadMode: "usb",
    otaMaxMb: 200,
    powerMode: "eco",
    thermalThreshold: 60,
    offlineStore: false,
    status: "offline",
    temperature: 28,
    lastSync: "2024-11-30 09:15:42",
  },
];

function TempGauge({ value, threshold }: { value: number; threshold: number }) {
  const pct = Math.min((value / threshold) * 100, 100);
  const color = value >= threshold ? "var(--destructive)" : value >= threshold * 0.85 ? "var(--warning)" : "var(--success)";
  return (
    <div className="flex items-center gap-2">
      <Thermometer size={13} style={{ color, flexShrink: 0 }} />
      <div className="flex-1 rounded-full overflow-hidden" style={{ height: 4, background: "var(--muted)" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 4, transition: "width 0.3s" }} />
      </div>
      <span className="text-xs font-mono" style={{ color, minWidth: 44 }}>
        {value}°C / {threshold}°C
      </span>
    </div>
  );
}

function NodeCard({
  node,
  onDelete,
  onTest,
}: {
  node: OnboardNode;
  onDelete: (id: string) => void;
  onTest: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const meta = STATUS_META[node.status];

  return (
    <div className="card-tech mb-3">
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: expanded ? "1px solid var(--border)" : "none" }}>
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center rounded-lg" style={{ width: 38, height: 38, background: "var(--muted)", flexShrink: 0 }}>
            <Cpu size={18} style={{ color: "var(--info)" }} />
          </div>
          <div>
            <div className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>{node.name}</div>
            <div className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
              {node.droneModel} · {node.moduleType} · {node.modelFormat}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${meta.tagClass}`}>
            {meta.icon}
            {meta.label}
          </span>
          <div style={{ minWidth: 140 }}>
            <TempGauge value={node.temperature} threshold={node.thermalThreshold} />
          </div>
          <button onClick={() => onTest(node.id)} className="btn-secondary text-xs px-2 py-1 flex items-center gap-1">
            <PlayCircle size={12} />
            下发测试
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
          {/* 硬件适配 */}
          <div style={{ minWidth: 200 }}>
            <div className="text-xs font-medium mb-2" style={{ color: "var(--accent-foreground)" }}>硬件适配</div>
            <div className="flex flex-col gap-1">
              <InfoRow label="无人机型号" value={node.droneModel} />
              <InfoRow label="机载模块" value={node.moduleType} />
              <InfoRow label="最低固件版本" value={node.firmwareMin} />
            </div>
          </div>

          {/* 模型下发 */}
          <div style={{ minWidth: 200 }}>
            <div className="text-xs font-medium mb-2" style={{ color: "var(--accent-foreground)" }}>模型下发策略</div>
            <div className="flex flex-col gap-1">
              <InfoRow label="模型格式" value={node.modelFormat} />
              <InfoRow label="上传方式" value={node.uploadMode === "usb" ? "遥控器USB透传" : `4G/5G OTA (≤${node.otaMaxMb}MB)`} />
              <InfoRow label="最后同步" value={node.lastSync} />
            </div>
          </div>

          {/* 运行参数 */}
          <div style={{ minWidth: 200 }}>
            <div className="text-xs font-medium mb-2" style={{ color: "var(--accent-foreground)" }}>运行参数</div>
            <div className="flex flex-col gap-1">
              <InfoRow label="功耗模式" value={node.powerMode === "eco" ? "节能模式（优先续航）" : "性能模式（优先识别率）"} />
              <InfoRow label="过热保护" value={`≥${node.thermalThreshold}°C 自动降频`} />
              <InfoRow label="断网续传" value={node.offlineStore ? "开启（存储至SD卡）" : "关闭"} />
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
      <span className="text-xs" style={{ color: "var(--muted-foreground)", minWidth: 84, flexShrink: 0 }}>{label}</span>
      <span className="text-xs" style={{ color: "var(--foreground)" }}>{value}</span>
    </div>
  );
}

function AddOnboardForm({ onClose, onAdd }: { onClose: () => void; onAdd: (node: OnboardNode) => void }) {
  const [form, setForm] = useState({
    name: "",
    droneModel: "DJI M300 RTK",
    moduleType: "DJI Manifold 2-G",
    firmwareMin: "",
    modelFormat: "TensorRT" as ModelFormat,
    uploadMode: "ota" as UploadMode,
    otaMaxMb: 500,
    powerMode: "performance" as PowerMode,
    thermalThreshold: 65,
    offlineStore: true,
  });

  const set = (k: string, v: string | number | boolean) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = () => {
    if (!form.name || !form.firmwareMin) {
      toast.error("请填写模块名称和固件版本要求");
      return;
    }
    const newNode: OnboardNode = {
      ...form,
      id: `ob${Date.now()}`,
      status: "offline",
      temperature: 0,
      lastSync: "-",
    };
    onAdd(newNode);
    toast.success(`机载模块「${form.name}」已注册`);
    onClose();
  };

  return (
    <div className="card-tech p-5 mb-4" style={{ borderColor: "var(--info)", boxShadow: "0 0 12px rgba(99,102,241,0.08)" }}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>新增机载模块</span>
        <button onClick={onClose} className="btn-secondary text-xs px-2 py-1">取消</button>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-3">
        {/* 硬件适配 */}
        <FormSection title="硬件适配配置">
          <FormField label="模块名称 *">
            <input className="input-tech w-full" placeholder="例如：M300-机载模块03" value={form.name} onChange={(e) => set("name", e.target.value)} />
          </FormField>
          <FormField label="无人机型号">
            <select className="input-tech w-full" value={form.droneModel} onChange={(e) => set("droneModel", e.target.value)}>
              {DRONE_MODELS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </FormField>
          <FormField label="机载模块类型">
            <select className="input-tech w-full" value={form.moduleType} onChange={(e) => set("moduleType", e.target.value)}>
              {MODULE_TYPES.map((m) => <option key={m}>{m}</option>)}
            </select>
          </FormField>
          <FormField label="最低固件版本 *">
            <input className="input-tech w-full" placeholder="例如：07.00.0110" value={form.firmwareMin} onChange={(e) => set("firmwareMin", e.target.value)} />
          </FormField>
        </FormSection>

        {/* 模型下发 */}
        <FormSection title="算法模型下发策略">
          <FormField label="模型格式">
            <select className="input-tech w-full" value={form.modelFormat} onChange={(e) => set("modelFormat", e.target.value as ModelFormat)}>
              {MODEL_FORMATS.map((f) => <option key={f}>{f}</option>)}
            </select>
          </FormField>
          <FormField label="上传方式">
            <div className="flex gap-2">
              {([["usb", "USB透传"], ["ota", "OTA下发"]] as [UploadMode, string][]).map(([v, l]) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => set("uploadMode", v)}
                  className="text-xs px-3 py-1.5 rounded transition-all"
                  style={{
                    background: form.uploadMode === v ? "var(--accent)" : "var(--muted)",
                    color: form.uploadMode === v ? "var(--accent-foreground)" : "var(--muted-foreground)",
                    border: `1px solid ${form.uploadMode === v ? "var(--primary)" : "var(--border)"}`,
                    cursor: "pointer",
                  }}
                >
                  {l}
                </button>
              ))}
            </div>
          </FormField>
          {form.uploadMode === "ota" && (
            <FormField label={`OTA最大文件 (${form.otaMaxMb}MB)`}>
              <input className="slider-track w-full" type="range" min={50} max={2048} step={50} value={form.otaMaxMb} onChange={(e) => set("otaMaxMb", Number(e.target.value))} />
            </FormField>
          )}
        </FormSection>

        {/* 运行参数 */}
        <FormSection title="运行参数配置">
          <FormField label="功耗模式">
            <div className="flex gap-2">
              {([["eco", "节能模式"], ["performance", "性能模式"]] as [PowerMode, string][]).map(([v, l]) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => set("powerMode", v)}
                  className="text-xs px-3 py-1.5 rounded transition-all"
                  style={{
                    background: form.powerMode === v ? "var(--accent)" : "var(--muted)",
                    color: form.powerMode === v ? "var(--accent-foreground)" : "var(--muted-foreground)",
                    border: `1px solid ${form.powerMode === v ? "var(--primary)" : "var(--border)"}`,
                    cursor: "pointer",
                  }}
                >
                  {l}
                </button>
              ))}
            </div>
          </FormField>
          <FormField label={`过热保护阈值 (${form.thermalThreshold}°C)`}>
            <input className="slider-track w-full" type="range" min={50} max={90} step={5} value={form.thermalThreshold} onChange={(e) => set("thermalThreshold", Number(e.target.value))} />
          </FormField>
          <FormField label="断网续传">
            <button
              type="button"
              onClick={() => set("offlineStore", !form.offlineStore)}
              className="flex items-center gap-2 text-xs"
              style={{ cursor: "pointer", background: "none", border: "none", padding: 0 }}
            >
              <div
                className="rounded-full transition-all"
                style={{ width: 32, height: 18, background: form.offlineStore ? "var(--success)" : "var(--muted)", position: "relative" }}
              >
                <div
                  className="rounded-full absolute top-0.5"
                  style={{
                    width: 14,
                    height: 14,
                    background: "var(--foreground)",
                    left: form.offlineStore ? 16 : 2,
                    transition: "left 0.2s",
                  }}
                />
              </div>
              <span style={{ color: form.offlineStore ? "var(--success)" : "var(--muted-foreground)" }}>
                {form.offlineStore ? "结果存储至SD卡，落地后同步" : "不存储，实时传输"}
              </span>
            </button>
          </FormField>
        </FormSection>
      </div>

      <div className="flex items-center justify-end gap-3 mt-4 pt-4 section-divider">
        <button onClick={onClose} className="btn-secondary">取消</button>
        <button onClick={handleSubmit} className="btn-primary flex items-center gap-1.5">
          <Upload size={14} />
          注册机载模块
        </button>
      </div>
    </div>
  );
}

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ minWidth: 220, flex: "1 1 220px" }}>
      <div className="text-xs font-medium mb-2 pb-1 section-divider" style={{ color: "var(--accent-foreground)" }}>{title}</div>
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

export default function ComputeOnboard() {
  const [nodes, setNodes] = useState<OnboardNode[]>(MOCK_NODES);
  const [showAdd, setShowAdd] = useState(false);

  const handleTest = (id: string) => {
    const node = nodes.find((n) => n.id === id);
    toast.info(`准备向「${node?.name}」下发测试模型包…`);
    setTimeout(() => {
      toast.success(`模型下发成功，机载模块响应正常`);
    }, 2000);
  };

  return (
    <div data-cmp="ComputeOnboard">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center rounded-lg" style={{ width: 36, height: 36, background: "var(--muted)" }}>
            <Cpu size={18} style={{ color: "var(--info)" }} />
          </div>
          <div>
            <div className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>机载算力接入配置</div>
            <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>管理集成在无人机机身上的计算芯片，支持无网络环境下的实时推理</div>
          </div>
        </div>
        <button onClick={() => setShowAdd((p) => !p)} className="btn-primary flex items-center gap-1.5">
          <Plus size={14} />
          新增机载模块
        </button>
      </div>

      <div className="flex items-center gap-2 px-4 py-2 rounded mb-4 text-xs" style={{ background: "var(--muted)", color: "var(--muted-foreground)", borderLeft: "3px solid var(--info)" }}>
        <Activity size={13} style={{ color: "var(--info)", flexShrink: 0 }} />
        <span>数据流：算法模型预先烧录至机载芯片 → 飞行中实时处理云台视频 → 识别结果通过 OcuSync 图传链路回传至遥控器/APP</span>
      </div>

      {showAdd && <AddOnboardForm onClose={() => setShowAdd(false)} onAdd={(n) => setNodes((p) => [n, ...p])} />}

      {nodes.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg py-16" style={{ border: "1px dashed var(--border)", color: "var(--muted-foreground)" }}>
          <Cpu size={32} style={{ opacity: 0.3 }} />
          <p className="mt-3 text-sm">暂无机载算力模块，点击「新增机载模块」添加</p>
        </div>
      ) : (
        nodes.map((node) => (
          <NodeCard key={node.id} node={node} onDelete={(id) => { setNodes((p) => p.filter((n) => n.id !== id)); toast.success("机载模块已移除"); }} onTest={handleTest} />
        ))
      )}
    </div>
  );
}
