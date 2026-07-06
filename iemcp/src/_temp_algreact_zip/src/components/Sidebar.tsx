import {
  LayoutGrid,
  Bell,
  Share2,
  PlusCircle,
  Shield,
  Settings2,
  BookOpen,
  Image,
  ChevronDown,
  Radio,
  Zap,
} from "lucide-react";

interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  group?: string;
  badge?: number;
}

interface SidebarProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

const userNavItems: NavItem[] = [
  { id: "algo-library", label: "算法库", icon: <LayoutGrid size={16} />, group: "用户端" },
  { id: "alert-center", label: "告警中心", icon: <Bell size={16} />, group: "用户端", badge: 12 },
  { id: "algo-distribute", label: "算法分发", icon: <Share2 size={16} />, group: "用户端" },
  { id: "algo-import", label: "算法导入", icon: <PlusCircle size={16} />, group: "用户端" },
  { id: "edge-auth", label: "边缘授权", icon: <Shield size={16} />, group: "用户端" },
];

const opsNavItems: NavItem[] = [
  { id: "strategy-config", label: "策略配置中心", icon: <Settings2 size={16} />, group: "运维端" },
  { id: "rule-library", label: "规则引擎中心", icon: <BookOpen size={16} />, group: "运维端" },
  { id: "image-template", label: "图片合成模板", icon: <Image size={16} />, group: "运维端" },
  { id: "computing-access", label: "算力接入", icon: <Zap size={16} />, group: "运维端" },
];

export default function Sidebar({
  activeTab = "algo-library",
  onTabChange = () => {},
}: SidebarProps) {
  return (
    <aside
      data-cmp="Sidebar"
      className="flex flex-col"
      style={{ width: 220, minHeight: "100vh", background: "var(--sidebar)", borderRight: "1px solid var(--sidebar-border)" }}
    >
      {/* Logo区域 */}
      <div className="flex items-center gap-2 px-4 py-4" style={{ borderBottom: "1px solid var(--sidebar-border)" }}>
        <div
          className="flex items-center justify-center rounded"
          style={{ width: 32, height: 32, background: "var(--primary)", borderRadius: 6 }}
        >
          <Radio size={18} style={{ color: "var(--primary-foreground)" }} />
        </div>
        <div>
          <div className="text-sm font-semibold" style={{ color: "var(--foreground)", lineHeight: 1.2 }}>
            无人机管控平台
          </div>
          <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
            算法管理中心
          </div>
        </div>
      </div>

      {/* 导航区 */}
      <nav className="flex-1 overflow-y-auto px-3 py-3">
        {/* 用户端 */}
        <div className="mb-1">
          <div
            className="flex items-center justify-between px-2 py-1.5 mb-1 text-xs font-medium uppercase tracking-wider"
            style={{ color: "var(--muted-foreground)" }}
          >
            <span>用户端</span>
            <ChevronDown size={12} />
          </div>
          {userNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className="w-full flex items-center justify-between px-3 py-2 rounded text-sm mb-0.5 transition-all"
              style={{
                background: activeTab === item.id ? "var(--sidebar-accent)" : "transparent",
                color: activeTab === item.id ? "var(--primary)" : "var(--sidebar-foreground)",
                borderLeft: activeTab === item.id ? `2px solid var(--primary)` : "2px solid transparent",
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <span className="flex items-center gap-2">
                <span style={{ color: activeTab === item.id ? "var(--primary)" : "var(--muted-foreground)" }}>
                  {item.icon}
                </span>
                {item.label}
              </span>
              {item.badge && (
                <span
                  className="text-xs px-1.5 py-0.5 rounded-full"
                  style={{ background: "var(--destructive)", color: "var(--destructive-foreground)", fontSize: 10 }}
                >
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        <div style={{ height: 1, background: "var(--sidebar-border)", margin: "8px 0" }} />

        {/* 运维端 */}
        <div>
          <div
            className="flex items-center justify-between px-2 py-1.5 mb-1 text-xs font-medium uppercase tracking-wider"
            style={{ color: "var(--muted-foreground)" }}
          >
            <span>运维端</span>
            <ChevronDown size={12} />
          </div>
          {opsNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className="w-full flex items-center gap-2 px-3 py-2 rounded text-sm mb-0.5 transition-all"
              style={{
                background: activeTab === item.id ? "var(--sidebar-accent)" : "transparent",
                color: activeTab === item.id ? "var(--primary)" : "var(--sidebar-foreground)",
                borderLeft: activeTab === item.id ? `2px solid var(--primary)` : "2px solid transparent",
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <span style={{ color: activeTab === item.id ? "var(--primary)" : "var(--muted-foreground)" }}>
                {item.icon}
              </span>
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {/* 底部用户信息 */}
      <div
        className="px-4 py-3 flex items-center gap-2"
        style={{ borderTop: "1px solid var(--sidebar-border)" }}
      >
        <div
          className="flex items-center justify-center rounded-full text-xs font-bold"
          style={{ width: 30, height: 30, background: "var(--primary)", color: "var(--primary-foreground)", flexShrink: 0 }}
        >
          管
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm truncate" style={{ color: "var(--foreground)" }}>
            超级管理员
          </div>
          <div className="text-xs truncate" style={{ color: "var(--muted-foreground)" }}>
            admin@uav-platform.com
          </div>
        </div>
      </div>
    </aside>
  );
}
