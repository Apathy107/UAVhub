import { useEffect, useMemo, useState } from "react";
import { Search, LayoutGrid, List, Play, Square, Settings, Tag, ChevronRight, HardHat, Flame, Car, Users, Eye, AlertTriangle, Zap, MoreHorizontal, Plus } from "lucide-react";
import { toast } from "sonner";
import AlgoParamModal from "./AlgoParamModal";
import { type AlgoRecord, loadAlgorithms, saveAlgorithms, subscribeAlgorithms } from "./algoStore";

const statusConfig = {
  running: { label: "运行中", className: "tag-running" },
  stopped: { label: "已停止", className: "tag-stopped" },
  error: { label: "异常", className: "tag-error" },
};

const envColors: Record<string, string> = {
  云端: "var(--info)",
  边缘: "var(--success)",
  机载: "var(--warning)",
};

const ALGORITHM_SCENE_OPTIONS = [
  "交通非现场执法",
  "城市综合治理",
  "交通/高速巡查",
  "施工安全监管",
];

function renderAlgoIcon(iconKey: AlgoRecord["iconKey"]) {
  if (iconKey === "helmet") return <HardHat size={20} />;
  if (iconKey === "fire") return <Flame size={20} />;
  if (iconKey === "car") return <Car size={20} />;
  if (iconKey === "users") return <Users size={20} />;
  if (iconKey === "eye") return <Eye size={20} />;
  if (iconKey === "alert") return <AlertTriangle size={20} />;
  return <Zap size={20} />;
}

