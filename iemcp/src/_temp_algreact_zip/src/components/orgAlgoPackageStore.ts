export interface OrgAvailablePackage {
  id: string;
  name: string;
  displayName: string;
  version: string;
  scene: string;
  type: string;
}

const STORAGE_KEY = "org_available_algo_packages_v1";
const UPDATE_EVENT = "org-available-algo-packages-updated";
const CURRENT_ORG_KEY = "current_org_id_v1";

/** 租户侧默认组织（与算法分发页 orgTree 中 org-1 对应） */
export const DEFAULT_CURRENT_ORG_ID = "org-1";

const defaultSeedPackages: OrgAvailablePackage[] = [
  {
    id: "r-001",
    name: "helmet_detection_v3",
    displayName: "安全帽检测",
    version: "v3.2.1",
    scene: "工地安全",
    type: "目标检测",
  },
  {
    id: "r-002",
    name: "fire_smoke_detection_v2",
    displayName: "烟火识别",
    version: "v2.5.0",
    scene: "消防安全",
    type: "目标检测",
  },
  {
    id: "r-003",
    name: "illegal_parking_v1",
    displayName: "车辆违停检测",
    version: "v1.8.3",
    scene: "交通管理",
    type: "行为分析",
  },
  {
    id: "r-004",
    name: "crowd_density_v2",
    displayName: "人群密度分析",
    version: "v2.1.0",
    scene: "公共安全",
    type: "计数分析",
  },
  {
    id: "r-005",
    name: "perimeter_intrusion_v4",
    displayName: "区域入侵检测",
    version: "v4.0.2",
    scene: "安防周界",
    type: "行为分析",
  },
];

function defaultDistribution(): Record<string, OrgAvailablePackage[]> {
  return {
    [DEFAULT_CURRENT_ORG_ID]: defaultSeedPackages,
  };
}

function loadDistribution(): Record<string, OrgAvailablePackage[]> {
  if (typeof window === "undefined") return defaultDistribution();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultDistribution();
    const parsed = JSON.parse(raw) as Record<string, OrgAvailablePackage[]>;
    if (!parsed || typeof parsed !== "object") return defaultDistribution();
    if (!parsed[DEFAULT_CURRENT_ORG_ID]?.length) {
      parsed[DEFAULT_CURRENT_ORG_ID] = defaultSeedPackages;
    }
    return parsed;
  } catch {
    return defaultDistribution();
  }
}

function saveDistribution(data: Record<string, OrgAvailablePackage[]>): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent(UPDATE_EVENT));
}

export function getCurrentOrgId(): string {
  if (typeof window === "undefined") return DEFAULT_CURRENT_ORG_ID;
  try {
    return window.localStorage.getItem(CURRENT_ORG_KEY) || DEFAULT_CURRENT_ORG_ID;
  } catch {
    return DEFAULT_CURRENT_ORG_ID;
  }
}

export function setCurrentOrgId(orgId: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CURRENT_ORG_KEY, orgId);
  window.dispatchEvent(new CustomEvent(UPDATE_EVENT));
}

export function getOrgAvailablePackages(orgId = getCurrentOrgId()): OrgAvailablePackage[] {
  const distribution = loadDistribution();
  return distribution[orgId] ?? [];
}

export function recordPackageDistribution(
  orgIds: string[],
  packages: OrgAvailablePackage[],
): void {
  if (orgIds.length === 0 || packages.length === 0) return;
  const distribution = loadDistribution();
  orgIds.forEach((orgId) => {
    const existing = distribution[orgId] ?? [];
    const map = new Map(existing.map((item) => [item.id, item]));
    packages.forEach((pkg) => map.set(pkg.id, pkg));
    distribution[orgId] = Array.from(map.values());
  });
  saveDistribution(distribution);
}

export function subscribeOrgPackages(onUpdate: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === CURRENT_ORG_KEY) onUpdate();
  };
  const onEvent = () => onUpdate();
  window.addEventListener("storage", onStorage);
  window.addEventListener(UPDATE_EVENT, onEvent);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(UPDATE_EVENT, onEvent);
  };
}
