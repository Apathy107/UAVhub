import { useState } from "react";
import {
  Shield,
  Server,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Clock,
  Plus,
  Key,
  Eye,
  EyeOff,
  RefreshCw,
  Lock,
  Unlock,
} from "lucide-react";
import { toast } from "sonner";

interface EdgeDevice {
  id: string;
  name: string;
  sn: string;
  authStatus: "authorized" | "pending" | "expired" | "revoked";
  algo: string;
  authExpiry: string;
  ip: string;
  lastHeartbeat: string;
  location: string;
}

const edgeDevices: EdgeDevice[] = [
  {
    id: "dev-001",
    name: "施工现场-A栋边缘节点",
    sn: "EGB-2024-0001-A1",
    authStatus: "authorized",
    algo: "安全帽检测 v3.2.1",
    authExpiry: "2025-06-15",
    ip: "192.168.10.101",
    lastHeartbeat: "刚刚",
    location: "北京市朝阳区",
  },
  {
    id: "dev-002",
    name: "高速公路-K12监控节点",
    sn: "EGB-2024-0002-B2",
    authStatus: "authorized",
    algo: "车辆违规检测 v2.4.0",
    authExpiry: "2025-03-20",
    ip: "10.0.1.55",
    lastHeartbeat: "2分钟前",
    location: "河北省廊坊市",
  },
  {
    id: "dev-003",
    name: "森林防火-南区无人机站",
    sn: "EGB-2024-0003-C3",
    authStatus: "pending",
    algo: "烟火识别 v2.5.0",
    authExpiry: "—",
    ip: "172.16.0.23",
    lastHeartbeat: "待激活",
    location: "广东省韶关市",
  },
  {
    id: "dev-004",
    name: "仓储中心-东区巡检站",
    sn: "EGB-2023-0004-D4",
    authStatus: "expired",
    algo: "区域入侵检测 v4.0.2",
    authExpiry: "2024-01-01",
    ip: "192.168.20.88",
    lastHeartbeat: "3天前",
    location: "浙江省宁波市",
  },
  {
    id: "dev-005",
    name: "城市广场-B区监控点",
    sn: "EGB-2024-0005-E5",
    authStatus: "revoked",
    algo: "人群密度分析 v2.1.0",
    authExpiry: "已吊销",
    ip: "10.0.2.77",
    lastHeartbeat: "7天前",
    location: "上海市静安区",
  },
];

const statusConfig = {
  authorized: {
    label: "已授权",
    className: "tag-running",
    icon: <CheckCircle size={13} />,
  },
  pending: {
    label: "待激活",
    className: "tag-warning",
    icon: <Clock size={13} />,
  },
  expired: {
    label: "已过期",
    className: "tag-stopped",
    icon: <AlertTriangle size={13} />,
  },
  revoked: {
    label: "已吊销",
    className: "tag-error",
    icon: <XCircle size={13} />,
  },
};

