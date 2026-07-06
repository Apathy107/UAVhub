export type AlgoStatus = "running" | "stopped" | "error";

export interface AlgoRecord {
  id: string;
  name: string;
  displayName: string;
  version: string;
  status: AlgoStatus;
  scene: string;
  type: string;
  confidence: number;
  iou: number;
  alertCooldown: number;
  alertFrames: number;
  description: string;
  iconKey: "helmet" | "fire" | "car" | "users" | "eye" | "alert" | "zap";
  deployEnv: string[];
  lastUpdated: string;
  routeReference: string;
  llmReviewEnabled: boolean;
  linkedStrategyConfig: string;
  /** 组合算法所关联的原始算法包 ID 列表 */
  sourcePackageIds: string[];
}

const STORAGE_KEY = "algorithm_library_records_v1";
const UPDATE_EVENT = "algorithm-library-updated";
const REQUIRED_ALGOS = new Set([
  "机动车违停",
  "机动车违停（严管路段）",
  "实线变道",
  "应急车道占用",
  "不礼让行人",
  "高速倒车识别",
  "高速逆行识别",
  "慢速车识别",
  "抛洒物识别",
  "道路裂缝识别",
  "烟火识别",
  "人员聚集",
  "人流量检测",
  "车流量检测",
  "车辆拥堵识别",
  "建筑垃圾识别",
  "占道经营识别",
  "流动摊贩识别",
  "停车场车辆计数",
  "渣土车识别",
  "人员闯入",
  "施工占道检测",
  "反光衣识别",
  "安全帽识别",
  "人员跌倒识别",
]);

function createAlgo(
  id: number,
  displayName: string,
  scene: string,
  type: string,
  iconKey: AlgoRecord["iconKey"],
  routeReference: string,
): AlgoRecord {
  return {
    id: `alg-${String(id).padStart(3, "0")}`,
    name: `algo_${id}_${displayName.replace(/[^\w\u4e00-\u9fa5]/g, "").toLowerCase()}`,
    displayName,
    version: "v1.0.0",
    status: id % 9 === 0 ? "error" : id % 4 === 0 ? "stopped" : "running",
    scene,
    type,
    confidence: 72 + (id % 18),
    iou: 38 + (id % 20),
    alertCooldown: 10 + (id % 6) * 10,
    alertFrames: 2 + (id % 5),
    description: `${displayName}算法，用于${scene}场景的智能识别与预警。`,
    iconKey,
    deployEnv: id % 3 === 0 ? ["云端", "边缘", "机载"] : id % 2 === 0 ? ["云端", "边缘"] : ["云端"],
    lastUpdated: "2026-04-21",
    routeReference,
    llmReviewEnabled: id % 3 !== 0,
    linkedStrategyConfig: "默认策略模板",
    sourcePackageIds: [],
  };
}

