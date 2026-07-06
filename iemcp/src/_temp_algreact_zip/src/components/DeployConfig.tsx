import { useState } from "react";
import {
  Cpu,
  Plus,
  Pencil,
  Copy,
  Trash2,
  Save,
  Server,
  Zap,
  HardDrive,
  X,
} from "lucide-react";
import { toast } from "sonner";

interface DeployProfile {
  id: string;
  name: string;
  deviceModel: string;
  arch: string;
  framework: "TensorRT" | "ONNX" | "OpenVINO" | "TFLite" | "NCNN";
  precision: "FP32" | "FP16" | "INT8";
  maxMemoryMB: number;
  maxCpuPercent: number;
  maxGpuPercent: number;
  batchSize: number;
  threads: number;
  algos: string[];
  notes: string;
}

const initialProfiles: DeployProfile[] = [
  {
    id: "dp-001",
    name: "海思Hi3519高性能配置",
    deviceModel: "Hi3519AV100",
    arch: "ARM64",
    framework: "NCNN",
    precision: "INT8",
    maxMemoryMB: 512,
    maxCpuPercent: 70,
    maxGpuPercent: 0,
    batchSize: 1,
    threads: 4,
    algos: ["安全帽检测", "违规行为分析"],
    notes: "适用于海思系列边缘盒子，INT8量化推理",
  },
  {
    id: "dp-002",
    name: "英伟达Jetson Xavier推理配置",
    deviceModel: "Jetson Xavier NX",
    arch: "ARM64 + CUDA",
    framework: "TensorRT",
    precision: "FP16",
    maxMemoryMB: 4096,
    maxCpuPercent: 80,
    maxGpuPercent: 90,
    batchSize: 4,
    threads: 6,
    algos: ["烟火识别", "车辆追踪", "人脸比对"],
    notes: "支持CUDA加速，TensorRT引擎优化，FP16混合精度",
  },
  {
    id: "dp-003",
    name: "x86云端高吞吐配置",
    deviceModel: "Intel Xeon + RTX3080",
    arch: "x86_64",
    framework: "TensorRT",
    precision: "FP32",
    maxMemoryMB: 16384,
    maxCpuPercent: 95,
    maxGpuPercent: 95,
    batchSize: 16,
    threads: 16,
    algos: ["全部算法"],
    notes: "云端服务器高吞吐量配置，适合批量离线分析",
  },
];

const frameworkColors: Record<string, string> = {
  TensorRT: "var(--success)",
  ONNX: "var(--primary)",
  OpenVINO: "var(--warning)",
  TFLite: "var(--muted-foreground)",
  NCNN: "var(--destructive)",
};

const precisionColors: Record<string, string> = {
  FP32: "var(--muted-foreground)",
  FP16: "var(--primary)",
  INT8: "var(--success)",
};

