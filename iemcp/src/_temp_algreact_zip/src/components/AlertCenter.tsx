import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Upload, X, ChevronLeft, ChevronRight, Trash2, LayoutGrid, List, SlidersHorizontal, FileText, Printer, Calendar, MapPin } from "lucide-react";
import { toast } from "sonner";
import { loadAlgorithms, subscribeAlgorithms, type AlgoRecord } from "./algoStore";

type AlertCategory = "交通非现场执法" | "城市综合治理" | "交通/高速巡查" | "施工安全监管";
type AlertCategoryTab = "全部事件" | AlertCategory;
type TrafficStatus = "处罚" | "预警";
type GovStatus = "未下发" | "已下发" | "已处置" | "已归档";

interface AlertDisposalInfo {
  assignee: string;
  accepted: boolean;
  disposeDesc: string;
  disposeImages: string[];
  auditedBy: string;
}

interface AlertItem {
  id: string;
  eventName: string;
  algorithmName: string;
  category: AlertCategory;
  taskName: string;
  deviceNo: string;
  eventType: string;
  position: string;
  locationDetail: string;
  eventAt: number;
  status: TrafficStatus | GovStatus;
  plateOrLocation: string;
  violationInfo: string;
  image: string;
  disposer: string;
  disposal: AlertDisposalInfo;
  llmReviewEnabled: boolean;
  llmReviewResult: "通过" | "驳回" | "待复核";
  llmReviewComment: string;
}

interface BoxRegion {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tags: string[];
}

const ALGO_TO_CATEGORY: Record<string, AlertCategory> = {
  机动车违停: "交通非现场执法",
  "机动车违停（严管路段）": "交通非现场执法",
  实线变道: "交通非现场执法",
  应急车道占用: "交通非现场执法",
  不礼让行人: "交通非现场执法",
  高速倒车识别: "交通非现场执法",
  高速逆行识别: "交通非现场执法",
  烟火识别: "城市综合治理",
  人员聚集: "城市综合治理",
  人流量检测: "城市综合治理",
  车流量检测: "城市综合治理",
  车辆拥堵识别: "城市综合治理",
  建筑垃圾识别: "城市综合治理",
  占道经营识别: "城市综合治理",
  流动摊贩识别: "城市综合治理",
  停车场车辆计数: "城市综合治理",
  渣土车识别: "城市综合治理",
  人员闯入: "城市综合治理",
  慢速车识别: "交通/高速巡查",
  抛洒物识别: "交通/高速巡查",
  道路裂缝识别: "交通/高速巡查",
  施工占道检测: "施工安全监管",
  反光衣识别: "施工安全监管",
  安全帽识别: "施工安全监管",
  人员跌倒识别: "施工安全监管",
};

const categoryTabs: AlertCategoryTab[] = ["全部事件", "交通非现场执法", "城市综合治理", "交通/高速巡查", "施工安全监管"];
const govStatusOptions: GovStatus[] = ["未下发", "已下发", "已处置", "已归档"];

function normalizeStatusFilter(status: string): string {
  return status === "已处理" ? "已处置" : status;
}

function displayStatus(status: TrafficStatus | GovStatus): string {
  return status === "已处置" ? "已处理" : status;
}

function isTrafficCategory(category: AlertCategory) {
  return category === "交通非现场执法" || category === "交通/高速巡查";
}

function categoryByAlgorithm(name: string): AlertCategory {
  return ALGO_TO_CATEGORY[name] || "城市综合治理";
}

function formatDateTime(value: number) {
  const d = new Date(value);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}

function buildMockAlerts(algorithms: AlgoRecord[]): AlertItem[] {
  const now = Date.now();
  const locations = ["朝阳北路与青年路交叉口北200米", "建国路大望桥下", "延安高架沪青平立交", "嘉闵高架徐盈路出口", "虹桥枢纽T2航站楼东侧"];
  return algorithms.map((algo, idx) => {
    const category = categoryByAlgorithm(algo.displayName);
    const eventAt = now - idx * 3600000;
    return {
      id: `EVT-${new Date(eventAt).toISOString().slice(0, 10).replace(/-/g, "")}-${String(idx + 1).padStart(3, "0")}`,
      eventName: `${algo.displayName} 告警`,
      algorithmName: algo.displayName,
      category,
      taskName: `任务-${String((idx % 9) + 1).padStart(2, "0")}`,
      deviceNo: `UAV-${String((idx % 6) + 1).padStart(2, "0")}`,
      eventType: algo.displayName,
      position: idx % 2 === 0 ? `沪A${1000 + idx}` : `路段-${idx + 1}`,
      locationDetail: locations[idx % locations.length],
      eventAt,
      status: isTrafficCategory(category)
        ? ((idx % 2 === 0 ? "处罚" : "预警") as TrafficStatus)
        : govStatusOptions[idx % 4],
      plateOrLocation: idx % 2 === 0 ? `沪A${1000 + idx}` : `路段-${idx + 1}`,
      violationInfo: isTrafficCategory(category) ? `${algo.displayName}违规` : `${algo.displayName}待复核`,
      image: idx % 2 === 0 ? "/enforcement/dayingpu-wf-0.png" : "/enforcement/dayingpu-wf-1.png",
      disposer: ["张三", "李四", "王五", "赵六"][idx % 4],
      disposal: {
        assignee: "",
        accepted: false,
        disposeDesc: "",
        disposeImages: [],
        auditedBy: "",
      },
      llmReviewEnabled: algo.llmReviewEnabled,
      llmReviewResult: algo.llmReviewEnabled ? (idx % 4 === 0 ? "驳回" : idx % 3 === 0 ? "待复核" : "通过") : "待复核",
      llmReviewComment: algo.llmReviewEnabled ? (idx % 4 === 0 ? "大模型判定疑似误报，建议人工复核。" : "大模型复核通过，告警可信度高。") : "",
    };
  });
}

function syncAlertsWithAlgorithms(alerts: AlertItem[], algorithms: AlgoRecord[]): AlertItem[] {
  const algoMap = new Map(algorithms.map((a) => [a.displayName, a]));
  return alerts.map((alert) => {
    const algo = algoMap.get(alert.eventType) || algoMap.get(alert.algorithmName);
    if (!algo) return alert;
    const llmReviewEnabled = algo.llmReviewEnabled;
    return {
      ...alert,
      llmReviewEnabled,
      llmReviewResult: llmReviewEnabled ? alert.llmReviewResult : "待复核",
      llmReviewComment: llmReviewEnabled ? (alert.llmReviewComment || "大模型复核通过，告警可信度高。") : "",
    };
  });
}

