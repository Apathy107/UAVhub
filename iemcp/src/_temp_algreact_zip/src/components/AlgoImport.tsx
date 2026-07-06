import { useState } from "react";
import { PlusCircle, Key, Hash, CheckCircle, ArrowRight, Settings, Loader } from "lucide-react";
import { toast } from "sonner";

type ImportStep = "input" | "loading" | "init-param" | "done";

export default function AlgoImport() {
  const [importMode, setImportMode] = useState<"id" | "code">("id");
  const [algoId, setAlgoId] = useState("");
  const [authCode, setAuthCode] = useState("");
  const [step, setStep] = useState<ImportStep>("input");
  const [confidence, setConfidence] = useState(75);
  const [iou, setIou] = useState(45);
  const [algoName, setAlgoName] = useState("新算法");

  const handleFetch = () => {
    if (importMode === "id" && !algoId) {
      toast.error("请输入算法ID");
      return;
    }
    if (importMode === "code" && !authCode) {
      toast.error("请输入授权码");
      return;
    }
    setStep("loading");
    console.log("Fetching algorithm:", { importMode, algoId, authCode });

    // 模拟加载
    setTimeout(() => {
      setAlgoName("新型目标检测算法 v1.0");
      setStep("init-param");
    }, 1800);
  };

  const handleFinish = () => {
    toast.success(`算法 "${algoName}" 已成功导入并完成初始化`);
    setStep("done");
  };

  const handleReset = () => {
    setStep("input");
    setAlgoId("");
    setAuthCode("");
    setAlgoName("新算法");
    setConfidence(75);
    setIou(45);
  };

  return (
    <div data-cmp="AlgoImport" className="flex flex-col">
      {/* 步骤导航 */}
      <div className="flex items-center gap-0 mb-8">
        {[
          { key: "input", label: "输入算法标识" },
          { key: "loading", label: "云端获取" },
          { key: "init-param", label: "参数初始化" },
          { key: "done", label: "导入完成" },
        ].map((s, i, arr) => {
          const stepOrder = ["input", "loading", "init-param", "done"];
          const currentIdx = stepOrder.indexOf(step);
          const thisIdx = stepOrder.indexOf(s.key);
          const isPassed = currentIdx > thisIdx;
          const isActive = currentIdx === thisIdx;

          return (
            <div key={s.key} className="flex items-center">
              <div className="flex items-center gap-2">
                <div
                  className="flex items-center justify-center rounded-full text-xs font-bold"
                  style={{
                    width: 28,
                    height: 28,
                    background: isPassed
                      ? "var(--success)"
                      : isActive
                      ? "var(--primary)"
                      : "var(--muted)",
                    color: isPassed || isActive ? "var(--primary-foreground)" : "var(--muted-foreground)",
                    flexShrink: 0,
                  }}
                >
                  {isPassed ? <CheckCircle size={14} /> : thisIdx + 1}
                </div>
                <span
                  className="text-sm"
                  style={{
                    color: isActive
                      ? "var(--foreground)"
                      : isPassed
                      ? "var(--success)"
                      : "var(--muted-foreground)",
                  }}
                >
                  {s.label}
                </span>
              </div>
              {i < arr.length - 1 && (
                <div
                  style={{
                    width: 60,
                    height: 1,
                    background: isPassed ? "var(--success)" : "var(--border)",
                    margin: "0 16px",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="flex justify-center">
        <div style={{ width: 560 }}>
          {/* Step 1: 输入 */}
          {step === "input" && (
            <div
              className="rounded-lg p-6"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              <div className="text-base font-semibold mb-1" style={{ color: "var(--foreground)" }}>
                获取新算法
              </div>
              <div className="text-xs mb-5" style={{ color: "var(--muted-foreground)" }}>
                通过算法 ID 或授权码从云端市场获取算法，获取后需完成参数初始化方可使用
              </div>

              {/* 导入方式切换 */}
              <div
                className="flex rounded overflow-hidden mb-5"
                style={{ border: "1px solid var(--border)" }}
              >
                <button
                  onClick={() => setImportMode("id")}
                  className="flex-1 flex items-center justify-center gap-2 py-2 text-sm transition-all"
                  style={{
                    background: importMode === "id" ? "var(--primary)" : "var(--muted)",
                    color: importMode === "id" ? "var(--primary-foreground)" : "var(--muted-foreground)",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  <Hash size={14} />
                  算法 ID
                </button>
                <button
                  onClick={() => setImportMode("code")}
                  className="flex-1 flex items-center justify-center gap-2 py-2 text-sm transition-all"
                  style={{
                    background: importMode === "code" ? "var(--primary)" : "var(--muted)",
                    color: importMode === "code" ? "var(--primary-foreground)" : "var(--muted-foreground)",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  <Key size={14} />
                  授权码
                </button>
              </div>

              {importMode === "id" ? (
                <div className="mb-4">
                  <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                    算法 ID
                  </label>
                  <input
                    className="input-tech w-full"
                    placeholder="例如：ALG-20240615-HELMET-001"
                    value={algoId}
                    onChange={(e) => setAlgoId(e.target.value)}
                  />
                  <div className="text-xs mt-1" style={{ color: "var(--muted-foreground)" }}>
                    算法 ID 可在云端算法市场或上级平台获取
                  </div>
                </div>
              ) : (
                <div className="mb-4">
                  <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                    授权码
                  </label>
                  <input
                    className="input-tech w-full"
                    placeholder="例如：XXXX-XXXX-XXXX-XXXX"
                    value={authCode}
                    onChange={(e) => setAuthCode(e.target.value)}
                  />
                  <div className="text-xs mt-1" style={{ color: "var(--muted-foreground)" }}>
                    授权码通常为 16 位大写字母+数字组合
                  </div>
                </div>
              )}

              <button
                className="w-full btn-primary flex items-center justify-center gap-2"
                onClick={handleFetch}
              >
                <PlusCircle size={15} />
                获取算法
                <ArrowRight size={14} />
              </button>
            </div>
          )}

          {/* Step 2: 加载中 */}
          {step === "loading" && (
            <div
              className="rounded-lg p-8 flex flex-col items-center justify-center"
              style={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                minHeight: 200,
              }}
            >
              <Loader
                size={36}
                className="mb-4 animate-spin"
                style={{ color: "var(--primary)" }}
              />
              <div className="text-sm font-medium mb-2" style={{ color: "var(--foreground)" }}>
                正在从云端拉取算法...
              </div>
              <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                正在校验授权、下载配置文件，请稍等
              </div>
            </div>
          )}

          {/* Step 3: 参数初始化 */}
          {step === "init-param" && (
            <div
              className="rounded-lg"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              <div
                className="px-6 py-4 flex items-center gap-3"
                style={{ borderBottom: "1px solid var(--border)" }}
              >
                <CheckCircle size={18} style={{ color: "var(--success)" }} />
                <div>
                  <div className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
                    算法获取成功！请完成初始化配置
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
                    识别到算法包：{algoName}
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className="mb-4">
                  <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                    算法显示名称
                  </label>
                  <input
                    className="input-tech w-full"
                    value={algoName}
                    onChange={(e) => setAlgoName(e.target.value)}
                  />
                </div>

                <div className="mb-4">
                  <label className="flex items-center justify-between text-xs mb-2" style={{ color: "var(--muted-foreground)" }}>
                    <span>默认置信度阈值</span>
                    <span style={{ color: "var(--primary)", fontWeight: 600 }}>{confidence}%</span>
                  </label>
                  <input
                    type="range"
                    className="slider-track"
                    min={0}
                    max={100}
                    value={confidence}
                    onChange={(e) => setConfidence(Number(e.target.value))}
                  />
                </div>

                <div className="mb-6">
                  <label className="flex items-center justify-between text-xs mb-2" style={{ color: "var(--muted-foreground)" }}>
                    <span>默认 IOU 阈值</span>
                    <span style={{ color: "var(--primary)", fontWeight: 600 }}>{iou}%</span>
                  </label>
                  <input
                    type="range"
                    className="slider-track"
                    min={0}
                    max={100}
                    value={iou}
                    onChange={(e) => setIou(Number(e.target.value))}
                  />
                </div>

                <div
                  className="flex items-start gap-3 p-3 rounded mb-5"
                  style={{ background: "rgba(56,189,248,0.08)", border: "1px solid rgba(56,189,248,0.2)" }}
                >
                  <Settings size={15} style={{ color: "var(--primary)", flexShrink: 0, marginTop: 1 }} />
                  <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                    初始化参数将作为该算法的默认基准值，您可在算法库中随时重新调整。建议根据实际业务场景设置合理的置信度阈值（推荐 70-85%）。
                  </div>
                </div>

                <button
                  className="w-full btn-primary flex items-center justify-center gap-2"
                  onClick={handleFinish}
                >
                  <CheckCircle size={14} />
                  完成初始化，加入算法库
                </button>
              </div>
            </div>
          )}

          {/* Step 4: 完成 */}
          {step === "done" && (
            <div
              className="rounded-lg p-8 flex flex-col items-center"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              <div
                className="flex items-center justify-center rounded-full mb-4"
                style={{
                  width: 64,
                  height: 64,
                  background: "rgba(16,185,129,0.15)",
                  border: "2px solid var(--success)",
                }}
              >
                <CheckCircle size={32} style={{ color: "var(--success)" }} />
              </div>
              <div className="text-base font-semibold mb-2" style={{ color: "var(--foreground)" }}>
                算法导入完成
              </div>
              <div className="text-sm text-center mb-6" style={{ color: "var(--muted-foreground)" }}>
                算法 "{algoName}" 已成功加入您的算法库，置信度 {confidence}%，IOU {iou}%
              </div>
              <div className="flex items-center gap-3">
                <button className="btn-secondary" onClick={handleReset}>
                  继续导入
                </button>
                <button className="btn-primary">
                  前往算法库查看
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