const defaultAlgorithms: AlgoRecord[] = [
  createAlgo(1, "机动车违停", "交通非现场执法", "行为分析", "car", "道路走廊巡查；高度 70m；速度 8m/s；重点路口悬停 10s"),
  createAlgo(2, "机动车违停（严管路段）", "交通非现场执法", "行为分析", "car", "严管路段往返巡航；高度 65m；速度 7m/s；高峰时段加密复飞"),
  createAlgo(3, "实线变道", "交通非现场执法", "行为分析", "car", "沿车道线平行巡航；高度 75m；速度 9m/s；匝道口慢速穿越"),
  createAlgo(4, "应急车道占用", "交通非现场执法", "行为分析", "car", "沿高速应急车道跟踪；高度 85m；速度 10m/s；节点悬停 6s"),
  createAlgo(5, "不礼让行人", "交通非现场执法", "行为分析", "car", "人行横道定点巡检；高度 60m；速度 5m/s；重点路口循环"),
  createAlgo(6, "高速倒车识别", "交通非现场执法", "行为分析", "car", "高速主线纵向巡航；高度 95m；速度 12m/s；匝道区域加密"),
  createAlgo(7, "高速逆行识别", "交通非现场执法", "行为分析", "car", "高速分段巡航；高度 100m；速度 12m/s；服务区出入口停留"),
  createAlgo(8, "慢速车识别", "交通/高速巡查", "行为分析", "car", "高速长距离巡航；高度 90m；速度 11m/s；低速目标持续跟踪"),
  createAlgo(9, "抛洒物识别", "交通/高速巡查", "目标检测", "alert", "道路扇区扫描；高度 80m；速度 7m/s；关键路段双向复扫"),
  createAlgo(10, "道路裂缝识别", "交通/高速巡查", "目标检测", "zap", "低速贴路巡检；高度 45m；速度 4m/s；路段重叠率 80%"),
  createAlgo(11, "烟火识别", "城市综合治理", "目标检测", "fire", "分层盘旋巡查；高度 90-120m；速度 5m/s；夜间红外优先"),
  createAlgo(12, "人员聚集", "城市综合治理", "计数分析", "users", "网格化巡航；高度 100m；速度 4m/s；热点区域重复覆盖"),
  createAlgo(13, "人流量检测", "城市综合治理", "计数分析", "users", "主干道定点+巡航；高度 85m；速度 5m/s；整点抓拍"),
  createAlgo(14, "车流量检测", "城市综合治理", "计数分析", "car", "路网分段巡航；高度 90m；速度 6m/s；节点停留 8s"),
  createAlgo(15, "车辆拥堵识别", "城市综合治理", "行为分析", "car", "区域环线巡航；高度 95m；速度 6m/s；拥堵段悬停"),
  createAlgo(16, "建筑垃圾识别", "城市综合治理", "目标检测", "alert", "社区网格巡检；高度 65m；速度 5m/s；重点点位复查"),
  createAlgo(17, "占道经营识别", "城市综合治理", "目标检测", "users", "街区慢速巡航；高度 55m；速度 4m/s；商圈时段加强"),
  createAlgo(18, "流动摊贩识别", "城市综合治理", "目标检测", "users", "步行街蛇形巡航；高度 50m；速度 3m/s；重点路口悬停"),
  createAlgo(19, "停车场车辆计数", "城市综合治理", "计数分析", "car", "停车场分区扫描；高度 70m；速度 4m/s；出入口重点监测"),
  createAlgo(20, "渣土车识别", "城市综合治理", "目标检测", "car", "工地周边巡航；高度 75m；速度 6m/s；夜间重点车道复巡"),
  createAlgo(21, "人员闯入", "城市综合治理", "行为分析", "eye", "围界闭环巡航；高度 50m；速度 5m/s；转角处减速复核"),
  createAlgo(22, "施工占道检测", "施工安全监管", "目标检测", "alert", "施工区域环绕巡检；高度 60m；速度 4m/s；路口二次复核"),
  createAlgo(23, "反光衣识别", "施工安全监管", "目标检测", "users", "低空近距巡检；高度 40m；速度 3m/s；作业面往返"),
  createAlgo(24, "安全帽识别", "施工安全监管", "目标检测", "helmet", "工地网格巡检；高度 55m；速度 4m/s；危险区高频复扫"),
  createAlgo(25, "人员跌倒识别", "施工安全监管", "行为分析", "alert", "重点区域定点巡检；高度 45m；速度 3m/s；长时悬停观察"),
];

export function loadAlgorithms(): AlgoRecord[] {
  if (typeof window === "undefined") return defaultAlgorithms;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultAlgorithms;
    const parsed = JSON.parse(raw) as Array<
      AlgoRecord & { llmReviewEnabled?: boolean; linkedStrategyConfig?: string; sourcePackageIds?: string[] }
    >;
    if (!Array.isArray(parsed) || parsed.length === 0) return defaultAlgorithms;
    const names = new Set(parsed.map((item) => item.displayName));
    const hasAllRequired = Array.from(REQUIRED_ALGOS).every((name) => names.has(name));
    if (!hasAllRequired) return defaultAlgorithms;
    return parsed.map((item) => ({
      ...item,
      llmReviewEnabled: item.llmReviewEnabled ?? false,
      linkedStrategyConfig: item.linkedStrategyConfig ?? "",
      sourcePackageIds: item.sourcePackageIds ?? [],
    }));
  } catch {
    return defaultAlgorithms;
  }
}

export function saveAlgorithms(data: AlgoRecord[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent(UPDATE_EVENT));
}

export function subscribeAlgorithms(onUpdate: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) onUpdate();
  };
  const onEvent = () => onUpdate();
  window.addEventListener("storage", onStorage);
  window.addEventListener(UPDATE_EVENT, onEvent);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(UPDATE_EVENT, onEvent);
  };
}