function AddAuthModal({ onClose = () => {} }: { onClose?: () => void }) {
  const [sn, setSn] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [authKey, setAuthKey] = useState("");

  const handleAdd = () => {
    if (!sn || !authKey) {
      toast.error("请填写设备SN和授权密钥");
      return;
    }
    toast.success(`设备 ${sn} 授权申请已提交`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.65)" }}
    >
      <div
        className="rounded-lg shadow-custom"
        style={{ width: 480, background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <div
          className="px-6 py-4 flex items-center justify-between"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <div className="flex items-center gap-2">
            <Key size={16} style={{ color: "var(--primary)" }} />
            <span className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>
              新增边缘授权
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
          <div className="mb-4">
            <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
              设备 SN 序列号
            </label>
            <input
              className="input-tech w-full"
              placeholder="例如：EGB-2024-XXXX-XX"
              value={sn}
              onChange={(e) => setSn(e.target.value)}
            />
          </div>
          <div className="mb-4">
            <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
              授权密钥
            </label>
            <div className="relative">
              <input
                className="input-tech w-full pr-10"
                type={showKey ? "text" : "password"}
                placeholder="输入由运维平台生成的授权密钥"
                value={authKey}
                onChange={(e) => setAuthKey(e.target.value)}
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
          <div className="mb-5">
            <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
              授权有效期
            </label>
            <select className="input-tech w-full">
              <option>1年（至 2025-06-15）</option>
              <option>6个月（至 2024-12-15）</option>
              <option>永久</option>
            </select>
          </div>
          <div className="flex gap-3">
            <button className="flex-1 btn-secondary" onClick={onClose}>
              取消
            </button>
            <button className="flex-1 btn-primary flex items-center justify-center gap-2" onClick={handleAdd}>
              <Key size={13} />
              提交授权
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EdgeAuth() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const filtered = edgeDevices.filter((d) => {
    const matchSearch = d.name.includes(search) || d.sn.includes(search);
    const matchStatus = filterStatus === "all" || d.authStatus === filterStatus;
    return matchSearch && matchStatus;
  });

  const handleRevoke = (d: EdgeDevice) => {
    toast.warning(`已吊销设备 ${d.name} 的授权`);
  };

  const handleRenew = (d: EdgeDevice) => {
    toast.success(`设备 ${d.name} 授权续期申请已提交`);
  };

  const handleActivate = (d: EdgeDevice) => {
    toast.success(`设备 ${d.name} 已激活授权`);
  };

  return (
    <div data-cmp="EdgeAuth" className="flex flex-col h-full">
      {/* 顶部状态统计 */}
      <div className="flex items-center gap-4 mb-5">
        {[
          { label: "已授权设备", value: edgeDevices.filter((d) => d.authStatus === "authorized").length, status: "authorized" },
          { label: "待激活", value: edgeDevices.filter((d) => d.authStatus === "pending").length, status: "pending" },
          { label: "授权过期", value: edgeDevices.filter((d) => d.authStatus === "expired").length, status: "expired" },
          { label: "已吊销", value: edgeDevices.filter((d) => d.authStatus === "revoked").length, status: "revoked" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="flex items-center gap-3 flex-1 rounded-lg px-4 py-3"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div
              className="flex items-center justify-center rounded-lg"
              style={{
                width: 36,
                height: 36,
                background:
                  stat.status === "authorized"
                    ? "rgba(16,185,129,0.12)"
                    : stat.status === "pending"
                    ? "rgba(234,179,8,0.12)"
                    : stat.status === "expired"
                    ? "rgba(148,163,184,0.12)"
                    : "rgba(239,68,68,0.12)",
              }}
            >
              {stat.status === "authorized" && <Shield size={18} style={{ color: "var(--success)" }} />}
              {stat.status === "pending" && <Clock size={18} style={{ color: "var(--warning)" }} />}
              {stat.status === "expired" && <AlertTriangle size={18} style={{ color: "var(--muted-foreground)" }} />}
              {stat.status === "revoked" && <XCircle size={18} style={{ color: "var(--destructive)" }} />}
            </div>
            <div>
              <div className="text-xl font-bold" style={{ color: "var(--foreground)" }}>
                {stat.value}
              </div>
              <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                {stat.label}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 工具栏 */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <input
            className="input-tech"
            placeholder="搜索设备名称/SN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 220 }}
          />
          <select
            className="input-tech"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ width: 120 }}
          >
            <option value="all">全部状态</option>
            <option value="authorized">已授权</option>
            <option value="pending">待激活</option>
            <option value="expired">已过期</option>
            <option value="revoked">已吊销</option>
          </select>
        </div>
        <button
          className="flex items-center gap-2 btn-primary"
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={14} />
          新增边缘授权
        </button>
      </div>

      {/* 设备列表 */}
      <div className="flex-1 overflow-y-auto">
        <div className="rounded overflow-hidden" style={{ border: "1px solid var(--border)" }}>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: "var(--muted)", borderBottom: "1px solid var(--border)" }}>
                {["设备名称", "SN序列号", "关联算法", "授权状态", "授权到期", "最近心跳", "操作"].map((h) => (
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
              {filtered.map((device, idx) => {
                const sc = statusConfig[device.authStatus];
                return (
                  <tr
                    key={device.id}
                    style={{
                      background: idx % 2 === 0 ? "var(--card)" : "var(--muted)",
                      borderBottom: "1px solid var(--border)",
                    }}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Server size={14} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
                        <div>
                          <div className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
                            {device.name}
                          </div>
                          <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                            {device.location} · {device.ip}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-xs" style={{ color: "var(--primary)", fontFamily: "monospace" }}>
                        {device.sn}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs" style={{ color: "var(--foreground)" }}>
                        {device.algo}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${sc.className}`}>
                        {sc.icon}
                        {sc.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="text-xs"
                        style={{
                          color:
                            device.authStatus === "expired"
                              ? "var(--destructive)"
                              : "var(--muted-foreground)",
                        }}
                      >
                        {device.authExpiry}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                        {device.lastHeartbeat}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {device.authStatus === "pending" && (
                          <button
                            className="flex items-center gap-1 text-xs btn-primary py-1 px-2"
                            onClick={() => handleActivate(device)}
                          >
                            <Unlock size={11} />
                            激活
                          </button>
                        )}
                        {device.authStatus === "expired" && (
                          <button
                            className="flex items-center gap-1 text-xs py-1 px-2 rounded"
                            style={{
                              background: "rgba(56,189,248,0.1)",
                              color: "var(--primary)",
                              border: "1px solid rgba(56,189,248,0.25)",
                              cursor: "pointer",
                            }}
                            onClick={() => handleRenew(device)}
                          >
                            <RefreshCw size={11} />
                            续期
                          </button>
                        )}
                        {device.authStatus === "authorized" && (
                          <button
                            className="flex items-center gap-1 text-xs py-1 px-2 rounded"
                            style={{
                              background: "rgba(239,68,68,0.08)",
                              color: "var(--destructive)",
                              border: "1px solid rgba(239,68,68,0.2)",
                              cursor: "pointer",
                            }}
                            onClick={() => handleRevoke(device)}
                          >
                            <Lock size={11} />
                            吊销
                          </button>
                        )}
                        {device.authStatus === "revoked" && (
                          <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                            —
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && <AddAuthModal onClose={() => setShowAddModal(false)} />}
    </div>
  );
}