function EditModal({
  profile,
  onClose = () => {},
  onSave = () => {},
}: {
  profile?: DeployProfile;
  onClose?: () => void;
  onSave?: (p: DeployProfile) => void;
}) {
  const isNew = !profile;
  const [name, setName] = useState(profile?.name || "");
  const [deviceModel, setDeviceModel] = useState(profile?.deviceModel || "");
  const [arch, setArch] = useState(profile?.arch || "ARM64");
  const [framework, setFramework] = useState<DeployProfile["framework"]>(profile?.framework || "NCNN");
  const [precision, setPrecision] = useState<DeployProfile["precision"]>(profile?.precision || "FP16");
  const [maxMemoryMB, setMaxMemoryMB] = useState(profile?.maxMemoryMB || 512);
  const [maxCpuPercent, setMaxCpuPercent] = useState(profile?.maxCpuPercent || 70);
  const [maxGpuPercent, setMaxGpuPercent] = useState(profile?.maxGpuPercent || 0);
  const [batchSize, setBatchSize] = useState(profile?.batchSize || 1);
  const [threads, setThreads] = useState(profile?.threads || 4);
  const [notes, setNotes] = useState(profile?.notes || "");

  const handleSave = () => {
    if (!name) {
      toast.error("配置名称不能为空");
      return;
    }
    const saved: DeployProfile = {
      id: profile?.id || `dp-${Date.now()}`,
      name,
      deviceModel,
      arch,
      framework,
      precision,
      maxMemoryMB,
      maxCpuPercent,
      maxGpuPercent,
      batchSize,
      threads,
      notes,
      algos: profile?.algos || ["全部算法"],
    };
    onSave(saved);
    toast.success(`配置"${name}"已${isNew ? "创建" : "更新"}`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.65)" }}
    >
      <div
        className="rounded-lg shadow-custom overflow-y-auto"
        style={{ width: 580, maxHeight: "85vh", background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <div
          className="px-6 py-4 flex items-center justify-between sticky top-0"
          style={{ borderBottom: "1px solid var(--border)", background: "var(--card)" }}
        >
          <div className="flex items-center gap-2">
            <Cpu size={16} style={{ color: "var(--primary)" }} />
            <span className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>
              {isNew ? "新建部署配置" : "编辑部署配置"}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", color: "var(--muted-foreground)", cursor: "pointer" }}
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-6">
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                配置名称
              </label>
              <input className="input-tech w-full" value={name} onChange={(e) => setName(e.target.value)} placeholder="输入配置名称" />
            </div>
            <div className="flex-1">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                设备型号
              </label>
              <input className="input-tech w-full" value={deviceModel} onChange={(e) => setDeviceModel(e.target.value)} placeholder="例如：Jetson Xavier NX" />
            </div>
          </div>
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                架构
              </label>
              <select className="input-tech w-full" value={arch} onChange={(e) => setArch(e.target.value)}>
                <option>ARM64</option>
                <option>ARM64 + CUDA</option>
                <option>x86_64</option>
                <option>RISC-V</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                推理框架
              </label>
              <select className="input-tech w-full" value={framework} onChange={(e) => setFramework(e.target.value as DeployProfile["framework"])}>
                <option>TensorRT</option>
                <option>ONNX</option>
                <option>OpenVINO</option>
                <option>TFLite</option>
                <option>NCNN</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                精度模式
              </label>
              <select className="input-tech w-full" value={precision} onChange={(e) => setPrecision(e.target.value as DeployProfile["precision"])}>
                <option>FP32</option>
                <option>FP16</option>
                <option>INT8</option>
              </select>
            </div>
          </div>

          {/* 资源限制 */}
          <div className="p-4 rounded mb-4" style={{ background: "var(--muted)", border: "1px solid var(--border)" }}>
            <div className="text-xs font-medium mb-3" style={{ color: "var(--muted-foreground)" }}>
              资源限制
            </div>
            <div className="flex flex-col gap-3">
              <div>
                <label className="flex items-center justify-between text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>
                  <span>内存上限</span>
                  <span style={{ color: "var(--primary)" }}>{maxMemoryMB} MB</span>
                </label>
                <input type="range" className="slider-track" min={64} max={32768} step={64} value={maxMemoryMB} onChange={(e) => setMaxMemoryMB(Number(e.target.value))} />
              </div>
              <div>
                <label className="flex items-center justify-between text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>
                  <span>CPU 占用上限</span>
                  <span style={{ color: "var(--primary)" }}>{maxCpuPercent}%</span>
                </label>
                <input type="range" className="slider-track" min={10} max={100} step={5} value={maxCpuPercent} onChange={(e) => setMaxCpuPercent(Number(e.target.value))} />
              </div>
              <div>
                <label className="flex items-center justify-between text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>
                  <span>GPU 占用上限</span>
                  <span style={{ color: "var(--primary)" }}>{maxGpuPercent}%</span>
                </label>
                <input type="range" className="slider-track" min={0} max={100} step={5} value={maxGpuPercent} onChange={(e) => setMaxGpuPercent(Number(e.target.value))} />
              </div>
            </div>
          </div>

          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <label className="flex items-center justify-between text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                <span>批处理大小</span>
                <span style={{ color: "var(--primary)" }}>{batchSize}</span>
              </label>
              <input type="range" className="slider-track" min={1} max={32} step={1} value={batchSize} onChange={(e) => setBatchSize(Number(e.target.value))} />
            </div>
            <div className="flex-1">
              <label className="flex items-center justify-between text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                <span>推理线程数</span>
                <span style={{ color: "var(--primary)" }}>{threads}</span>
              </label>
              <input type="range" className="slider-track" min={1} max={32} step={1} value={threads} onChange={(e) => setThreads(Number(e.target.value))} />
            </div>
          </div>

          <div className="mb-5">
            <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
              配置说明
            </label>
            <textarea
              className="input-tech w-full"
              rows={2}
              style={{ resize: "none" }}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="描述此配置的适用场景..."
            />
          </div>

          <div className="flex gap-3">
            <button className="flex-1 btn-secondary" onClick={onClose}>
              取消
            </button>
            <button
              className="flex-1 btn-primary flex items-center justify-center gap-2"
              onClick={handleSave}
            >
              <Save size={13} />
              保存配置
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DeployConfig() {
  const [profiles, setProfiles] = useState<DeployProfile[]>(initialProfiles);
  const [editProfile, setEditProfile] = useState<DeployProfile | undefined>(undefined);
  const [showModal, setShowModal] = useState(false);

  const handleSave = (p: DeployProfile) => {
    setProfiles((prev) => {
      const idx = prev.findIndex((x) => x.id === p.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = p;
        return next;
      }
      return [...prev, p];
    });
  };

  const handleDuplicate = (p: DeployProfile) => {
    const copy: DeployProfile = {
      ...p,
      id: `dp-${Date.now()}`,
      name: `${p.name}（副本）`,
    };
    setProfiles((prev) => [...prev, copy]);
    toast.success("配置已复制");
  };

  const handleDelete = (id: string) => {
    setProfiles((prev) => prev.filter((p) => p.id !== id));
    toast.warning("配置已删除");
  };

  return (
    <div data-cmp="DeployConfig" className="flex flex-col h-full">
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between mb-5">
        <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
          共 {profiles.length} 套部署配置
        </div>
        <button
          className="flex items-center gap-2 btn-primary"
          onClick={() => {
            setEditProfile(undefined);
            setShowModal(true);
          }}
        >
          <Plus size={14} />
          新建配置
        </button>
      </div>

      {/* 配置卡片 */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex flex-col gap-4">
          {profiles.map((profile) => (
            <div
              key={profile.id}
              className="rounded-lg overflow-hidden"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              {/* 卡片头 */}
              <div
                className="flex items-center gap-4 px-5 py-4"
                style={{ borderBottom: "1px solid var(--border)" }}
              >
                <div
                  className="flex items-center justify-center rounded-lg"
                  style={{ width: 44, height: 44, background: "var(--muted)", border: "1px solid var(--border)", flexShrink: 0 }}
                >
                  <Cpu size={20} style={{ color: "var(--primary)" }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>
                    {profile.name}
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                      {profile.deviceModel}
                    </span>
                    <span
                      className="text-xs px-1.5 py-0.5 rounded"
                      style={{ color: "var(--muted-foreground)", background: "var(--muted)", border: "1px solid var(--border)" }}
                    >
                      {profile.arch}
                    </span>
                    <span
                      className="text-xs px-1.5 py-0.5 rounded"
                      style={{
                        color: frameworkColors[profile.framework],
                        background: "var(--muted)",
                        border: `1px solid ${frameworkColors[profile.framework]}30`,
                      }}
                    >
                      {profile.framework}
                    </span>
                    <span
                      className="text-xs px-1.5 py-0.5 rounded"
                      style={{
                        color: precisionColors[profile.precision],
                        background: "var(--muted)",
                        border: `1px solid ${precisionColors[profile.precision]}30`,
                      }}
                    >
                      {profile.precision}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="flex items-center gap-1.5 btn-secondary text-xs"
                    onClick={() => {
                      setEditProfile(profile);
                      setShowModal(true);
                    }}
                  >
                    <Pencil size={12} />
                    编辑
                  </button>
                  <button
                    className="flex items-center gap-1.5 btn-secondary text-xs"
                    onClick={() => handleDuplicate(profile)}
                  >
                    <Copy size={12} />
                    复制
                  </button>
                  <button
                    className="flex items-center gap-1.5 text-xs py-1.5 px-3 rounded"
                    style={{
                      background: "rgba(239,68,68,0.08)",
                      color: "var(--destructive)",
                      border: "1px solid rgba(239,68,68,0.2)",
                      cursor: "pointer",
                    }}
                    onClick={() => handleDelete(profile.id)}
                  >
                    <Trash2 size={12} />
                    删除
                  </button>
                </div>
              </div>

              {/* 卡片主体：资源配置 */}
              <div className="flex gap-0" style={{ borderBottom: "1px solid var(--border)" }}>
                {[
                  { icon: <HardDrive size={13} />, label: "内存上限", value: `${profile.maxMemoryMB} MB`, maxVal: 32768, val: profile.maxMemoryMB },
                  { icon: <Cpu size={13} />, label: "CPU 上限", value: `${profile.maxCpuPercent}%`, maxVal: 100, val: profile.maxCpuPercent },
                  { icon: <Zap size={13} />, label: "GPU 上限", value: `${profile.maxGpuPercent}%`, maxVal: 100, val: profile.maxGpuPercent },
                  { icon: <Server size={13} />, label: "批处理大小", value: `×${profile.batchSize}`, maxVal: 32, val: profile.batchSize },
                ].map((item, idx) => (
                  <div
                    key={item.label}
                    className="flex-1 px-4 py-3"
                    style={{
                      borderRight: idx < 3 ? "1px solid var(--border)" : "none",
                    }}
                  >
                    <div className="flex items-center gap-1.5 mb-2" style={{ color: "var(--muted-foreground)" }}>
                      {item.icon}
                      <span className="text-xs">{item.label}</span>
                    </div>
                    <div className="text-sm font-bold mb-2" style={{ color: "var(--foreground)" }}>
                      {item.value}
                    </div>
                    <div
                      className="rounded-full overflow-hidden"
                      style={{ height: 4, background: "var(--muted)" }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(item.val / item.maxVal) * 100}%`,
                          background: "var(--primary)",
                          opacity: 0.8,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* 卡片底部：绑定算法 & 说明 */}
              <div className="flex items-center gap-4 px-5 py-3" style={{ background: "var(--muted)" }}>
                <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                  绑定算法:
                </span>
                <div className="flex items-center gap-1.5 flex-wrap flex-1">
                  {profile.algos.map((a) => (
                    <span
                      key={a}
                      className="text-xs px-2 py-0.5 rounded"
                      style={{ background: "var(--accent)", color: "var(--primary)", border: "1px solid rgba(56,189,248,0.2)" }}
                    >
                      {a}
                    </span>
                  ))}
                </div>
                <span className="text-xs" style={{ color: "var(--muted-foreground)", maxWidth: 300, textAlign: "right" }}>
                  {profile.notes}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <EditModal
          profile={editProfile}
          onClose={() => setShowModal(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