export default function AlgoLibrary() {
  const [viewMode, setViewMode] = useState<"card" | "list">("card");
  const [searchText, setSearchText] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterScene, setFilterScene] = useState("all");
  const [algorithms, setAlgorithms] = useState<AlgoRecord[]>(() => loadAlgorithms());
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [modalAlgo, setModalAlgo] = useState<AlgoRecord | null>(null);
  const [modalTitle, setModalTitle] = useState("参数配置");

  useEffect(() => subscribeAlgorithms(() => setAlgorithms(loadAlgorithms())), []);

  const filtered = useMemo(() => algorithms.filter((a) => {
    const matchSearch = a.displayName.includes(searchText)
      || a.name.includes(searchText)
      || a.scene.includes(searchText)
      || a.routeReference.includes(searchText)
      || (a.linkedStrategyConfig || "").includes(searchText);
    const matchStatus = filterStatus === "all" || a.status === filterStatus;
    const matchScene = filterScene === "all" || a.scene === filterScene;
    return matchSearch && matchStatus && matchScene;
  }), [algorithms, searchText, filterStatus, filterScene]);

  const scenes = Array.from(new Set(algorithms.map((a) => a.scene)));

  const persistAlgorithms = (next: AlgoRecord[]) => {
    setAlgorithms(next);
    saveAlgorithms(next);
  };

  const upsertAlgorithm = (nextAlgo: AlgoRecord) => {
    const exists = algorithms.some((item) => item.id === nextAlgo.id);
    const next = exists
      ? algorithms.map((item) => (item.id === nextAlgo.id ? nextAlgo : item))
      : [nextAlgo, ...algorithms];
    persistAlgorithms(next);
  };

  const handleToggleStatus = (algo: AlgoRecord) => {
    const next: AlgoRecord[] = algorithms.map((item) =>
      item.id === algo.id
        ? { ...item, status: (item.status === "running" ? "stopped" : "running") as AlgoRecord["status"] }
        : item,
    );
    persistAlgorithms(next);
    toast.success(`${algo.displayName} 状态已更新`);
  };

  const handleDelete = (algo: AlgoRecord) => {
    persistAlgorithms(algorithms.filter((item) => item.id !== algo.id));
    setOpenMenuId(null);
    toast.success(`已删除算法：${algo.displayName}`);
  };

  const openDetail = (algo: AlgoRecord) => {
    setModalTitle("算法详情");
    setModalAlgo(algo);
    setOpenMenuId(null);
  };

  const openConfig = (algo: AlgoRecord) => {
    setModalTitle("参数配置");
    setModalAlgo(algo);
  };

  const handleCreate = () => {
    const n = algorithms.length + 1;
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const displayName = `新算法-${String(n).padStart(2, "0")}`;
    const draft: AlgoRecord = {
      id: `alg-custom-${Date.now()}`,
      name: `custom_algo_${n}`,
      displayName,
      version: "v1.0.0",
      status: "stopped",
      scene: ALGORITHM_SCENE_OPTIONS[0],
      type: "目标检测",
      confidence: 80,
      iou: 50,
      alertCooldown: 30,
      alertFrames: 3,
      description: "",
      iconKey: "alert",
      deployEnv: ["云端"],
      lastUpdated: `${yyyy}-${mm}-${dd}`,
      routeReference: "",
      llmReviewEnabled: false,
      linkedStrategyConfig: "",
      sourcePackageIds: [],
    };
    setModalTitle("新增算法");
    setModalAlgo(draft);
  };

  return (
    <div data-cmp="AlgoLibrary" className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3 flex-1">
          <div className="relative" style={{ width: 320 }}>
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--muted-foreground)" }} />
            <input className="input-tech w-full pl-8" placeholder="搜索算法名称、场景、航线..." value={searchText} onChange={(e) => setSearchText(e.target.value)} />
          </div>
          <select className="input-tech" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ width: 120 }}>
            <option value="all">全部状态</option>
            <option value="running">运行中</option>
            <option value="stopped">已停止</option>
            <option value="error">异常</option>
          </select>
          <select className="input-tech" value={filterScene} onChange={(e) => setFilterScene(e.target.value)} style={{ width: 170 }}>
            <option value="all">全部场景</option>
            {scenes.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-primary text-xs px-3" onClick={handleCreate}>
            <span className="inline-flex items-center gap-1.5">
              <Plus size={13} />
              新增算法
            </span>
          </button>
          <div className="flex items-center rounded overflow-hidden" style={{ border: "1px solid var(--border)" }}>
          <button onClick={() => setViewMode("card")} className="flex items-center justify-center px-3 py-2 transition-all" style={{ background: viewMode === "card" ? "var(--primary)" : "var(--muted)", color: viewMode === "card" ? "var(--primary-foreground)" : "var(--muted-foreground)" }}>
            <LayoutGrid size={15} />
          </button>
          <button onClick={() => setViewMode("list")} className="flex items-center justify-center px-3 py-2 transition-all" style={{ background: viewMode === "list" ? "var(--primary)" : "var(--muted)", color: viewMode === "list" ? "var(--primary-foreground)" : "var(--muted-foreground)" }}>
            <List size={15} />
          </button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-4">
        <span className="text-sm" style={{ color: "var(--muted-foreground)" }}>共 <span style={{ color: "var(--foreground)", fontWeight: 600 }}>{filtered.length}</span> 个算法</span>
        <span className="text-sm tag-running px-2 py-0.5 rounded-full">{algorithms.filter((a) => a.status === "running").length} 运行中</span>
        <span className="text-sm tag-stopped px-2 py-0.5 rounded-full">{algorithms.filter((a) => a.status === "stopped").length} 已停止</span>
        <span className="text-sm tag-error px-2 py-0.5 rounded-full">{algorithms.filter((a) => a.status === "error").length} 异常</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {viewMode === "card" ? (
          <div className="flex flex-wrap gap-4">
            {filtered.map((algo) => (
              <div key={algo.id} className="card-tech flex flex-col" style={{ width: 320, padding: 16 }}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center rounded" style={{ width: 40, height: 40, background: "var(--accent)", color: "var(--primary)" }}>
                      {renderAlgoIcon(algo.iconKey)}
                    </div>
                    <div>
                      <div className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>{algo.displayName}</div>
                      <div className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>{algo.version} · {algo.type}</div>
                    </div>
                  </div>
                  <div className="relative">
                    <button className="p-1 rounded transition-colors" style={{ color: "var(--muted-foreground)" }} onClick={() => setOpenMenuId((id) => (id === algo.id ? null : algo.id))}>
                      <MoreHorizontal size={16} />
                    </button>
                    {openMenuId === algo.id && (
                      <div className="absolute right-0 top-7 z-10 rounded-md" style={{ background: "var(--card)", border: "1px solid var(--border)", minWidth: 96 }}>
                        <button className="w-full text-left px-3 py-2 text-xs" style={{ color: "var(--destructive)" }} onClick={() => handleDelete(algo)}>删除</button>
                        <button className="w-full text-left px-3 py-2 text-xs" style={{ color: "var(--foreground)" }} onClick={() => openDetail(algo)}>详情</button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${statusConfig[algo.status].className}`}>{statusConfig[algo.status].label}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full flex items-center gap-1" style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}>
                    <Tag size={10} />
                    {algo.scene}
                  </span>
                </div>

                <div className="text-xs mb-2 leading-relaxed" style={{ color: "var(--muted-foreground)" }}>{algo.description}</div>
                <div className="text-xs mb-3 leading-relaxed" style={{ color: "var(--primary)" }}>最优航线参数描述参考：{algo.routeReference}</div>
                <div className="text-xs mb-3 leading-relaxed" style={{ color: "var(--muted-foreground)" }}>
                  关联策略配置：{algo.linkedStrategyConfig || "未关联"}
                </div>

                <div className="flex items-center justify-between text-xs mb-3 px-3 py-2 rounded" style={{ background: "var(--muted)" }}>
                  <div><div style={{ color: "var(--muted-foreground)" }}>置信度</div><div style={{ color: "var(--foreground)", fontWeight: 600 }}>{algo.confidence}%</div></div>
                  <div><div style={{ color: "var(--muted-foreground)" }}>IOU</div><div style={{ color: "var(--foreground)", fontWeight: 600 }}>{algo.iou}%</div></div>
                  <div><div style={{ color: "var(--muted-foreground)" }}>冷却时间</div><div style={{ color: "var(--foreground)", fontWeight: 600 }}>{algo.alertCooldown}s</div></div>
                </div>

                <div className="flex items-center gap-1.5 mb-4">
                  {algo.deployEnv.map((env) => (
                    <span key={env} className="text-xs px-2 py-0.5 rounded" style={{ border: `1px solid ${envColors[env]}`, color: envColors[env], background: `${envColors[env]}18` }}>{env}</span>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded text-xs font-medium transition-all" onClick={() => handleToggleStatus(algo)} style={{ background: algo.status === "running" ? "rgba(239,68,68,0.12)" : "rgba(16,185,129,0.12)", color: algo.status === "running" ? "var(--destructive)" : "var(--success)", border: `1px solid ${algo.status === "running" ? "rgba(239,68,68,0.3)" : "rgba(16,185,129,0.3)"}` }}>
                    {algo.status === "running" ? <Square size={12} /> : <Play size={12} />}
                    {algo.status === "running" ? "停止" : "启动"}
                  </button>
                  <button className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded text-xs font-medium btn-secondary" onClick={() => openConfig(algo)}>
                    <Settings size={12} />
                    配置参数
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded overflow-hidden" style={{ border: "1px solid var(--border)" }}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "var(--muted)", borderBottom: "1px solid var(--border)" }}>
                  <th className="text-left px-4 py-3 text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>算法名称</th>
                  <th className="text-left px-4 py-3 text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>场景</th>
                  <th className="text-left px-4 py-3 text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>状态</th>
                  <th className="text-left px-4 py-3 text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>最优航线参数描述参考</th>
                  <th className="text-left px-4 py-3 text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((algo, idx) => (
                  <tr key={algo.id} style={{ background: idx % 2 === 0 ? "var(--card)" : "var(--muted)", borderBottom: "1px solid var(--border)" }}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span style={{ color: "var(--primary)" }}>{renderAlgoIcon(algo.iconKey)}</span>
                        <div>
                          <div className="font-medium" style={{ color: "var(--foreground)" }}>{algo.displayName}</div>
                          <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>{algo.version}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--foreground)" }}>{algo.scene}</td>
                    <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full ${statusConfig[algo.status].className}`}>{statusConfig[algo.status].label}</span></td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--primary)" }}>{algo.routeReference}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button className="text-xs px-2 py-1 rounded btn-secondary" onClick={() => openConfig(algo)}>配置</button>
                        <button className="text-xs flex items-center gap-1" style={{ color: "var(--primary)", background: "none", border: "none", cursor: "pointer" }} onClick={() => openDetail(algo)}>
                          详情
                          <ChevronRight size={12} />
                        </button>
                        <button className="text-xs px-2 py-1 rounded" style={{ color: "var(--destructive)", border: "1px solid rgba(239,68,68,0.3)", background: "rgba(239,68,68,0.08)" }} onClick={() => handleDelete(algo)}>
                          删除
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalAlgo && (
        <AlgoParamModal
          algo={modalAlgo}
          title={modalTitle}
          onClose={() => setModalAlgo(null)}
          onSave={(nextAlgo) => {
            upsertAlgorithm(nextAlgo);
            setModalAlgo(nextAlgo);
          }}
        />
      )}
    </div>
  );
}
