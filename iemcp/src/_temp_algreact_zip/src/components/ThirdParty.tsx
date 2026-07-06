import { useState } from "react";
import {
  Plug,
  Plus,
  CheckCircle,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

interface ThirdPartyAlgo {
  id: string;
  name: string;
  vendor: string;
  protocol: "REST" | "gRPC" | "SDK" | "RTSP";
  endpoint: string;
  apiKey: string;
  status: "connected" | "error" | "testing" | "disabled";
  latency: number;
  requestsToday: number;
  category: string;
  version: string;
}

const initialAlgos: ThirdPartyAlgo[] = [
  {
    id: "3rd-001",
    name: "海康车牌识别引擎",
    vendor: "Hikvision",
    protocol: "SDK",
    endpoint: "192.168.100.10:8080",
    apiKey: "HK-2024-ABCD-EFGH-XXXX",
    status: "connected",
    latency: 42,
    requestsToday: 8920,
    category: "车辆识别",
    version: "v5.3.1",
  },
  {
    id: "3rd-002",
    name: "百度OCR文字识别",
    vendor: "Baidu AI",
    protocol: "REST",
    endpoint: "https://aip.baidubce.com/rest/2.0/ocr",
    apiKey: "BD-API-XXXX-YYYY-ZZZZ",
    status: "connected",
    latency: 185,
    requestsToday: 3410,
    category: "文字识别",
    version: "v2.0",
  },
  {
    id: "3rd-003",
    name: "云从人脸比对服务",
    vendor: "CloudWalk",
    protocol: "gRPC",
    endpoint: "grpc.cloudwalk.com:443",
    apiKey: "CW-GRPC-KEY-ZZZZ-0000",
    status: "error",
    latency: 0,
    requestsToday: 0,
    category: "人脸识别",
    version: "v3.1",
  },
  {
    id: "3rd-004",
    name: "大华行为分析算法",
    vendor: "Dahua",
    protocol: "SDK",
    endpoint: "192.168.10.200:9000",
    apiKey: "DH-SDK-ABCD-1234-5678",
    status: "disabled",
    latency: 0,
    requestsToday: 0,
    category: "行为分析",
    version: "v2.8",
  },
];

const statusConfig = {
  connected: { label: "已连接", className: "tag-running", icon: <CheckCircle size={12} /> },
  error: { label: "连接失败", className: "tag-error", icon: <XCircle size={12} /> },
  testing: { label: "测试中", className: "tag-warning", icon: <RefreshCw size={12} /> },
  disabled: { label: "已停用", className: "tag-stopped", icon: <AlertTriangle size={12} /> },
};

const protocolColors: Record<string, string> = {
  REST: "var(--primary)",
  gRPC: "var(--warning)",
  SDK: "var(--success)",
  RTSP: "var(--muted-foreground)",
};

function AddModal({ onClose = () => {} }: { onClose?: () => void }) {
  const [showKey, setShowKey] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.65)" }}
    >
      <div
        className="rounded-lg shadow-custom"
        style={{ width: 520, background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <div
          className="px-6 py-4 flex items-center justify-between"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <div className="flex items-center gap-2">
            <Plug size={16} style={{ color: "var(--primary)" }} />
            <span className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>
              接入第三方算法服务
            </span>
          </div>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", color: "var(--muted-foreground)", cursor: "pointer" }}
          >
            <XCircle size={17} />
          </button>
        </div>
        <div className="p-6">
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                算法服务名称
              </label>
              <input className="input-tech w-full" placeholder="例如：人脸识别服务" />
            </div>
            <div className="flex-1">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                厂商/提供方
              </label>
              <input className="input-tech w-full" placeholder="例如：Hikvision" />
            </div>
          </div>
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                接入协议
              </label>
              <select className="input-tech w-full">
                <option>REST</option>
                <option>gRPC</option>
                <option>SDK</option>
                <option>RTSP</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                算法分类
              </label>
              <input className="input-tech w-full" placeholder="例如：车辆识别" />
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
              服务端点（Endpoint）
            </label>
            <input className="input-tech w-full" placeholder="例如：https://api.vendor.com/v1 或 IP:Port" />
          </div>
          <div className="mb-5">
            <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
              API 密钥 / Token
            </label>
            <div className="relative">
              <input
                className="input-tech w-full pr-10"
                type={showKey ? "text" : "password"}
                placeholder="输入访问密钥"
              />
              <button
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted-foreground)" }}
              >
                {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>
          <div className="flex gap-3">
            <button className="flex-1 btn-secondary" onClick={onClose}>
              取消
            </button>
            <button
              className="flex-1 btn-primary flex items-center justify-center gap-2"
              onClick={() => {
                toast.success("第三方算法接入成功，正在测试连通性...");
                onClose();
              }}
            >
              <Zap size={13} />
              保存并测试连接
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ThirdParty() {
  const [algos, setAlgos] = useState<ThirdPartyAlgo[]>(initialAlgos);
  const [showAddModal, setShowAddModal] = useState(false);
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());

  const toggleKey = (id: string) => {
    setVisibleKeys((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleTest = (algo: ThirdPartyAlgo) => {
    setAlgos((prev) =>
      prev.map((a) => (a.id === algo.id ? { ...a, status: "testing" } : a))
    );
    toast.info(`正在测试 ${algo.name} 连通性...`);
    setTimeout(() => {
      setAlgos((prev) =>
        prev.map((a) =>
          a.id === algo.id
            ? { ...a, status: "connected", latency: Math.floor(Math.random() * 100) + 20 }
            : a
        )
      );
      toast.success(`${algo.name} 连接正常`);
    }, 1500);
  };

  const handleToggle = (algo: ThirdPartyAlgo) => {
    const next = algo.status === "disabled" ? "connected" : "disabled";
    setAlgos((prev) => prev.map((a) => (a.id === algo.id ? { ...a, status: next } : a)));
    toast.success(`${algo.name} 已${next === "disabled" ? "停用" : "启用"}`);
  };

  return (
    <div data-cmp="ThirdParty" className="flex flex-col h-full">
      {/* 顶部工具栏 */}
      <div className="flex items-center justify-between mb-5">
        <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
          共 {algos.length} 个接入服务，{algos.filter((a) => a.status === "connected").length} 个正常连接
        </div>
        <button
          className="flex items-center gap-2 btn-primary"
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={14} />
          接入新服务
        </button>
      </div>

      {/* 算法卡片列表 */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex flex-col gap-4">
          {algos.map((algo) => {
            const sc = statusConfig[algo.status];
            const keyVisible = visibleKeys.has(algo.id);

            return (
              <div
                key={algo.id}
                className="rounded-lg"
                style={{
                  background: "var(--card)",
                  border: `1px solid ${algo.status === "connected" ? "rgba(56,189,248,0.2)" : "var(--border)"}`,
                }}
              >
                <div className="flex items-center gap-4 px-5 py-4">
                  {/* 左：基本信息 */}
                  <div
                    className="flex items-center justify-center rounded-lg"
                    style={{
                      width: 44,
                      height: 44,
                      background: "var(--muted)",
                      flexShrink: 0,
                      border: "1px solid var(--border)",
                    }}
                  >
                    <Plug size={20} style={{ color: "var(--primary)" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>
                        {algo.name}
                      </span>
                      <span
                        className="text-xs px-1.5 py-0.5 rounded"
                        style={{
                          color: protocolColors[algo.protocol],
                          background: "var(--muted)",
                          border: `1px solid ${protocolColors[algo.protocol]}30`,
                        }}
                      >
                        {algo.protocol}
                      </span>
                      <span className={`inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full ${sc.className}`}>
                        {sc.icon}
                        {sc.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                        {algo.vendor}
                      </span>
                      <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                        {algo.category}
                      </span>
                      <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                        {algo.version}
                      </span>
                    </div>
                  </div>

                  {/* 中：统计信息 */}
                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <div
                        className="text-lg font-bold"
                        style={{
                          color:
                            algo.latency === 0
                              ? "var(--muted-foreground)"
                              : algo.latency < 100
                              ? "var(--success)"
                              : algo.latency < 200
                              ? "var(--warning)"
                              : "var(--destructive)",
                        }}
                      >
                        {algo.latency > 0 ? `${algo.latency}ms` : "—"}
                      </div>
                      <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                        平均延迟
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold" style={{ color: "var(--foreground)" }}>
                        {algo.requestsToday.toLocaleString()}
                      </div>
                      <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                        今日调用
                      </div>
                    </div>
                  </div>

                  {/* 右：操作 */}
                  <div className="flex items-center gap-2">
                    <button
                      className="flex items-center gap-1.5 btn-secondary text-xs"
                      onClick={() => handleTest(algo)}
                    >
                      <Zap size={12} />
                      测试
                    </button>
                    <button
                      className="flex items-center gap-1.5 text-xs py-1.5 px-3 rounded"
                      style={{
                        background:
                          algo.status === "disabled"
                            ? "rgba(16,185,129,0.08)"
                            : "rgba(239,68,68,0.08)",
                        color:
                          algo.status === "disabled"
                            ? "var(--success)"
                            : "var(--destructive)",
                        border: `1px solid ${
                          algo.status === "disabled"
                            ? "rgba(16,185,129,0.2)"
                            : "rgba(239,68,68,0.2)"
                        }`,
                        cursor: "pointer",
                      }}
                      onClick={() => handleToggle(algo)}
                    >
                      {algo.status === "disabled" ? "启用" : "停用"}
                    </button>
                    <button
                      className="p-1.5 rounded"
                      style={{
                        background: "var(--muted)",
                        border: "1px solid var(--border)",
                        color: "var(--muted-foreground)",
                        cursor: "pointer",
                      }}
                      title="查看文档"
                      onClick={() => toast.info(`查看 ${algo.name} 接入文档`)}
                    >
                      <ExternalLink size={13} />
                    </button>
                  </div>
                </div>

                {/* 下：端点和密钥 */}
                <div
                  className="flex items-center gap-4 px-5 py-3"
                  style={{ borderTop: "1px solid var(--border)", background: "var(--muted)" }}
                >
                  <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                    端点:
                  </span>
                  <code
                    className="text-xs flex-1 truncate"
                    style={{ color: "var(--primary)", fontFamily: "monospace" }}
                  >
                    {algo.endpoint}
                  </code>
                  <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                    密钥:
                  </span>
                  <code
                    className="text-xs"
                    style={{ color: "var(--foreground)", fontFamily: "monospace" }}
                  >
                    {keyVisible ? algo.apiKey : `${algo.apiKey.slice(0, 8)}${"•".repeat(12)}`}
                  </code>
                  <button
                    onClick={() => toggleKey(algo.id)}
                    style={{ background: "none", border: "none", color: "var(--muted-foreground)", cursor: "pointer" }}
                  >
                    {keyVisible ? <EyeOff size={12} /> : <Eye size={12} />}
                  </button>
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(algo.apiKey);
                      toast.success("密钥已复制");
                    }}
                    style={{ background: "none", border: "none", color: "var(--muted-foreground)", cursor: "pointer" }}
                  >
                    <Copy size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showAddModal && <AddModal onClose={() => setShowAddModal(false)} />}
    </div>
  );
}