function statusStyle(status: AlertItem["status"]) {
  if (status === "处罚") return { color: "#ef4444", bg: "rgba(239,68,68,0.16)" };
  if (status === "预警") return { color: "#d4a017", bg: "rgba(234,179,8,0.16)" };
  if (status === "未下发") return { color: "#94a3b8", bg: "rgba(148,163,184,0.16)" };
  if (status === "已下发") return { color: "#38bdf8", bg: "rgba(56,189,248,0.16)" };
  if (status === "已处置") return { color: "#22c55e", bg: "rgba(34,197,94,0.16)" };
  return { color: "#a78bfa", bg: "rgba(167,139,250,0.16)" };
}

export default function AlertCenter() {
  const [alerts, setAlerts] = useState<AlertItem[]>(() => buildMockAlerts(loadAlgorithms()));
  const [activeCategory, setActiveCategory] = useState<AlertCategoryTab>("全部事件");
  const [viewMode, setViewMode] = useState<"list" | "card">("list");
  const [nameKeyword, setNameKeyword] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [taskFilter, setTaskFilter] = useState("");
  const [deviceFilter, setDeviceFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [violationFilter, setViolationFilter] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [detail, setDetail] = useState<AlertItem | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    return subscribeAlgorithms(() => {
      const latest = loadAlgorithms();
      setAlerts((prev) => syncAlertsWithAlgorithms(prev, latest));
    });
  }, []);

  const filtered = useMemo(() => {
    return alerts.filter((item) => {
      if (activeCategory !== "全部事件" && item.category !== activeCategory) return false;
      if (nameKeyword && !item.eventName.includes(nameKeyword) && !item.algorithmName.includes(nameKeyword)) return false;
      if (statusFilter !== "all" && item.status !== normalizeStatusFilter(statusFilter)) return false;
      if (taskFilter && !item.taskName.includes(taskFilter)) return false;
      if (deviceFilter && !item.deviceNo.includes(deviceFilter)) return false;
      if (locationFilter && !item.locationDetail.includes(locationFilter)) return false;
      if (violationFilter && !item.violationInfo.includes(violationFilter) && !item.eventType.includes(violationFilter)) return false;

      if (dateFrom) {
        const from = new Date(`${dateFrom} 00:00:00`).getTime();
        if (item.eventAt < from) return false;
      }
      if (dateTo) {
        const to = new Date(`${dateTo} 23:59:59`).getTime();
        if (item.eventAt > to) return false;
      }
      return true;
    });
  }, [alerts, activeCategory, nameKeyword, statusFilter, taskFilter, deviceFilter, locationFilter, violationFilter, dateFrom, dateTo]);

  const summary = useMemo(() => {
    const statusMap = new Map<string, number>();
    const typeMap = new Map<string, number>();
    filtered.forEach((item) => {
      statusMap.set(item.status, (statusMap.get(item.status) || 0) + 1);
      typeMap.set(item.eventType, (typeMap.get(item.eventType) || 0) + 1);
    });
    const topType = Array.from(typeMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${Math.round((v / (filtered.length || 1)) * 100)}%`).join("、");
    return { total: filtered.length, statusMap, topType: topType || "—" };
  }, [filtered]);

  const deleteAlert = (id: string) => {
    setAlerts((prev) => prev.filter((item) => item.id !== id));
    toast.success("告警记录已删除");
  };

  const updateAlert = (next: AlertItem) => {
    setAlerts((prev) => prev.map((item) => (item.id === next.id ? next : item)));
    setDetail(next);
  };


  return (
    <div data-cmp="AlertCenter" className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 flex-wrap">
          {categoryTabs.map((tab) => (
            <button key={tab} className={activeCategory === tab ? "btn-primary text-xs px-3 py-1.5" : "btn-secondary text-xs px-3 py-1.5"} onClick={() => setActiveCategory(tab)}>
              {tab}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary text-xs flex items-center gap-1" onClick={() => setReportOpen(true)}>
            <FileText size={13} />
            生成统计报告
          </button>
          <button className="btn-primary text-xs flex items-center gap-1.5" onClick={() => setUploadOpen(true)}>
            <Upload size={13} />
            手动上传事件
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <div className="relative" style={{ width: 220 }}>
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--muted-foreground)" }} />
          <input className="input-tech w-full pl-8" placeholder="按名称检索" value={nameKeyword} onChange={(e) => setNameKeyword(e.target.value)} />
        </div>
        <input type="date" className="input-tech" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} style={{ width: 146 }} />
        <input type="date" className="input-tech" value={dateTo} onChange={(e) => setDateTo(e.target.value)} style={{ width: 146 }} />
        <select className="input-tech" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ width: 132 }}>
          <option value="all">全部状态</option>
          {activeCategory !== "全部事件" && isTrafficCategory(activeCategory) ? (
            <>
              <option value="处罚">处罚</option>
              <option value="预警">预警</option>
            </>
          ) : (
            <>
              {activeCategory === "全部事件" && (
                <>
                  <option value="处罚">处罚</option>
                  <option value="预警">预警</option>
                </>
              )}
              {["未下发", "已下发", "已处理", "已归档"].map((s) => <option key={s} value={s}>{s}</option>)}
            </>
          )}
        </select>
        <button className="btn-secondary text-xs flex items-center gap-1.5" onClick={() => setShowAdvanced((v) => !v)}>
          <SlidersHorizontal size={13} />
          更多筛选
        </button>
        <div className="flex items-center rounded overflow-hidden" style={{ border: "1px solid var(--border)" }}>
          <button onClick={() => setViewMode("list")} className="px-3 py-2" style={{ background: viewMode === "list" ? "var(--primary)" : "var(--muted)", color: viewMode === "list" ? "var(--primary-foreground)" : "var(--muted-foreground)" }}>
            <List size={14} />
          </button>
          <button onClick={() => setViewMode("card")} className="px-3 py-2" style={{ background: viewMode === "card" ? "var(--primary)" : "var(--muted)", color: viewMode === "card" ? "var(--primary-foreground)" : "var(--muted-foreground)" }}>
            <LayoutGrid size={14} />
          </button>
        </div>
      </div>

      {showAdvanced && (
        <div className="grid grid-cols-4 gap-2 mb-3">
          <input className="input-tech" placeholder="任务名称" value={taskFilter} onChange={(e) => setTaskFilter(e.target.value)} />
          <input className="input-tech" placeholder="设备编号" value={deviceFilter} onChange={(e) => setDeviceFilter(e.target.value)} />
          <input className="input-tech" placeholder="位置" value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} />
          <input className="input-tech" placeholder="违法类型" value={violationFilter} onChange={(e) => setViolationFilter(e.target.value)} />
        </div>
      )}

      <div className="text-xs mb-3" style={{ color: "var(--muted-foreground)" }}>当前分类共 {filtered.length} 条告警</div>

      <div className="flex-1 overflow-y-auto">
        {viewMode === "list" ? (
          <div className="rounded overflow-hidden" style={{ border: "1px solid var(--border)" }}>
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "var(--muted)", borderBottom: "1px solid var(--border)" }}>
                  {(activeCategory === "全部事件" || activeCategory === "城市综合治理" || activeCategory === "交通/高速巡查" || activeCategory === "施工安全监管") && (
                    <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)", width: 122 }}>告警图片</th>
                  )}
                  <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>事件名称</th>
                  <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>设备/任务</th>
                  {activeCategory === "全部事件" && (
                    <>
                      <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>事件分类</th>
                      <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>车牌/位置</th>
                      <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>违法/类型</th>
                    </>
                  )}
                  {activeCategory === "交通非现场执法" && (
                    <>
                      <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>车牌/位置</th>
                      <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>违法信息</th>
                    </>
                  )}
                  {activeCategory === "城市综合治理" && (
                    <>
                      <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>事件类型</th>
                      <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>位置</th>
                    </>
                  )}
                  {activeCategory === "交通/高速巡查" && (
                    <>
                      <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>车牌/位置</th>
                      <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>违法信息</th>
                    </>
                  )}
                  {activeCategory === "施工安全监管" && (
                    <>
                      <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>事件类型</th>
                      <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>位置</th>
                    </>
                  )}
                  <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>时间</th>
                  <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>状态</th>
                  <th className="text-left px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item, idx) => {
                  const st = statusStyle(item.status);
                  return (
                    <tr key={item.id} style={{ background: idx % 2 === 0 ? "var(--card)" : "var(--muted)", borderBottom: "1px solid var(--border)" }}>
                      {(activeCategory === "全部事件" || activeCategory === "城市综合治理" || activeCategory === "交通/高速巡查" || activeCategory === "施工安全监管") && (
                        <td className="px-3 py-2">
                          <div style={{ width: 96, aspectRatio: "16 / 9", borderRadius: 4, overflow: "hidden", border: "1px solid var(--border)", background: "var(--muted)" }}>
                            <img src={item.image} alt="告警图片" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          </div>
                        </td>
                      )}
                      <td className="px-3 py-2">
                        <div className="text-xs font-medium" style={{ color: "var(--foreground)" }}>{item.eventName}</div>
                      </td>
                      <td className="px-3 py-2">
                        <div className="text-xs" style={{ color: "var(--foreground)" }}>{item.deviceNo} / {item.taskName}</div>
                      </td>
                      {activeCategory === "全部事件" && (
                        <>
                          <td className="px-3 py-2 text-xs" style={{ color: "var(--foreground)" }}>{item.category}</td>
                          <td className="px-3 py-2 text-xs" style={{ color: "var(--foreground)" }}>{item.plateOrLocation || item.locationDetail}</td>
                          <td className="px-3 py-2 text-xs" style={{ color: "var(--foreground)" }}>
                            {isTrafficCategory(item.category) ? item.violationInfo : item.eventType}
                          </td>
                        </>
                      )}
                      {(activeCategory === "交通非现场执法" || activeCategory === "交通/高速巡查") && (
                        <>
                          <td className="px-3 py-2 text-xs" style={{ color: "var(--foreground)" }}>{item.plateOrLocation}</td>
                          <td className="px-3 py-2 text-xs" style={{ color: "var(--foreground)" }}>{item.violationInfo}</td>
                        </>
                      )}
                      {(activeCategory === "城市综合治理" || activeCategory === "施工安全监管") && (
                        <>
                          <td className="px-3 py-2 text-xs" style={{ color: "var(--foreground)" }}>{item.eventType}</td>
                          <td className="px-3 py-2 text-xs" style={{ color: "var(--foreground)" }}>{item.locationDetail}</td>
                        </>
                      )}
                      <td className="px-3 py-2 text-xs" style={{ color: "var(--muted-foreground)" }}>{formatDateTime(item.eventAt)}</td>
                      <td className="px-3 py-2"><span className="text-xs px-2 py-0.5 rounded-full" style={{ color: st.color, background: st.bg }}>{displayStatus(item.status)}</span></td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <button className="text-xs" style={{ color: "#6366f1" }} onClick={() => setDetail(item)}>详情</button>
                          <button className="text-xs" style={{ color: "#ef4444" }} onClick={() => deleteAlert(item.id)}>删除</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3">
            {filtered.map((item) => {
              const st = statusStyle(item.status);
              return (
                <div key={item.id} className="rounded overflow-hidden" style={{ border: "1px solid var(--border)", background: "var(--card)" }}>
                  <div style={{ aspectRatio: "16 / 9", overflow: "hidden", background: "var(--muted)" }}>
                    <img src={item.image} alt="告警图片" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <div className="p-3">
                    <div className="text-sm font-medium mb-1" style={{ color: "var(--foreground)" }}>{item.eventName}</div>
                    {activeCategory === "全部事件" && (
                      <div className="text-xs mb-1" style={{ color: "var(--primary)" }}>{item.category}</div>
                    )}
                    <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>{item.deviceNo} / {item.taskName}</div>
                    <div className="text-xs mb-2" style={{ color: "var(--muted-foreground)" }}>{formatDateTime(item.eventAt)}</div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs px-2 py-0.5 rounded" style={{ color: st.color, background: st.bg }}>{displayStatus(item.status)}</span>
                      <div className="flex items-center gap-2">
                        <button className="text-xs" style={{ color: "#6366f1" }} onClick={() => setDetail(item)}>详情</button>
                        <button className="text-xs" style={{ color: "#ef4444" }} onClick={() => deleteAlert(item.id)}>删除</button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {uploadOpen && (
        <ManualUploadModal
          defaultCategory={activeCategory === "全部事件" ? "城市综合治理" : activeCategory}
          onClose={() => setUploadOpen(false)}
          onSubmit={(next) => {
            setAlerts((prev) => [{ ...next, id: `EVT-${Date.now()}` }, ...prev]);
            toast.success("手动上传事件已生成记录");
          }}
        />
      )}

      {detail && <AlertDetailModal alert={detail} onClose={() => setDetail(null)} onUpdate={updateAlert} />}

      {reportOpen && (
        <StatsReportModal
          category={activeCategory}
          rows={filtered}
          summary={summary}
          dateFrom={dateFrom}
          dateTo={dateTo}
          onClose={() => setReportOpen(false)}
        />
      )}
    </div>
  );
}

function AlertDetailModal({
  alert,
  onClose,
  onUpdate,
}: {
  alert: AlertItem;
  onClose: () => void;
  onUpdate: (next: AlertItem) => void;
}) {
  const [assignee, setAssignee] = useState(alert.disposal.assignee || "");
  const [disposeDesc, setDisposeDesc] = useState(alert.disposal.disposeDesc || "");
  const [auditBy, setAuditBy] = useState(alert.disposal.auditedBy || "");
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const st = statusStyle(alert.status);
  const roadName = alert.locationDetail.slice(0, 4) || "朝阳北路";
  const district = alert.locationDetail.includes("朝阳") ? "朝阳区" : "城区";
  const violationCode = `10${alert.id.replace(/\D/g, "").slice(-2).padStart(2, "0")}`;
  const segmentCode = `SEG-CY-${alert.id.slice(-3)}`;
  const categoryTag = alert.category === "交通非现场执法" || alert.category === "交通/高速巡查" ? "交通违法" : "城市治理";
  const isTraffic = alert.category === "交通非现场执法" || alert.category === "交通/高速巡查";

  const dispatch = () => {
    if (!assignee) {
      toast.error("请先选择处置人");
      return;
    }
    onUpdate({
      ...alert,
      status: "已下发",
      disposer: assignee,
      disposal: {
        ...alert.disposal,
        assignee,
        accepted: false,
      },
    });
    toast.success("已下发处置任务");
  };

  const acceptTask = () => {
    onUpdate({
      ...alert,
      disposal: {
        ...alert.disposal,
        accepted: true,
      },
    });
    toast.success("处置人已接收任务");
  };

  const uploadDisposal = () => {
    if (!disposeDesc.trim()) {
      toast.error("请填写现场描述");
      return;
    }
    if (alert.disposal.disposeImages.length === 0) {
      toast.error("请上传处置现场图片");
      return;
    }
    onUpdate({
      ...alert,
      status: "已处置",
      disposal: {
        ...alert.disposal,
        accepted: true,
        disposeDesc: disposeDesc.trim(),
      },
    });
    toast.success("处置数据已上传，待上级审核");
  };

  const approveArchive = () => {
    if (!auditBy) {
      toast.error("请选择审核人");
      return;
    }
    onUpdate({
      ...alert,
      status: "已归档",
      disposal: {
        ...alert.disposal,
        auditedBy: auditBy,
      },
    });
    toast.success("审核确认完成，已归档");
  };

  const uploadEvidence = (files: FileList | null) => {
    const list = Array.from(files || []);
    if (list.length === 0) return;
    const urls = list.map((f) => URL.createObjectURL(f));
    onUpdate({
      ...alert,
      disposal: {
        ...alert.disposal,
        disposeImages: [...alert.disposal.disposeImages, ...urls],
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.55)" }}>
      <div className="rounded-lg overflow-hidden flex" style={{ width: 1120, maxHeight: "94vh", background: "var(--card)", border: "1px solid var(--border)" }}>
        <div style={{ width: 470, borderRight: "1px solid var(--border)", background: "var(--muted)" }}>
          <div style={{ aspectRatio: "16 / 9", position: "relative", background: "#020617" }}>
            <img src={alert.image} alt="Event" style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.88 }} />
            <div style={{ position: "absolute", right: 10, top: 10, borderRadius: 6, padding: "4px 8px", fontSize: 11, fontWeight: 600, background: "#ff0033", color: "#fff" }}>抓拍画面</div>
            <div style={{ position: "absolute", left: 16, bottom: 14, color: "#e2e8f0", fontSize: 12 }}>原图</div>
          </div>
          <div style={{ padding: 16 }}>
            <div className="flex items-center gap-2 mb-3 text-sm font-semibold" style={{ color: "var(--foreground)" }}>
              <MapPin size={14} style={{ color: "var(--primary)" }} />
              地理位置
            </div>
            <div className="rounded-lg flex items-center justify-center text-center" style={{ aspectRatio: "4 / 3", border: "1px solid var(--border)", background: "var(--card)", color: "var(--muted-foreground)", fontSize: 14 }}>
              <div>
                地图载入中...
                <div style={{ fontSize: 12, marginTop: 6 }}>116.1923, 39.9812</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          <div className="px-6 py-3" style={{ borderBottom: "1px solid var(--border)" }}>
            <div className="text-[10px] mb-1" style={{ color: "#7c3aed" }}>{categoryTag}</div>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-semibold leading-tight" style={{ color: "var(--foreground)" }}>
                {alert.eventName}
                <span className="ml-2 text-base font-normal" style={{ color: "var(--muted-foreground)" }}>#{alert.id}</span>
              </div>
              <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--muted-foreground)" }}><X size={22} /></button>
            </div>
          </div>

          <div className="px-6 py-3 overflow-y-auto" style={{ maxHeight: "calc(94vh - 84px)" }}>
            <div className="rounded-lg px-4 py-2 mb-3 flex items-center gap-4" style={{ border: "1px solid var(--border)", background: "var(--muted)" }}>
              <span className="text-[11px] px-2.5 py-1 rounded-full" style={{ color: st.color, background: st.bg }}>{alert.status}</span>
              <div className="flex items-center gap-2 text-[11px]" style={{ color: "var(--muted-foreground)" }}>
                <Calendar size={14} />
                {formatDateTime(alert.eventAt)}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-y-3 gap-x-8">
              <div><div className="text-[11px] mb-0.5" style={{ color: "var(--muted-foreground)" }}>任务名称</div><div className="text-sm font-semibold leading-5" style={{ color: "var(--foreground)" }}>{alert.taskName}</div></div>
              <div><div className="text-[11px] mb-0.5" style={{ color: "var(--muted-foreground)" }}>设备编号</div><div className="text-sm font-semibold leading-5" style={{ color: "var(--foreground)" }}>{alert.deviceNo}</div></div>
              <div><div className="text-[11px] mb-0.5" style={{ color: "var(--muted-foreground)" }}>事件类型</div><div className="text-sm font-semibold leading-5" style={{ color: "var(--foreground)" }}>{alert.eventType}</div></div>
              <div><div className="text-[11px] mb-0.5" style={{ color: "var(--muted-foreground)" }}>事件地址</div><div className="text-sm font-semibold leading-5" style={{ color: "var(--foreground)" }}>{alert.locationDetail}</div></div>
              <div><div className="text-[11px] mb-0.5" style={{ color: "var(--muted-foreground)" }}>车牌号码</div><div className="text-sm font-semibold leading-5" style={{ color: "var(--foreground)" }}>{alert.plateOrLocation}</div></div>
              <div><div className="text-[11px] mb-0.5" style={{ color: "var(--muted-foreground)" }}>违法代码</div><div className="text-sm font-semibold leading-5" style={{ color: "var(--foreground)" }}>{violationCode}</div></div>
              <div><div className="text-[11px] mb-0.5" style={{ color: "var(--muted-foreground)" }}>违法道路</div><div className="text-sm font-semibold leading-5" style={{ color: "var(--foreground)" }}>{roadName}</div></div>
              <div><div className="text-[11px] mb-0.5" style={{ color: "var(--muted-foreground)" }}>行政区划</div><div className="text-sm font-semibold leading-5" style={{ color: "var(--foreground)" }}>{district}</div></div>
              <div><div className="text-[11px] mb-0.5" style={{ color: "var(--muted-foreground)" }}>路段代码</div><div className="text-sm font-semibold leading-5" style={{ color: "var(--foreground)" }}>{segmentCode}</div></div>
            </div>

            {alert.llmReviewEnabled && (
              <div className="mt-3 rounded p-3" style={{ border: "1px solid var(--border)", background: "var(--muted)" }}>
                <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>大模型复核结果</div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs px-2 py-0.5 rounded" style={{ background: alert.llmReviewResult === "驳回" ? "rgba(239,68,68,0.15)" : alert.llmReviewResult === "通过" ? "rgba(16,185,129,0.15)" : "rgba(148,163,184,0.15)", color: alert.llmReviewResult === "驳回" ? "var(--destructive)" : alert.llmReviewResult === "通过" ? "var(--success)" : "var(--muted-foreground)" }}>
                    {alert.llmReviewResult}
                  </span>
                </div>
                <div className="text-xs" style={{ color: "var(--foreground)" }}>{alert.llmReviewComment || "暂无复核说明"}</div>
              </div>
            )}

            {!isTraffic && (
              <div className="mt-3 rounded p-3" style={{ border: "1px solid var(--border)", background: "var(--card)" }}>
                <div className="text-xs mb-2" style={{ color: "var(--muted-foreground)" }}>处置流程</div>
                <div className="text-xs mb-2" style={{ color: "var(--foreground)" }}>处置人：{alert.disposal.assignee || "-"}</div>
                <div className="text-xs mb-2" style={{ color: "var(--foreground)" }}>任务接收：{alert.disposal.accepted ? "已接收" : "未接收"}</div>
                <div className="text-xs mb-2" style={{ color: "var(--foreground)" }}>处置描述：{alert.disposal.disposeDesc || "-"}</div>
                {alert.disposal.disposeImages.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {alert.disposal.disposeImages.map((src, idx) => (
                      <button key={`${src}-${idx}`} onClick={() => setPreviewImage(src)} style={{ width: 96, aspectRatio: "16/9", borderRadius: 4, overflow: "hidden", border: "1px solid var(--border)" }}>
                        <img src={src} alt="处置图" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </button>
                    ))}
                  </div>
                )}

                {alert.status === "未下发" && (
                  <div className="grid grid-cols-[1fr_120px] gap-2 mb-2">
                    <select className="input-tech text-xs" value={assignee} onChange={(e) => setAssignee(e.target.value)}>
                      <option value="">请选择处置人</option>
                      <option value="张三">张三</option>
                      <option value="李四">李四</option>
                      <option value="王五">王五</option>
                    </select>
                    <button className="btn-primary text-xs" onClick={dispatch}>立即处置</button>
                  </div>
                )}

                {alert.status === "已下发" && (
                  <div className="space-y-2 mb-2">
                    {!alert.disposal.accepted && (
                      <button className="btn-secondary text-xs" onClick={acceptTask}>处置人接受任务</button>
                    )}
                    {alert.disposal.accepted && (
                      <>
                        <textarea className="input-tech w-full text-xs" rows={2} placeholder="填写现场描述..." value={disposeDesc} onChange={(e) => setDisposeDesc(e.target.value)} style={{ resize: "none" }} />
                        <input className="input-tech w-full text-xs" type="file" accept="image/*" multiple onChange={(e) => uploadEvidence(e.target.files)} />
                        <button className="btn-primary text-xs" onClick={uploadDisposal}>提交处置数据</button>
                      </>
                    )}
                  </div>
                )}

                {alert.status === "已处置" && (
                  <div className="grid grid-cols-[1fr_120px] gap-2">
                    <select className="input-tech text-xs" value={auditBy} onChange={(e) => setAuditBy(e.target.value)}>
                      <option value="">请选择审核人</option>
                      <option value="上级审核员A">上级审核员A</option>
                      <option value="上级审核员B">上级审核员B</option>
                    </select>
                    <button className="btn-primary text-xs" onClick={approveArchive}>审核归档</button>
                  </div>
                )}

                {alert.status === "已归档" && (
                  <div className="text-xs" style={{ color: "var(--success)" }}>归档完成，审核人：{alert.disposal.auditedBy || "-"}</div>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
      {previewImage && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center" style={{ background: "rgba(0,0,0,0.7)" }} onClick={() => setPreviewImage(null)}>
          <div style={{ width: "70vw", maxWidth: 960, aspectRatio: "16 / 9", borderRadius: 8, overflow: "hidden", border: "1px solid var(--border)" }} onClick={(e) => e.stopPropagation()}>
            <img src={previewImage} alt="大图预览" style={{ width: "100%", height: "100%", objectFit: "contain", background: "#000" }} />
          </div>
        </div>
      )}
    </div>
  );
}

function StatsReportModal({
  category,
  rows,
  summary,
  dateFrom,
  dateTo,
  onClose,
}: {
  category: AlertCategoryTab;
  rows: AlertItem[];
  summary: { total: number; statusMap: Map<string, number>; topType: string };
  dateFrom: string;
  dateTo: string;
  onClose: () => void;
}) {
  const reportRef = useRef<HTMLDivElement | null>(null);

  const handlePrint = () => {
    if (!reportRef.current) return;
    const w = window.open("", "_blank", "width=1024,height=768");
    if (!w) return;
    w.document.write(`
      <html>
      <head>
        <title>AI识别事件列表统计报告</title>
        <style>
          body { font-family: "Microsoft YaHei", sans-serif; margin: 0; padding: 24px; background:#fff; color:#111827; }
          h1 { text-align:center; font-size:42px; margin: 18px 0 26px; }
          table { width:100%; border-collapse: collapse; font-size:12px; }
          th,td { border:1px solid #222; padding:6px 8px; text-align:left; vertical-align:top; }
          th { background:#f3f4f6; }
        </style>
      </head>
      <body>${reportRef.current.innerHTML}</body>
      </html>
    `);
    w.document.close();
    w.focus();
    w.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.55)" }}>
      <div className="rounded-lg overflow-hidden flex flex-col" style={{ width: 980, maxHeight: "92vh", background: "#f4f5f7", border: "1px solid #d1d5db" }}>
        <div className="px-5 py-3 flex items-center justify-between" style={{ background: "#ffffff", borderBottom: "1px solid #e5e7eb" }}>
          <div className="text-xl font-semibold text-slate-800">报告预览</div>
          <div className="flex items-center gap-3">
            <button className="btn-primary text-xs flex items-center gap-1.5" onClick={handlePrint}>
              <Printer size={13} />
              打印 / 保存PDF
            </button>
            <button onClick={onClose} style={{ border: "none", background: "none", color: "#6b7280" }}><X size={18} /></button>
          </div>
        </div>

        <div className="p-8 overflow-y-auto">
          <div ref={reportRef} className="mx-auto" style={{ width: 820, background: "#fff", padding: "42px 48px", minHeight: 1060 }}>
            <h1 style={{ textAlign: "center", fontSize: 42, fontWeight: 700, margin: "12px 0 36px", color: "#111827" }}>AI 识别事件列表统计报告</h1>

            <div style={{ fontSize: 18, lineHeight: 1.9, marginBottom: 26 }}>
              <div><strong>报告周期：</strong> 自 {dateFrom || "2023/10/27"} 至 {dateTo || "2023/10/27"}</div>
              <div><strong>生成时间：</strong> {new Date().getFullYear()}年{new Date().getMonth() + 1}月{new Date().getDate()}日</div>
              <div><strong>数据来源：</strong> 无人机智能巡检系统</div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 32, fontWeight: 700, marginBottom: 10 }}>一、 报告概览</div>
              <div style={{ fontSize: 18, lineHeight: 1.9 }}>
                <div style={{ marginBottom: 8 }}>本报告统计了在选定周期内，无人机自动识别并上报的各类事件的总体情况。</div>
                <ul style={{ margin: 0, paddingLeft: 24 }}>
                  <li>事件总数：{summary.total} 起</li>
                  <li>
                    按处置状态统计：
                    <ul style={{ margin: 0, paddingLeft: 24 }}>
                      {Array.from(summary.statusMap.entries()).map(([k, v]) => <li key={k}>{k}：{v} 起</li>)}
                    </ul>
                  </li>
                  <li>主要事件类型分布：（{summary.topType}）</li>
                </ul>
              </div>
            </div>

            <div>
              <div style={{ fontSize: 32, fontWeight: 700, marginBottom: 10 }}>二、 详细事件列表</div>
              <div style={{ fontSize: 18, marginBottom: 12 }}>以下表格列出了所有识别到的事件的详细信息。</div>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "#f3f4f6" }}>
                    <th style={{ border: "1px solid #111", padding: "6px 8px" }}>序号</th>
                    <th style={{ border: "1px solid #111", padding: "6px 8px" }}>事件编号</th>
                    <th style={{ border: "1px solid #111", padding: "6px 8px" }}>事件名称</th>
                    <th style={{ border: "1px solid #111", padding: "6px 8px" }}>任务/设备</th>
                    <th style={{ border: "1px solid #111", padding: "6px 8px" }}>车牌</th>
                    <th style={{ border: "1px solid #111", padding: "6px 8px" }}>处置状态</th>
                    <th style={{ border: "1px solid #111", padding: "6px 8px" }}>事件地址</th>
                    <th style={{ border: "1px solid #111", padding: "6px 8px" }}>时间</th>
                    <th style={{ border: "1px solid #111", padding: "6px 8px" }}>类型</th>
                    <th style={{ border: "1px solid #111", padding: "6px 8px" }}>经纬度</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 16).map((row, idx) => (
                    <tr key={row.id}>
                      <td style={{ border: "1px solid #111", padding: "6px 8px" }}>{idx + 1}</td>
                      <td style={{ border: "1px solid #111", padding: "6px 8px" }}>{row.id}</td>
                      <td style={{ border: "1px solid #111", padding: "6px 8px" }}>{row.eventName}</td>
                      <td style={{ border: "1px solid #111", padding: "6px 8px" }}>{row.taskName} / {row.deviceNo}</td>
                      <td style={{ border: "1px solid #111", padding: "6px 8px" }}>{row.plateOrLocation}</td>
                      <td style={{ border: "1px solid #111", padding: "6px 8px" }}>{row.status}</td>
                      <td style={{ border: "1px solid #111", padding: "6px 8px" }}>{row.locationDetail}</td>
                      <td style={{ border: "1px solid #111", padding: "6px 8px" }}>{formatDateTime(row.eventAt)}</td>
                      <td style={{ border: "1px solid #111", padding: "6px 8px" }}>{row.eventType}</td>
                      <td style={{ border: "1px solid #111", padding: "6px 8px" }}>116.{5123 + idx},39.9{120 + idx}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ marginTop: 12, fontSize: 12, color: "#6b7280" }}>分类：{category}（仅展示当前筛选条件下的数据）</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ManualUploadModal({
  defaultCategory,
  onClose,
  onSubmit,
}: {
  defaultCategory: AlertCategory;
  onClose: () => void;
  onSubmit: (item: Omit<AlertItem, "id">) => void;
}) {
  const [step, setStep] = useState(1);
  const [source, setSource] = useState("asset");
  const [imageUrl, setImageUrl] = useState("/enforcement/dayingpu-wf-0.png");
  const [uploadedFileName, setUploadedFileName] = useState("person01.jpg");
  const [boxes, setBoxes] = useState<BoxRegion[]>([]);
  const [activeBoxId, setActiveBoxId] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState("");
  const [draft, setDraft] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [start, setStart] = useState<{ x: number; y: number } | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [form, setForm] = useState({
    eventName: "",
    taskName: "",
    deviceNo: "",
    eventType: "",
    location: "",
    time: formatDateTime(Date.now()),
    status: "未下发" as GovStatus,
    plate: "",
    disposer: "",
  });

  const activeBox = boxes.find((b) => b.id === activeBoxId) || null;

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setStart({ x, y });
    setDraft({ x, y, w: 0, h: 0 });
  };

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!start || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setDraft({ x: Math.min(start.x, x), y: Math.min(start.y, y), w: Math.abs(x - start.x), h: Math.abs(y - start.y) });
  };

  const onMouseUp = () => {
    if (!draft || draft.w < 0.02 || draft.h < 0.02) {
      setDraft(null);
      setStart(null);
      return;
    }
    const id = `box-${Date.now()}`;
    setBoxes((prev) => [...prev, { id, ...draft, tags: [] }]);
    setActiveBoxId(id);
    setDraft(null);
    setStart(null);
  };

  const addTag = () => {
    if (!activeBoxId || !tagInput.trim()) return;
    setBoxes((prev) => prev.map((b) => (b.id === activeBoxId ? { ...b, tags: [...b.tags, tagInput.trim()] } : b)));
    setTagInput("");
  };

  const submit = () => {
    const category = categoryByAlgorithm(form.eventType || form.eventName) || defaultCategory;
    const traffic = isTrafficCategory(category);
    const eventAt = Date.parse(form.time.replace(/\//g, "-")) || Date.now();
    onSubmit({
      eventName: form.eventName || "手动上传事件",
      algorithmName: form.eventType || form.eventName || "手动标注",
      category,
      taskName: form.taskName || "手动上传任务",
      deviceNo: form.deviceNo || "UAV-00",
      eventType: form.eventType || form.eventName || "未分类事件",
      position: form.plate || form.location || "-",
      locationDetail: form.location || "未填写位置",
      eventAt,
      status: traffic ? "预警" : form.status,
      plateOrLocation: form.plate || form.location || "-",
      violationInfo: traffic ? "手动上传待复核" : "手动上传待下发",
      image: imageUrl,
      disposer: form.disposer || "待分配",
      disposal: {
        assignee: "",
        accepted: false,
        disposeDesc: "",
        disposeImages: [],
        auditedBy: "",
      },
      llmReviewEnabled: false,
      llmReviewResult: "待复核",
      llmReviewComment: "",
    });
    onClose();
  };

  const stepTitles = ["上传图片", "拉框标注", "填写信息"];
  const isLocalSource = source === "local";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.55)" }}>
      <div className="rounded-lg flex flex-col overflow-hidden" style={{ width: 1060, maxHeight: "94vh", background: "var(--card)", border: "1px solid var(--border)" }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid var(--border)", background: "var(--muted)" }}>
          <div className="font-semibold text-2xl" style={{ color: "var(--foreground)" }}>手动上传事件</div>
          <button onClick={onClose} style={{ border: "none", background: "none", color: "var(--muted-foreground)" }}><X size={16} /></button>
        </div>

        <div className="px-5 py-3 flex items-center gap-3" style={{ borderBottom: "1px solid var(--border)", background: "var(--card)" }}>
          {stepTitles.map((title, idx) => {
            const num = idx + 1;
            const active = step === num;
            const done = step > num;
            return (
              <div key={title} className="flex items-center">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-flex items-center justify-center rounded-full text-xs font-semibold"
                    style={{
                      width: 22,
                      height: 22,
                      color: done || active ? "var(--primary-foreground)" : "var(--muted-foreground)",
                      background: done || active ? "var(--primary)" : "var(--muted)",
                    }}
                  >
                    {num}
                  </span>
                  <span className="text-sm" style={{ color: active ? "var(--foreground)" : "var(--muted-foreground)" }}>{title}</span>
                </div>
                {idx < stepTitles.length - 1 && (
                  <span style={{ width: 42, height: 1, margin: "0 10px", background: "var(--border)" }} />
                )}
              </div>
            );
          })}
        </div>

        <div className="px-5 py-4 flex-1 overflow-y-auto">
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "asset", label: "从数据资产库" },
                  { id: "local", label: "从本地上传" },
                  { id: "third", label: "从第三方数据源获取" },
                ].map((item) => (
                  <button key={item.id} className="text-left px-3 py-3 rounded" style={{ border: source === item.id ? "1px solid var(--primary)" : "1px solid var(--border)", background: source === item.id ? "var(--accent)" : "var(--muted)" }} onClick={() => setSource(item.id)}>
                    <div className="text-sm font-medium">{item.label}</div>
                  </button>
                ))}
              </div>

              <div className="rounded-lg p-6" style={{ border: "1px dashed var(--primary)", background: "color-mix(in srgb, var(--primary) 8%, var(--card))" }}>
                <div className="mx-auto rounded-md overflow-hidden" style={{ width: 310, aspectRatio: "4 / 3", border: "1px solid var(--border)", background: "var(--muted)" }}>
                  <img src={imageUrl} alt="上传图片预览" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
                <div className="mt-3 text-center text-sm" style={{ color: "var(--success)" }}>图片已上传：{uploadedFileName}</div>
                <div className="mt-2 text-center text-xs" style={{ color: "var(--muted-foreground)" }}>点击或拖拽可重新选择图片</div>
                <div className="mt-4 flex items-center justify-center gap-2">
                  {isLocalSource ? (
                    <label className="btn-secondary text-xs cursor-pointer">
                      选择本地图片
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setImageUrl(URL.createObjectURL(file));
                            setUploadedFileName(file.name);
                          }
                        }}
                      />
                    </label>
                  ) : (
                    <button
                      className="btn-secondary text-xs"
                      onClick={() => {
                        setImageUrl("/enforcement/dayingpu-wf-0.png");
                        setUploadedFileName("person01.jpg");
                        toast.success("已模拟选择数据");
                      }}
                    >
                      选择数据
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm" style={{ color: "var(--foreground)" }}>标注工具：</span>
                  <button className="btn-primary text-xs px-3 py-1.5">拉框标注</button>
                  <button className="btn-secondary text-xs px-3 py-1.5">选择</button>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full" style={{ color: "var(--primary)", background: "var(--accent)" }}>已标注 {boxes.length} 个区域</span>
              </div>

              <div className="rounded-lg p-3" style={{ border: "1px solid var(--border)", background: "var(--muted)" }}>
                <div ref={boardRef} onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp} className="relative" style={{ height: 500, border: "1px solid var(--border)", borderRadius: 8, overflow: "hidden", background: "#081e44", cursor: "crosshair" }}>
                  <img src={imageUrl} alt="上传图片" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                  {boxes.map((b, idx) => (
                    <button key={b.id} onClick={() => setActiveBoxId(b.id)} style={{ position: "absolute", left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${b.w * 100}%`, height: `${b.h * 100}%`, border: `2px dashed ${activeBoxId === b.id ? "#a855f7" : "#f59e0b"}`, background: "transparent" }}>
                      <span style={{ position: "absolute", left: 0, top: -18, padding: "0 4px", fontSize: 11, background: "#111827", color: "#fff" }}>#{idx + 1}</span>
                    </button>
                  ))}
                  {draft && <div style={{ position: "absolute", left: `${draft.x * 100}%`, top: `${draft.y * 100}%`, width: `${draft.w * 100}%`, height: `${draft.h * 100}%`, border: "2px dashed #f59e0b" }} />}
                </div>
              </div>

              <div className="rounded p-3" style={{ border: "1px solid var(--border)", background: "var(--card)" }}>
                <div className="text-xs mb-2" style={{ color: "var(--muted-foreground)" }}>
                  为#{activeBox ? boxes.findIndex((item) => item.id === activeBox.id) + 1 : 1} 添加标注标签（可选）：
                </div>
                <div className="flex gap-2 mb-3">
                  <input className="input-tech flex-1" placeholder="如：嫌疑车辆、违规区域..." value={tagInput} onChange={(e) => setTagInput(e.target.value)} />
                  <button className="btn-primary text-xs px-3" onClick={addTag}>确认</button>
                </div>
                <div className="text-xs mb-2" style={{ color: "var(--muted-foreground)" }}>标注区域列表</div>
                <div className="rounded p-2 space-y-2" style={{ border: "1px solid var(--border)", background: "var(--muted)" }}>
                  {boxes.length === 0 && (
                    <div className="text-xs text-center py-2" style={{ color: "var(--muted-foreground)" }}>尚未标注区域</div>
                  )}
                  {boxes.map((b, idx) => (
                    <div key={b.id} className="flex items-center justify-between rounded px-2 py-1.5" style={{ background: activeBoxId === b.id ? "var(--accent)" : "var(--card)", border: "1px solid var(--border)" }}>
                      <button className="text-xs" style={{ color: "var(--foreground)" }} onClick={() => setActiveBoxId(b.id)}>
                        #{idx + 1}（{b.tags.length ? b.tags.join("、") : "无标签"}）
                      </button>
                      <button onClick={() => setBoxes((prev) => prev.filter((item) => item.id !== b.id))} style={{ border: "none", background: "none", color: "var(--destructive)" }}><Trash2 size={12} /></button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded p-3 flex items-center gap-3" style={{ border: "1px solid var(--border)", background: "var(--muted)" }}>
                <div className="rounded overflow-hidden" style={{ width: 120, aspectRatio: "16 / 9", border: "1px solid var(--border)" }}>
                  <img src={imageUrl} alt="已上传图片" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
                <div>
                  <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>已上传图片</div>
                  <div className="text-sm font-medium" style={{ color: "var(--foreground)" }}>{uploadedFileName}</div>
                  <div className="text-xs mt-1" style={{ color: "var(--primary)" }}>标注区域：{boxes.length} 个</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>事件名称 *</div>
                  <input className="input-tech w-full" placeholder="如：行人上高速" value={form.eventName} onChange={(e) => setForm((p) => ({ ...p, eventName: e.target.value }))} />
                </div>
                <div className="col-span-1">
                  <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>事件类型 *</div>
                  <input className="input-tech w-full" placeholder="如：应急车道占用" value={form.eventType} onChange={(e) => setForm((p) => ({ ...p, eventType: e.target.value }))} />
                </div>
                <div className="col-span-1">
                  <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>处置状态</div>
                  <select className="input-tech w-full" value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as GovStatus }))}>
                    {govStatusOptions.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>

                <div className="col-span-3">
                  <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>事件地址 *</div>
                  <input className="input-tech w-full" placeholder="如：G4京港澳高速北京方向25km处" value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} />
                </div>

                <div className="col-span-1">
                  <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>任务名称</div>
                  <input className="input-tech w-full" placeholder="搜索任务名称..." value={form.taskName} onChange={(e) => setForm((p) => ({ ...p, taskName: e.target.value }))} />
                </div>
                <div className="col-span-1">
                  <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>设备编号</div>
                  <input className="input-tech w-full" placeholder="如：UAV-Fixed-05" value={form.deviceNo} onChange={(e) => setForm((p) => ({ ...p, deviceNo: e.target.value }))} />
                </div>
                <div className="col-span-1">
                  <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>车牌信息</div>
                  <input className="input-tech w-full" placeholder="如：冀A 12345" value={form.plate} onChange={(e) => setForm((p) => ({ ...p, plate: e.target.value }))} />
                </div>

                <div className="col-span-1">
                  <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>处置人</div>
                  <input className="input-tech w-full" placeholder="如：李四" value={form.disposer} onChange={(e) => setForm((p) => ({ ...p, disposer: e.target.value }))} />
                </div>
                <div className="col-span-2">
                  <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>时间</div>
                  <input className="input-tech w-full" placeholder="YYYY-MM-DD HH:mm:ss" value={form.time} onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))} />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3 flex items-center justify-between" style={{ borderTop: "1px solid var(--border)", background: "var(--muted)" }}>
          <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
            {step === 2 ? "在图片上拖拽鼠标标注违规标注框（可跳过）" : "请填写必填字段（带 * 号）"}
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-secondary text-xs flex items-center gap-1" disabled={step === 1} onClick={() => setStep((s) => Math.max(1, s - 1))}>
              <ChevronLeft size={12} />
              上一步
            </button>
            <button className="btn-secondary text-xs" onClick={onClose}>取消</button>
            {step < 3 ? (
              <button className="btn-primary text-xs flex items-center gap-1" onClick={() => setStep((s) => Math.min(3, s + 1))}>
                下一步：{step === 1 ? "拉框标注" : "填写信息"}
                <ChevronRight size={12} />
              </button>
            ) : (
              <button className="btn-primary text-xs" onClick={submit}>提交生成记录</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
