import { useEffect, useMemo, useState } from "react";
import { Share2, Building2, Users, CheckCircle, ChevronDown, ChevronRight, Send, Database, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { loadAlgorithms, subscribeAlgorithms } from "./algoStore";
import {
  recordPackageDistribution,
  type OrgAvailablePackage,
} from "./orgAlgoPackageStore";

interface OrgNode {
  id: string;
  name: string;
  children?: Array<{ id: string; name: string }>;
}

const orgTree: OrgNode[] = [
  {
    id: "org-1",
    name: "总部 - 安防管理部",
    children: [
      { id: "team-1-1", name: "华北区项目组" },
      { id: "team-1-2", name: "华南区项目组" },
      { id: "team-1-3", name: "华东区项目组" },
    ],
  },
  {
    id: "org-2",
    name: "子公司 - 工地安全部",
    children: [
      { id: "team-2-1", name: "北京项目组" },
      { id: "team-2-2", name: "上海项目组" },
    ],
  },
  {
    id: "org-3",
    name: "合作单位 - 消防大队",
    children: [{ id: "team-3-1", name: "南山中队" }],
  },
];

interface DepartmentTarget {
  orgId: string;
  orgName: string;
  deptId: string;
  deptName: string;
}

function flattenDepartments(tree: OrgNode[]) {
  const rows: DepartmentTarget[] = [];
  tree.forEach((org) => {
    (org.children || []).forEach((dept) => {
      rows.push({
        orgId: org.id,
        orgName: org.name,
        deptId: dept.id,
        deptName: dept.name,
      });
    });
  });
  return rows;
}

function OrgTreeNode({
  node,
  expanded,
  onToggle,
  selectedIds,
  onSelect,
}: {
  node: OrgNode;
  expanded: boolean;
  onToggle: (id: string) => void;
  selectedIds: Set<string>;
  onSelect: (id: string) => void;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 px-3 py-2 rounded cursor-pointer transition-all" style={{ background: selectedIds.has(node.id) ? "var(--accent)" : "transparent" }} onClick={() => onSelect(node.id)}>
        <button onClick={(e) => { e.stopPropagation(); onToggle(node.id); }} style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}>
          {expanded ? <ChevronDown size={14} style={{ color: "var(--muted-foreground)" }} /> : <ChevronRight size={14} style={{ color: "var(--muted-foreground)" }} />}
        </button>
        <Building2 size={14} style={{ color: "var(--primary)", flexShrink: 0 }} />
        <span className="text-sm flex-1" style={{ color: "var(--foreground)" }}>{node.name}</span>
        {selectedIds.has(node.id) && <CheckCircle size={14} style={{ color: "var(--success)", flexShrink: 0 }} />}
      </div>
      {expanded && node.children && (
        <div style={{ paddingLeft: 24 }}>
          {node.children.map((child) => (
            <div
              key={child.id}
              className="flex items-center gap-2 px-3 py-2 rounded transition-all"
              style={{ opacity: 0.75 }}
              onClick={() => toast.info("选择一级组织后，默认下发给一级组织，再由一级组织自行下发到二级部门")}
            >
              <span style={{ width: 14, display: "inline-block" }} />
              <Users size={13} style={{ color: "var(--muted-foreground)", flexShrink: 0 }} />
              <span className="text-sm flex-1" style={{ color: "var(--muted-foreground)" }}>{child.name}</span>
              <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>二级部门</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AlgoDistribute() {
  const departmentRows = useMemo(() => flattenDepartments(orgTree), []);
  const [expandedOrgs, setExpandedOrgs] = useState<Set<string>>(new Set(["org-1"]));
  const [selectedOrgs, setSelectedOrgs] = useState<Set<string>>(new Set());
  const [selectedDepartments, setSelectedDepartments] = useState<Set<string>>(new Set());
  const [selectedAlgos, setSelectedAlgos] = useState<Set<string>>(new Set());
  const [distributeNote, setDistributeNote] = useState("");
  const [distributionMode, setDistributionMode] = useState<"org" | "department">("org");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [algorithms, setAlgorithms] = useState(() => loadAlgorithms());
  const [algoPage, setAlgoPage] = useState(1);
  const algoPageSize = 6;

  useEffect(() => subscribeAlgorithms(() => setAlgorithms(loadAlgorithms())), []);

  const algoPackages = useMemo(
    () =>
      algorithms.map((algo) => ({
        id: algo.id,
        name: `${algo.displayName} ${algo.version}`,
        scene: algo.scene,
        paramCount: 5,
      })),
    [algorithms],
  );

  const totalAlgoPages = Math.max(1, Math.ceil(algoPackages.length / algoPageSize));
  const pagedAlgoPackages = algoPackages.slice((algoPage - 1) * algoPageSize, algoPage * algoPageSize);

  const toggleOrg = (id: string) => {
    setExpandedOrgs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectOrg = (id: string) => {
    setSelectedOrgs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectDepartment = (id: string) => {
    setSelectedDepartments((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAlgo = (id: string) => {
    setSelectedAlgos((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const visibleOrgIdsFromDepartments = useMemo(() => {
    const map = new Map<string, string>();
    departmentRows.forEach((row) => {
      if (selectedDepartments.has(row.deptId)) map.set(row.orgId, row.orgName);
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [departmentRows, selectedDepartments]);

  const handleDistribute = () => {
    if (selectedAlgos.size === 0) {
      toast.error("请选择要下发的算法资源池数据");
      return;
    }
    if (distributionMode === "org" && selectedOrgs.size === 0) {
      toast.error("请选择至少一个一级组织");
      return;
    }
    if (distributionMode === "department" && selectedDepartments.size === 0) {
      toast.error("请选择至少一个二级部门");
      return;
    }

    const packages: OrgAvailablePackage[] = algorithms
      .filter((algo) => selectedAlgos.has(algo.id))
      .map((algo) => ({
        id: algo.id,
        name: algo.name,
        displayName: algo.displayName,
        version: algo.version,
        scene: algo.scene,
        type: algo.type,
      }));

    if (distributionMode === "org") {
      recordPackageDistribution(Array.from(selectedOrgs), packages);
      toast.success(`算法资源池已下发到 ${selectedOrgs.size} 个一级组织，可继续向二级部门分发`);
    } else {
      const deptIds = Array.from(selectedDepartments);
      const orgIds = visibleOrgIdsFromDepartments.map((org) => org.id);
      recordPackageDistribution([...deptIds, ...orgIds], packages);
      toast.success(`算法资源池已直发到 ${selectedDepartments.size} 个二级部门；对应一级组织同步可见`);
    }
    console.log("Distributing algos:", {
      algos: Array.from(selectedAlgos),
      mode: distributionMode,
      orgs: Array.from(selectedOrgs),
      departments: Array.from(selectedDepartments),
      visibleOrgs: visibleOrgIdsFromDepartments,
      note: distributeNote,
    });
    setStep(3);
  };

  return (
    <div data-cmp="AlgoDistribute" className="flex flex-col h-full">
      <div className="flex items-center gap-0 mb-6">
        {[{ num: 1, label: "选择算法资源池" }, { num: 2, label: "选择目标组织/部门" }, { num: 3, label: "确认下发" }].map((s, i) => (
          <div key={s.num} className="flex items-center">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setStep(s.num as 1 | 2 | 3)}>
              <div className="flex items-center justify-center rounded-full text-xs font-bold" style={{ width: 28, height: 28, background: step >= s.num ? "var(--primary)" : "var(--muted)", color: step >= s.num ? "var(--primary-foreground)" : "var(--muted-foreground)" }}>
                {step > s.num ? <CheckCircle size={14} /> : s.num}
              </div>
              <span className="text-sm" style={{ color: step >= s.num ? "var(--foreground)" : "var(--muted-foreground)" }}>{s.label}</span>
            </div>
            {i < 2 && <div style={{ width: 60, height: 1, background: step > s.num ? "var(--primary)" : "var(--border)", margin: "0 12px" }} />}
          </div>
        ))}
      </div>

      <div className="flex gap-5 flex-1 overflow-hidden">
        <div className="flex flex-col rounded-lg" style={{ width: 340, background: "var(--card)", border: "1px solid var(--border)", flexShrink: 0 }}>
          <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: "1px solid var(--border)" }}>
            <Database size={15} style={{ color: "var(--primary)" }} />
            <span className="text-sm font-medium" style={{ color: "var(--foreground)" }}>算法资源池（同步算法库）</span>
            <span className="ml-auto text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--accent)", color: "var(--primary)" }}>{selectedAlgos.size} 已选</span>
          </div>
          <div className="flex-1 overflow-y-auto p-3">
            {pagedAlgoPackages.map((pkg) => (
              <div key={pkg.id} className="flex items-start gap-3 p-3 rounded mb-2 cursor-pointer transition-all" style={{ background: selectedAlgos.has(pkg.id) ? "var(--accent)" : "var(--muted)", border: `1px solid ${selectedAlgos.has(pkg.id) ? "var(--primary)" : "var(--border)"}` }} onClick={() => toggleSelectAlgo(pkg.id)}>
                <div className="flex items-center justify-center rounded mt-0.5" style={{ width: 18, height: 18, border: `2px solid ${selectedAlgos.has(pkg.id) ? "var(--primary)" : "var(--border)"}`, background: selectedAlgos.has(pkg.id) ? "var(--primary)" : "transparent", flexShrink: 0 }}>
                  {selectedAlgos.has(pkg.id) && <CheckCircle size={12} style={{ color: "var(--primary-foreground)" }} />}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium" style={{ color: "var(--foreground)" }}>{pkg.name}</div>
                  <div className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>{pkg.scene} · {pkg.paramCount} 个参数</div>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between mt-2 px-1 text-xs" style={{ color: "var(--muted-foreground)" }}>
              <span>共 {algoPackages.length} 条</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setAlgoPage((p) => Math.max(1, p - 1))}
                  disabled={algoPage <= 1}
                  className="flex items-center justify-center rounded"
                  style={{
                    width: 22,
                    height: 22,
                    border: "1px solid var(--border)",
                    background: "var(--muted)",
                    color: algoPage <= 1 ? "var(--muted-foreground)" : "var(--foreground)",
                    cursor: algoPage <= 1 ? "not-allowed" : "pointer",
                  }}
                >
                  <ChevronLeft size={12} />
                </button>
                <span>{algoPage}/{totalAlgoPages}</span>
                <button
                  onClick={() => setAlgoPage((p) => Math.min(totalAlgoPages, p + 1))}
                  disabled={algoPage >= totalAlgoPages}
                  className="flex items-center justify-center rounded"
                  style={{
                    width: 22,
                    height: 22,
                    border: "1px solid var(--border)",
                    background: "var(--muted)",
                    color: algoPage >= totalAlgoPages ? "var(--muted-foreground)" : "var(--foreground)",
                    cursor: algoPage >= totalAlgoPages ? "not-allowed" : "pointer",
                  }}
                >
                  <ChevronRight size={12} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col rounded-lg flex-1" style={{ background: "var(--card)", border: "1px solid var(--border)" }}>
          <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: "1px solid var(--border)" }}>
            <Building2 size={15} style={{ color: "var(--primary)" }} />
            <span className="text-sm font-medium" style={{ color: "var(--foreground)" }}>目标组织/部门</span>
            <span className="ml-auto text-xs px-2 py-0.5 rounded-full" style={{ background: "var(--accent)", color: "var(--primary)" }}>
              {distributionMode === "org" ? selectedOrgs.size : selectedDepartments.size} 已选
            </span>
          </div>
          <div className="px-4 pt-2">
            <div className="flex items-center rounded p-1" style={{ background: "var(--muted)" }}>
              <button
                className="flex-1 text-xs py-1.5 rounded"
                style={{
                  background: distributionMode === "org" ? "var(--card)" : "transparent",
                  color: distributionMode === "org" ? "var(--primary)" : "var(--muted-foreground)",
                  border: distributionMode === "org" ? "1px solid var(--border)" : "1px solid transparent",
                }}
                onClick={() => setDistributionMode("org")}
              >
                下发给一级组织
              </button>
              <button
                className="flex-1 text-xs py-1.5 rounded"
                style={{
                  background: distributionMode === "department" ? "var(--card)" : "transparent",
                  color: distributionMode === "department" ? "var(--primary)" : "var(--muted-foreground)",
                  border: distributionMode === "department" ? "1px solid var(--border)" : "1px solid transparent",
                }}
                onClick={() => setDistributionMode("department")}
              >
                直发二级部门
              </button>
            </div>
          </div>
          <div className="px-4 pt-2 text-xs" style={{ color: "var(--warning)" }}>
            {distributionMode === "org"
              ? "说明：下发到一级组织后，由一级组织自行分发到二级部门。"
              : "说明：直发二级部门时，其所属一级组织也可看到该算法资源池数据。"}
          </div>
          <div className="flex-1 overflow-y-auto p-3">
            {distributionMode === "org" ? (
              orgTree.map((org) => (
                <OrgTreeNode key={org.id} node={org} expanded={expandedOrgs.has(org.id)} onToggle={toggleOrg} selectedIds={selectedOrgs} onSelect={toggleSelectOrg} />
              ))
            ) : (
              <div className="flex flex-col gap-2">
                {departmentRows.map((row) => {
                  const checked = selectedDepartments.has(row.deptId);
                  return (
                    <div
                      key={row.deptId}
                      className="flex items-center gap-3 px-3 py-2.5 rounded cursor-pointer"
                      style={{
                        background: checked ? "var(--accent)" : "var(--muted)",
                        border: `1px solid ${checked ? "var(--primary)" : "var(--border)"}`,
                      }}
                      onClick={() => toggleSelectDepartment(row.deptId)}
                    >
                      <div className="flex items-center justify-center rounded mt-0.5" style={{ width: 18, height: 18, border: `2px solid ${checked ? "var(--primary)" : "var(--border)"}`, background: checked ? "var(--primary)" : "transparent", flexShrink: 0 }}>
                        {checked && <CheckCircle size={12} style={{ color: "var(--primary-foreground)" }} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm" style={{ color: "var(--foreground)" }}>{row.deptName}</div>
                        <div className="text-xs truncate" style={{ color: "var(--muted-foreground)" }}>
                          所属一级组织：{row.orgName}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col rounded-lg" style={{ width: 280, background: "var(--card)", border: "1px solid var(--border)", flexShrink: 0 }}>
          <div className="px-4 py-3 flex items-center gap-2" style={{ borderBottom: "1px solid var(--border)" }}>
            <Send size={15} style={{ color: "var(--primary)" }} />
            <span className="text-sm font-medium" style={{ color: "var(--foreground)" }}>下发确认</span>
          </div>
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="mb-4">
              <div className="text-xs font-medium mb-2" style={{ color: "var(--muted-foreground)" }}>已选算法资源池</div>
              {selectedAlgos.size === 0 ? <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>暂未选择</div> : algoPackages.filter((p) => selectedAlgos.has(p.id)).map((p) => (
                <div key={p.id} className="text-xs py-1.5 px-2 rounded mb-1 flex items-center gap-2" style={{ background: "var(--accent)", color: "var(--primary)" }}>
                  <Database size={11} />
                  {p.name}
                </div>
              ))}
            </div>

            <div className="mb-4">
              <div className="text-xs font-medium mb-2" style={{ color: "var(--muted-foreground)" }}>目标范围</div>
              {distributionMode === "org" ? (
                selectedOrgs.size === 0 ? <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>暂未选择</div> : (
                  <div className="text-xs py-1.5 px-2 rounded" style={{ background: "var(--accent)", color: "var(--foreground)" }}>
                    已选 {selectedOrgs.size} 个一级组织
                  </div>
                )
              ) : (
                <>
                  <div className="text-xs py-1.5 px-2 rounded mb-2" style={{ background: "var(--accent)", color: "var(--foreground)" }}>
                    已直发 {selectedDepartments.size} 个二级部门
                  </div>
                  <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                    同步可见的一级组织：{visibleOrgIdsFromDepartments.length}
                  </div>
                  {visibleOrgIdsFromDepartments.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {visibleOrgIdsFromDepartments.map((org) => (
                        <span key={org.id} className="text-xs px-2 py-0.5 rounded" style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}>
                          {org.name}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>下发备注（可选）</label>
              <textarea className="input-tech w-full" rows={3} placeholder="说明本次下发的目的或注意事项..." value={distributeNote} onChange={(e) => setDistributeNote(e.target.value)} style={{ resize: "none" }} />
            </div>

            {step === 3 && (
              <div className="flex items-center gap-2 p-3 rounded mb-4" style={{ background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.3)" }}>
                <CheckCircle size={15} style={{ color: "var(--success)", flexShrink: 0 }} />
                <span className="text-xs" style={{ color: "var(--success)" }}>
                  {distributionMode === "org"
                    ? "已完成一级组织下发，后续由组织内部继续分发"
                    : "已完成二级部门直发，所属一级组织已同步可见"}
                </span>
              </div>
            )}
          </div>

          <div className="p-4" style={{ borderTop: "1px solid var(--border)" }}>
            <button className="w-full btn-primary flex items-center justify-center gap-2" onClick={handleDistribute}>
              <Share2 size={14} />
              一键下发
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
