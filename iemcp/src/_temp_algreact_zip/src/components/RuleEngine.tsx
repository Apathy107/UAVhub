import { useRef, useState } from "react";
import {
  Search,
  Upload,
  Plus,
  X,
  Activity,
  Zap,
  Clock,
  AlertTriangle,
  Code2,
  ChevronLeft,
  ChevronRight,
  ToggleLeft,
  ToggleRight,
  RefreshCw,
  Trash2,
  Square,
  CheckSquare2,
} from "lucide-react";
import { toast } from "sonner";

interface RuleRow {
  id: string;
  name: string;
  subId: string;
  type: string;
  typeColor: "merge" | "logic" | "common" | "image";
  algo: string;
  version: string;
  lastUpdate: string;
  enabled: boolean;
  isUpgrading?: boolean;
  script: string;
}

const typeLabels: Record<string, string> = {
  merge: "合成模板",
  logic: "逻辑脚本",
  common: "通用规则",
  image: "图像规则",
};

const typeTagClass: Record<string, string> = {
  merge: "tag-merge",
  logic: "tag-logic",
  common: "tag-common",
  image: "tag-image",
};

const initialRules: RuleRow[] = [
  { id: "1", name: "二合一合成-", subId: "R-20240601-0", type: "merge", typeColor: "merge", algo: "YOLO-v5-Traffic", version: "v1.2.4", lastUpdate: "2024-06-15 10:22", enabled: true, script: "# 合成模板规则\nreturn compose_two_images(frame_a, frame_b)" },
  { id: "2", name: "违停12分钟", subId: "R-20240601-0", type: "logic", typeColor: "logic", algo: "YOLO-v5-Traffic", version: "v2.0.1", lastUpdate: "2024-06-14 18:05", enabled: true, script: "if stay_minutes >= 12:\n    trigger_alert('违停超时')" },
  { id: "3", name: "轨迹追踪规则", subId: "R-20240601-0", type: "logic", typeColor: "logic", algo: "YOLO-v5-Traffic", version: "v1.0.0", lastUpdate: "2024-06-12 09:44", enabled: true, script: "track_id = tracker.bind(det)\nreturn track_id" },
  { id: "4", name: "重叠去重过滤", subId: "R-20240601-0", type: "merge", typeColor: "merge", algo: "YOLO-v5-Traffic", version: "v1.1.0", lastUpdate: "2024-06-11 14:30", enabled: true, script: "boxes = nms(boxes, iou=0.45)\nreturn boxes" },
  { id: "5", name: "三合一合成-", subId: "R-20240601-0", type: "merge", typeColor: "merge", algo: "YOLO-v5-Traffic", version: "v2.0.0", lastUpdate: "2024-06-10 08:00", enabled: false, script: "return compose_three_images(main, closeup, plate)" },
  { id: "6", name: "车牌特写图像", subId: "R-20240601-0", type: "image", typeColor: "image", algo: "YOLO-v5-Plate", version: "v1.3.2", lastUpdate: "2024-06-09 16:55", enabled: true, script: "plate_crop = crop(frame, plate_box)\nreturn plate_crop" },
  { id: "7", name: "夜间低光补偿", subId: "R-20240601-0", type: "logic", typeColor: "logic", algo: "YOLO-v5-Traffic", version: "v0.9.1", lastUpdate: "2024-06-08 11:20", enabled: false, isUpgrading: true, script: "if light_score < 0.25:\n    frame = low_light_enhance(frame)" },
  { id: "8", name: "告警推送频率限流", subId: "R-20240601-008", type: "common", typeColor: "common", algo: "全局通用", version: "v1.0.2", lastUpdate: "2024-06-07 09:10", enabled: true, script: "if now - last_push < 300:\n    return None" },
];

interface CreateRuleModalProps {
  title?: string;
  confirmLabel?: string;
  initial?: { name: string; type: string; algo: string; version: string; script: string };
  onClose?: () => void;
  onConfirm?: (data: { name: string; type: string; algo: string; version: string; script: string }) => void;
}

