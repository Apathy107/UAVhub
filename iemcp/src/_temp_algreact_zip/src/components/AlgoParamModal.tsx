import { useEffect, useState } from "react";
import { X, Save, RotateCcw, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { type AlgoRecord } from "./algoStore";
import {
  getOrgAvailablePackages,
  subscribeOrgPackages,
  type OrgAvailablePackage,
} from "./orgAlgoPackageStore";

interface AlgoParamModalProps {
  algo: AlgoRecord;
  title?: string;
  onClose?: () => void;
  onSave?: (next: AlgoRecord) => void;
}

const ALGORITHM_SCENE_OPTIONS = [
  "交通非现场执法",
  "城市综合治理",
  "交通/高速巡查",
  "施工安全监管",
];

export default function AlgoParamModal({
  algo,
  title = "参数配置",
  onClose = () => {},
  onSave = () => {},
}: AlgoParamModalProps) {
  const isNew = title === "新增算法";
  const [availablePackages, setAvailablePackages] = useState<OrgAvailablePackage[]>(() =>
    getOrgAvailablePackages(),
  );
  const [selectedPackageIds, setSelectedPackageIds] = useState<string[]>(algo.sourcePackageIds ?? []);
  const [displayName, setDisplayName] = useState(algo.displayName);
  const [confidence, setConfidence] = useState(algo.confidence);
  const [iou, setIou] = useState(algo.iou);
  const [alertCooldown, setAlertCooldown] = useState(algo.alertCooldown);
  const [alertFrames, setAlertFrames] = useState(algo.alertFrames);
  const [routeReference, setRouteReference] = useState(algo.routeReference);
  const [description, setDescription] = useState(algo.description);
  const [scene, setScene] = useState(algo.scene || ALGORITHM_SCENE_OPTIONS[0]);
  const [linkedStrategyConfig, setLinkedStrategyConfig] = useState(algo.linkedStrategyConfig || "");
  const [status, setStatus] = useState<AlgoRecord["status"]>(algo.status);
  const [llmReviewEnabled, setLlmReviewEnabled] = useState(algo.llmReviewEnabled);

  useEffect(() => subscribeOrgPackages(() => setAvailablePackages(getOrgAvailablePackages())), []);

  useEffect(() => {
    setSelectedPackageIds(algo.sourcePackageIds ?? []);
    setDisplayName(algo.displayName);
    setConfidence(algo.confidence);
    setIou(algo.iou);
    setAlertCooldown(algo.alertCooldown);
    setAlertFrames(algo.alertFrames);
    setScene(algo.scene || ALGORITHM_SCENE_OPTIONS[0]);
    setRouteReference(algo.routeReference);
    setDescription(algo.description);
    setLinkedStrategyConfig(algo.linkedStrategyConfig || "");
    setStatus(algo.status);
    setLlmReviewEnabled(algo.llmReviewEnabled);
  }, [algo]);

  const togglePackage = (packageId: string) => {
    setSelectedPackageIds((prev) =>
      prev.includes(packageId) ? prev.filter((id) => id !== packageId) : [...prev, packageId],
    );
  };

  const handleSave = () => {
    if (isNew && selectedPackageIds.length === 0) {
      toast.error("请至少选择一个原始算法包");
      return;
    }
    const next: AlgoRecord = {
      ...algo,
      displayName,
      confidence,
      iou,
      alertCooldown,
      alertFrames,
      scene,
      routeReference,
      description,
      linkedStrategyConfig,
      status,
      llmReviewEnabled,
      sourcePackageIds: selectedPackageIds,
    };
    onSave(next);
    toast.success(`算法参数已保存：${displayName}`);
    onClose();
  };

  const handleReset = () => {
    setSelectedPackageIds(algo.sourcePackageIds ?? []);
    setDisplayName(algo.displayName);
    setConfidence(algo.confidence);
    setIou(algo.iou);
    setAlertCooldown(algo.alertCooldown);
    setAlertFrames(algo.alertFrames);
    setScene(algo.scene || ALGORITHM_SCENE_OPTIONS[0]);
    setRouteReference(algo.routeReference);
    setDescription(algo.description);
    setLinkedStrategyConfig(algo.linkedStrategyConfig || "");
    setStatus(algo.status);
    setLlmReviewEnabled(algo.llmReviewEnabled);
    toast.info("已重置为默认参数");
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: "rgba(0,0,0,0.65)" }}>
      <div className="relative flex flex-col rounded-lg shadow-custom" style={{ width: 620, background: "var(--card)", border: "1px solid var(--border)", maxHeight: "90vh" }}>
        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
          <div className="flex-1 min-w-0 pr-4">
            <div className="text-base font-semibold" style={{ color: "var(--foreground)" }}>{title}</div>
            <div className="mt-3">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                原始算法包（可多选组合）
              </label>
              {availablePackages.length === 0 ? (
                <div
                  className="text-xs px-3 py-2 rounded"
                  style={{ color: "var(--muted-foreground)", background: "var(--muted)", border: "1px solid var(--border)" }}
                >
                  当前组织暂无可选算法包，请联系运维管理员下发
                </div>
              ) : (
                <div
                  className="rounded overflow-y-auto"
                  style={{ maxHeight: 132, border: "1px solid var(--border)", background: "var(--muted)" }}
                >
                  {availablePackages.map((pkg) => {
                    const checked = selectedPackageIds.includes(pkg.id);
                    return (
                      <div
                        key={pkg.id}
                        className="flex items-start gap-2.5 px-3 py-2 cursor-pointer transition-all"
                        style={{
                          background: checked ? "var(--accent)" : "transparent",
                          borderBottom: "1px solid var(--border)",
                        }}
                        onClick={() => togglePackage(pkg.id)}
                      >
                        <div
                          className="flex items-center justify-center rounded mt-0.5 flex-shrink-0"
                          style={{
                            width: 16,
                            height: 16,
                            border: `2px solid ${checked ? "var(--primary)" : "var(--border)"}`,
                            background: checked ? "var(--primary)" : "transparent",
                          }}
                        >
                          {checked && <CheckCircle size={10} style={{ color: "var(--primary-foreground)" }} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium truncate" style={{ color: "var(--foreground)" }}>
                            {pkg.displayName} · {pkg.version}
                          </div>
                          <div className="text-xs truncate mt-0.5" style={{ color: "var(--muted-foreground)" }}>
                            {pkg.name} · {pkg.scene} · {pkg.type}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {selectedPackageIds.length > 0 && (
                <div className="text-xs mt-1.5" style={{ color: "var(--primary)" }}>
                  已选 {selectedPackageIds.length} 个算法包
                </div>
              )}
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded transition-colors flex-shrink-0" style={{ color: "var(--muted-foreground)", background: "none", border: "none", cursor: "pointer" }}>
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="mb-6">
            <div className="text-xs font-semibold mb-3 flex items-center gap-2" style={{ color: "var(--primary)" }}>
              <span className="inline-block w-1 h-4 rounded" style={{ background: "var(--primary)" }} />
              基础参数
            </div>
            <div className="mb-3">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>算法显示名称</label>
              <input className="input-tech w-full" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </div>
            <div className="mb-3">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>最优航线参数描述</label>
              <textarea className="input-tech w-full" rows={3} value={routeReference} onChange={(e) => setRouteReference(e.target.value)} style={{ resize: "none" }} />
            </div>
            <div className="mb-3">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>关联策略配置</label>
              <input className="input-tech w-full" value={linkedStrategyConfig} onChange={(e) => setLinkedStrategyConfig(e.target.value)} placeholder="请输入关联策略配置名称" />
            </div>
            <div className="mb-3">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>算法场景</label>
              <select
                className="input-tech w-full"
                value={scene}
                onChange={(e) => setScene(e.target.value)}
              >
                {ALGORITHM_SCENE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <div className="text-xs mt-1.5" style={{ color: "var(--muted-foreground)" }}>
                该场景将用于当前算法在业务中的分类与筛选
              </div>
            </div>
            <div>
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>算法描述</label>
              <textarea className="input-tech w-full" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} style={{ resize: "none" }} />
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div>
                <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>算法状态</label>
                <button
                  type="button"
                  className="w-full rounded text-xs py-2"
                  style={{
                    color: status === "running" ? "var(--success)" : "var(--destructive)",
                    border: `1px solid ${status === "running" ? "rgba(16,185,129,0.4)" : "rgba(239,68,68,0.4)"}`,
                    background: status === "running" ? "rgba(16,185,129,0.12)" : "rgba(239,68,68,0.12)",
                  }}
                  onClick={() => setStatus((prev) => (prev === "running" ? "stopped" : "running"))}
                >
                  {status === "running" ? "停止算法" : "启动算法"}
                </button>
              </div>
              <div>
                <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>大模型复核</label>
                <button
                  type="button"
                  className="w-full rounded text-xs py-2"
                  style={{
                    color: llmReviewEnabled ? "var(--primary)" : "var(--muted-foreground)",
                    border: "1px solid var(--border)",
                    background: llmReviewEnabled ? "var(--accent)" : "var(--muted)",
                  }}
                  onClick={() => setLlmReviewEnabled((prev) => !prev)}
                >
                  {llmReviewEnabled ? "关闭大模型复核" : "开启大模型复核"}
                </button>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <div className="text-xs font-semibold mb-3 flex items-center gap-2" style={{ color: "var(--primary)" }}>
              <span className="inline-block w-1 h-4 rounded" style={{ background: "var(--primary)" }} />
              识别参数
            </div>
            <div className="mb-4">
              <label className="flex items-center justify-between text-xs mb-2" style={{ color: "var(--muted-foreground)" }}>
                <span>置信度阈值</span>
                <span className="font-semibold px-2 py-0.5 rounded" style={{ color: "var(--primary)", background: "var(--accent)" }}>{confidence}%</span>
              </label>
              <input type="range" className="slider-track" min={0} max={100} value={confidence} onChange={(e) => setConfidence(Number(e.target.value))} />
            </div>
            <div className="mb-2">
              <label className="flex items-center justify-between text-xs mb-2" style={{ color: "var(--muted-foreground)" }}>
                <span>IOU 阈值</span>
                <span className="font-semibold px-2 py-0.5 rounded" style={{ color: "var(--primary)", background: "var(--accent)" }}>{iou}%</span>
              </label>
              <input type="range" className="slider-track" min={0} max={100} value={iou} onChange={(e) => setIou(Number(e.target.value))} />
            </div>
          </div>

          <div className="mb-3">
            <div className="text-xs font-semibold mb-3 flex items-center gap-2" style={{ color: "var(--primary)" }}>
              <span className="inline-block w-1 h-4 rounded" style={{ background: "var(--primary)" }} />
              告警配置
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>连续触发帧数（N帧）</label>
                <input type="number" className="input-tech w-full text-center" min={1} max={30} value={alertFrames} onChange={(e) => setAlertFrames(Number(e.target.value))} />
              </div>
              <div>
                <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>告警冷却时间（秒）</label>
                <input type="number" className="input-tech w-full text-center" min={1} max={3600} value={alertCooldown} onChange={(e) => setAlertCooldown(Number(e.target.value))} />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4" style={{ borderTop: "1px solid var(--border)" }}>
          <button className="flex items-center gap-1.5 btn-secondary" onClick={handleReset}>
            <RotateCcw size={13} />
            重置
          </button>
          <button className="btn-secondary" onClick={onClose}>取消</button>
          <button className="flex items-center gap-1.5 btn-primary" onClick={handleSave}>
            <Save size={13} />
            保存配置
          </button>
        </div>
      </div>
    </div>
  );
}