function CreateRuleModal({
  title = "新建规则",
  confirmLabel = "创建规则",
  initial,
  onClose = () => {},
  onConfirm = () => {},
}: CreateRuleModalProps) {
  const [name, setName] = useState(initial?.name || "");
  const [type, setType] = useState(initial?.type || "逻辑脚本");
  const [algo, setAlgo] = useState(initial?.algo || "全局通用");
  const [version, setVersion] = useState(initial?.version || "v1.0.0");
  const [script, setScript] = useState(initial?.script || "");

  const handleConfirm = () => {
    if (!name.trim()) {
      toast.error("规则名称不能为空");
      return;
    }
    onConfirm({ name, type, algo, version, script });
    toast.success(`规则 "${name}" 创建成功`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.6)" }}
    >
      <div
        className="rounded-lg shadow-custom"
        style={{ width: 480, background: "var(--card)", border: "1px solid var(--border)" }}
      >
        {/* 标题栏 */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <div className="flex items-center gap-2.5">
            <div style={{ width: 3, height: 16, background: "var(--primary)", borderRadius: 2 }} />
            <span className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>
              {title}
            </span>
          </div>
          <button
            onClick={onClose}
            className="flex items-center justify-center rounded"
            style={{ background: "none", border: "none", color: "var(--muted-foreground)", cursor: "pointer" }}
          >
            <X size={18} />
          </button>
        </div>

        {/* 表单 */}
        <div className="px-6 pt-5 pb-4">
          {/* 规则名称 */}
          <div className="mb-4">
            <label className="block text-xs mb-1.5 font-medium" style={{ color: "var(--foreground)" }}>
              规则名称 <span style={{ color: "var(--destructive)" }}>*</span>
            </label>
            <input
              className="input-tech w-full"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`请输入规则名称，如：违停判定逻辑-v2`}
            />
          </div>

          {/* 规则类型 + 关联算法 */}
          <div className="flex gap-3 mb-4">
            <div className="flex-1">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                规则类型
              </label>
              <div className="relative">
                <select
                  className="input-tech w-full pr-7 appearance-none"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  style={{ cursor: "pointer" }}
                >
                  <option>逻辑脚本</option>
                  <option>合成模板</option>
                  <option>通用规则</option>
                  <option>图像规则</option>
                </select>
                <ChevronRight
                  size={12}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none"
                  style={{ color: "var(--muted-foreground)" }}
                />
              </div>
            </div>
            <div className="flex-1">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                关联算法
              </label>
              <div className="relative">
                <select
                  className="input-tech w-full pr-7 appearance-none"
                  value={algo}
                  onChange={(e) => setAlgo(e.target.value)}
                  style={{ cursor: "pointer" }}
                >
                  <option>全局通用</option>
                  <option>YOLO-v5-Traffic</option>
                  <option>YOLO-v5-Plate</option>
                  <option>YOLO-v8-Person</option>
                </select>
                <ChevronRight
                  size={12}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none"
                  style={{ color: "var(--muted-foreground)" }}
                />
              </div>
            </div>
          </div>

          {/* 版本号 */}
          <div className="mb-4">
            <label className="block text-xs mb-1.5 font-medium" style={{ color: "var(--foreground)" }}>
              版本号 <span style={{ color: "var(--destructive)" }}>*</span>
            </label>
            <input
              className="input-tech"
              style={{ width: 160 }}
              value={version}
              onChange={(e) => setVersion(e.target.value)}
            />
          </div>

          {/* 脚本内容 */}
          <div className="mb-4">
            <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
              脚本内容（可选）
            </label>
            <textarea
              className="input-tech w-full font-mono"
              rows={5}
              style={{ resize: "none", fontSize: 12, lineHeight: 1.6 }}
              value={script}
              onChange={(e) => setScript(e.target.value)}
              placeholder={`# 示例脚本\nif duration > 720:\n    trigger_alert()`}
            />
          </div>

          {/* 提示信息 */}
          <div
            className="flex items-start gap-2 px-3 py-2.5 rounded mb-5"
            style={{ background: "var(--accent)", border: "1px solid var(--border)" }}
          >
            <Code2 size={13} style={{ color: "var(--primary)", flexShrink: 0, marginTop: 1 }} />
            <span className="text-xs leading-relaxed" style={{ color: "var(--primary)" }}>
              新建规则默认处于<span className="font-semibold">启用</span>状态，可在列表中随时切换启用/禁用。
            </span>
          </div>

          {/* 操作按钮 */}
          <div className="flex items-center justify-end gap-3">
            <button className="btn-secondary px-6" onClick={onClose}>
              取消
            </button>
            <button
              className="btn-primary flex items-center gap-1.5 px-5"
              onClick={handleConfirm}
            >
              <Plus size={13} />
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const categories = [
  { key: "all", label: "全部规则", count: 8 },
  { key: "merge", label: "合成模板", count: 2 },
  { key: "logic", label: "逻辑脚本", count: 2 },
  { key: "common", label: "通用规则", count: 3 },
  { key: "image", label: "图像规则", count: 1 },
];

export default function RuleEngine() {
  const [rules, setRules] = useState<RuleRow[]>(initialRules);
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [editingRule, setEditingRule] = useState<RuleRow | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const importInputRef = useRef<HTMLInputElement>(null);
  const pageSize = 10;

  const filtered = rules.filter((r) => {
    const matchCat = activeCategory === "all" || r.type === activeCategory;
    const matchSearch = r.name.includes(search) || r.subId.includes(search);
    return matchCat && matchSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleToggle = (id: string) => {
    setRules((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          toast.success(`规则已${r.enabled ? "禁用" : "启用"}`);
          return { ...r, enabled: !r.enabled };
        }
        return r;
      })
    );
  };

  const handleCreate = (data: { name: string; type: string; algo: string; version: string; script: string }) => {
    const typeKeyMap: Record<string, string> = {
      "逻辑脚本": "logic",
      "合成模板": "merge",
      "通用规则": "common",
      "图像规则": "image",
    };
    const newRule: RuleRow = {
      id: String(Date.now()),
      name: data.name,
      subId: `R-20240601-0${rules.length + 1}`,
      type: typeKeyMap[data.type] || "common",
      typeColor: (typeKeyMap[data.type] as RuleRow["typeColor"]) || "common",
      algo: data.algo,
      version: data.version,
      lastUpdate: new Date().toISOString().slice(0, 16).replace("T", " "),
      enabled: true,
      script: data.script,
    };
    setRules((prev) => [newRule, ...prev]);
  };

  const handleSaveEdit = (data: { name: string; type: string; algo: string; version: string; script: string }) => {
    if (!editingRule) return;
    const typeKeyMap: Record<string, RuleRow["type"]> = {
      "逻辑脚本": "logic",
      "合成模板": "merge",
      "通用规则": "common",
      "图像规则": "image",
    };
    const mappedType: RuleRow["type"] = typeKeyMap[data.type] || "common";
    setRules((prev) =>
      prev.map((r) =>
        r.id === editingRule.id
          ? ({
              ...r,
              name: data.name,
              type: mappedType,
              typeColor: mappedType as RuleRow["typeColor"],
              algo: data.algo,
              version: data.version,
              script: data.script,
              lastUpdate: new Date().toISOString().slice(0, 16).replace("T", " "),
            } as RuleRow)
          : r,
      ),
    );
    toast.success(`规则 "${data.name}" 已更新`);
    setEditingRule(null);
  };

  const handleDeleteOne = (id: string) => {
    const rule = rules.find((r) => r.id === id);
    setRules((prev) => prev.filter((r) => r.id !== id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    toast.success(`已删除规则：${rule?.name || id}`);
  };

  const handleBatchDelete = () => {
    if (selectedIds.size === 0) {
      toast.warning("请先勾选要删除的规则");
      return;
    }
    setRules((prev) => prev.filter((r) => !selectedIds.has(r.id)));
    toast.success(`已批量删除 ${selectedIds.size} 条规则`);
    setSelectedIds(new Set());
  };

  const allSelectedInPage = paged.length > 0 && paged.every((row) => selectedIds.has(row.id));
  const toggleSelectAllInPage = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allSelectedInPage) {
        paged.forEach((row) => next.delete(row.id));
      } else {
        paged.forEach((row) => next.add(row.id));
      }
      return next;
    });
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleImportPy = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".py")) {
      toast.error("仅支持导入 .py 脚本文件");
      return;
    }
    const script = await file.text();
    const baseName = file.name.replace(/\.py$/i, "");
    const newRule: RuleRow = {
      id: `imp-${Date.now()}`,
      name: `${baseName}-导入规则`,
      subId: `R-IMP-${Date.now().toString().slice(-6)}`,
      type: "logic",
      typeColor: "logic",
      algo: "全局通用",
      version: "v1.0.0",
      lastUpdate: new Date().toISOString().slice(0, 16).replace("T", " "),
      enabled: true,
      script,
    };
    setRules((prev) => [newRule, ...prev]);
    toast.success(`已导入 .py 脚本：${file.name}`);
  };

  const statCards = [
    {
      label: "运行中的规则",
      sub: "当前状态",
      value: "6",
      icon: <Activity size={20} style={{ color: "var(--success)" }} />,
      valueColor: "var(--success)",
    },
    {
      label: "今日触发次数",
      sub: "较昨日 +12.4%",
      value: "2,847",
      icon: <Zap size={20} style={{ color: "var(--primary)" }} />,
      valueColor: "var(--primary)",
    },
    {
      label: "平均执行耗时",
      sub: "最近1小时",
      value: "38ms",
      icon: <Clock size={20} style={{ color: "var(--warning)" }} />,
      valueColor: "var(--warning)",
    },
    {
      label: "异常脚本数",
      sub: "需要处理",
      value: "1",
      icon: <AlertTriangle size={20} style={{ color: "var(--destructive)" }} />,
      valueColor: "var(--destructive)",
    },
  ];

  return (
    <div data-cmp="RuleEngine" className="flex flex-col gap-5" style={{ minHeight: 0 }}>
      {/* 统计卡片 */}
      <div className="flex gap-4">
        {statCards.map((card, i) => (
          <div
            key={i}
            className="flex-1 rounded-lg px-5 py-4"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>
                  {card.label}
                </div>
                <div
                  className="text-2xl font-bold mt-1"
                  style={{ color: card.valueColor, fontVariantNumeric: "tabular-nums" }}
                >
                  {card.value}
                </div>
                <div className="text-xs mt-1" style={{ color: "var(--muted-foreground)" }}>
                  {card.sub}
                </div>
              </div>
              <div
                className="flex items-center justify-center rounded-lg"
                style={{ width: 40, height: 40, background: "var(--muted)" }}
              >
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 主体区：左侧分类 + 右侧列表 */}
      <div className="flex gap-4" style={{ minHeight: 0 }}>
        {/* 左侧分类 */}
        <div
          className="flex flex-col rounded-lg py-3"
          style={{ width: 160, background: "var(--card)", border: "1px solid var(--border)", flexShrink: 0 }}
        >
          <div className="px-4 pb-2 text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>
            规则分类
          </div>
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => { setActiveCategory(cat.key); setPage(1); }}
              className="w-full flex items-center justify-between px-4 py-2 text-sm transition-all"
              style={{
                background: activeCategory === cat.key ? "var(--accent)" : "transparent",
                color: activeCategory === cat.key ? "var(--primary)" : "var(--sidebar-foreground)",
                borderLeft: activeCategory === cat.key ? "2px solid var(--primary)" : "2px solid transparent",
                cursor: "pointer",
                border: "none",
                borderLeftWidth: 2,
                borderLeftStyle: "solid",
                borderLeftColor: activeCategory === cat.key ? "var(--primary)" : "transparent",
                textAlign: "left",
              }}
            >
              <span>{cat.label}</span>
              <span
                className="text-xs px-1.5 py-0.5 rounded-full"
                style={{
                  background: activeCategory === cat.key ? "var(--primary)" : "var(--muted)",
                  color: activeCategory === cat.key ? "var(--primary-foreground)" : "var(--muted-foreground)",
                  fontSize: 10,
                  minWidth: 18,
                  textAlign: "center",
                }}
              >
                {cat.count}
              </span>
            </button>
          ))}

          {/* 刷新统计按钮 */}
          <div className="mt-auto px-4 pt-4 pb-1" style={{ borderTop: "1px solid var(--border)" }}>
            <button
              className="w-full flex items-center justify-center gap-1.5 text-xs py-1.5 rounded"
              style={{
                background: "var(--muted)",
                color: "var(--muted-foreground)",
                border: "none",
                cursor: "pointer",
              }}
              onClick={() => toast.info("分类统计已刷新")}
            >
              <RefreshCw size={11} />
              刷新分类统计
            </button>
          </div>
        </div>

        {/* 右侧列表区 */}
        <div
          className="flex-1 flex flex-col rounded-lg"
          style={{ background: "var(--card)", border: "1px solid var(--border)", minWidth: 0 }}
        >
          {/* 工具栏 */}
          <div
            className="flex items-center justify-between px-5 py-3"
            style={{ borderBottom: "1px solid var(--border)" }}
          >
            {/* 搜索框 */}
            <div className="relative">
              <Search
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: "var(--muted-foreground)" }}
              />
              <input
                className="input-tech pl-8"
                style={{ width: 220 }}
                placeholder="输入规则名称搜索..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>

            {/* 右侧按钮 */}
            <div className="flex items-center gap-2">
              <button
                className="btn-secondary flex items-center gap-1.5"
                onClick={handleBatchDelete}
              >
                <Trash2 size={13} />
                批量删除
              </button>
              <button
                className="btn-secondary flex items-center gap-1.5"
                onClick={() => importInputRef.current?.click()}
              >
                <Upload size={13} />
                导入.py规则
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept=".py"
                style={{ display: "none" }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleImportPy(file);
                  e.currentTarget.value = "";
                }}
              />
              <button
                className="btn-primary flex items-center gap-1.5"
                onClick={() => setShowCreate(true)}
              >
                <Plus size={13} />
                新建规则
              </button>
            </div>
          </div>

          {/* 表头 */}
          <div
            className="flex items-center px-5 py-2.5 text-xs"
            style={{ color: "var(--muted-foreground)", borderBottom: "1px solid var(--border)", background: "var(--muted)" }}
          >
            <div style={{ width: 26, display: "flex", justifyContent: "center" }}>
              <button
                onClick={toggleSelectAllInPage}
                style={{ background: "none", border: "none", color: "var(--muted-foreground)", cursor: "pointer", padding: 0 }}
                title={allSelectedInPage ? "取消本页全选" : "全选本页"}
              >
                {allSelectedInPage ? <CheckSquare2 size={14} /> : <Square size={14} />}
              </button>
            </div>
            <div style={{ width: 32 }}>#</div>
            <div style={{ flex: "0 0 220px" }}>规则名称</div>
            <div style={{ flex: 1 }}>关联算法</div>
            <div style={{ width: 80 }}>版本</div>
            <div style={{ width: 150 }}>最后更新</div>
            <div style={{ width: 70 }}>状态</div>
            <div style={{ width: 124, textAlign: "right" }}>操作</div>
          </div>

          {/* 表格内容 */}
          <div className="flex-1 overflow-y-auto">
            {paged.map((row, idx) => (
              <div
                key={row.id}
                className="flex items-center px-5 py-3 transition-all"
                style={{
                  borderBottom: "1px solid var(--border)",
                  color: "var(--foreground)",
                }}
              >
                <div style={{ width: 26, display: "flex", justifyContent: "center" }}>
                  <button
                    onClick={() => toggleSelectOne(row.id)}
                    style={{ background: "none", border: "none", color: "var(--muted-foreground)", cursor: "pointer", padding: 0 }}
                    title={selectedIds.has(row.id) ? "取消勾选" : "勾选"}
                  >
                    {selectedIds.has(row.id) ? <CheckSquare2 size={14} /> : <Square size={14} />}
                  </button>
                </div>
                {/* 序号 */}
                <div
                  className="text-xs"
                  style={{ width: 32, color: "var(--muted-foreground)" }}
                >
                  {(page - 1) * pageSize + idx + 1}
                </div>

                {/* 规则名称 */}
                <div style={{ flex: "0 0 220px" }}>
                  <div className="text-sm font-medium truncate" style={{ color: "var(--foreground)" }}>
                    {row.name}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span
                      className="text-xs px-1.5 py-0.5 rounded"
                      style={{
                        background: "var(--accent)",
                        color: "var(--primary)",
                        fontSize: 10,
                      }}
                    >
                      {typeLabels[row.type]}
                    </span>
                    <span className="text-xs truncate" style={{ color: "var(--muted-foreground)", fontSize: 10 }}>
                      {row.subId}
                    </span>
                  </div>
                </div>

                {/* 关联算法 */}
                <div className="flex-1 text-sm" style={{ color: "var(--muted-foreground)", fontSize: 13 }}>
                  {row.algo}
                </div>

                {/* 版本 */}
                <div
                  className="text-xs font-mono"
                  style={{ width: 80, color: "var(--foreground)" }}
                >
                  {row.version}
                </div>

                {/* 最后更新 */}
                <div
                  className="text-xs"
                  style={{ width: 150, color: "var(--muted-foreground)" }}
                >
                  {row.lastUpdate}
                </div>

                {/* 状态切换 */}
                <div style={{ width: 70 }}>
                  {row.isUpgrading ? (
                    <span
                      className="text-xs px-2 py-0.5 rounded"
                      style={{ background: "var(--accent)", color: "var(--warning)", border: "1px solid var(--border)", fontSize: 10 }}
                    >
                      升级中
                    </span>
                  ) : (
                    <button
                      onClick={() => handleToggle(row.id)}
                      className="flex items-center"
                      style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
                    >
                      {row.enabled ? (
                        <ToggleRight size={24} style={{ color: "var(--success)" }} />
                      ) : (
                        <ToggleLeft size={24} style={{ color: "var(--muted-foreground)" }} />
                      )}
                    </button>
                  )}
                </div>

                {/* 操作 */}
                <div style={{ width: 124, textAlign: "right", display: "flex", gap: 6, justifyContent: "flex-end" }}>
                  <button
                    className="text-xs px-2 py-1 rounded"
                    style={{
                      background: "var(--muted)",
                      color: "var(--muted-foreground)",
                      border: "1px solid var(--border)",
                      cursor: "pointer",
                    }}
                    onClick={() => setEditingRule(row)}
                  >
                    编辑
                  </button>
                  <button
                    className="text-xs px-2 py-1 rounded"
                    style={{
                      background: "rgba(239,68,68,0.08)",
                      color: "var(--destructive)",
                      border: "1px solid rgba(239,68,68,0.3)",
                      cursor: "pointer",
                    }}
                    onClick={() => handleDeleteOne(row.id)}
                  >
                    删除
                  </button>
                </div>
              </div>
            ))}

            {paged.length === 0 && (
              <div
                className="flex items-center justify-center py-16"
                style={{ color: "var(--muted-foreground)" }}
              >
                <div className="text-sm">暂无匹配规则</div>
              </div>
            )}
          </div>

          {/* 分页 */}
          <div
            className="flex items-center justify-between px-5 py-3 text-xs"
            style={{ borderTop: "1px solid var(--border)", color: "var(--muted-foreground)" }}
          >
            <span>共 {filtered.length} 条规则</span>
            <div className="flex items-center gap-1">
              <span className="mr-2">每页 {pageSize} 条</span>
              <button
                className="flex items-center justify-center rounded"
                style={{
                  width: 24,
                  height: 24,
                  background: "var(--muted)",
                  border: "1px solid var(--border)",
                  color: page <= 1 ? "var(--muted-foreground)" : "var(--foreground)",
                  cursor: page <= 1 ? "not-allowed" : "pointer",
                }}
                onClick={() => page > 1 && setPage(page - 1)}
                disabled={page <= 1}
              >
                <ChevronLeft size={12} />
              </button>
              <span
                className="flex items-center justify-center rounded text-xs font-medium"
                style={{
                  width: 24,
                  height: 24,
                  background: "var(--primary)",
                  color: "var(--primary-foreground)",
                }}
              >
                {page}
              </span>
              <button
                className="flex items-center justify-center rounded"
                style={{
                  width: 24,
                  height: 24,
                  background: "var(--muted)",
                  border: "1px solid var(--border)",
                  color: page >= totalPages ? "var(--muted-foreground)" : "var(--foreground)",
                  cursor: page >= totalPages ? "not-allowed" : "pointer",
                }}
                onClick={() => page < totalPages && setPage(page + 1)}
                disabled={page >= totalPages}
              >
                <ChevronRight size={12} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 新建规则弹窗 */}
      {showCreate && (
        <CreateRuleModal
          onClose={() => setShowCreate(false)}
          onConfirm={handleCreate}
        />
      )}
      {editingRule && (
        <CreateRuleModal
          title="编辑规则"
          confirmLabel="保存修改"
          initial={{
            name: editingRule.name,
            type: typeLabels[editingRule.type] || "通用规则",
            algo: editingRule.algo,
            version: editingRule.version,
            script: editingRule.script,
          }}
          onClose={() => setEditingRule(null)}
          onConfirm={handleSaveEdit}
        />
      )}
    </div>
  );
}
