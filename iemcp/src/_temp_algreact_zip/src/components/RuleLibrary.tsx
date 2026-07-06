import { useState } from "react";
import {
  BookOpen,
  Plus,
  Search,
  Pencil,
  Trash2,
  Tag,
  ChevronRight,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";

interface RuleItem {
  id: string;
  name: string;
  category: string;
  logic: string;
  conditions: string[];
  actions: string[];
  priority: number;
  createdAt: string;
  description: string;
}

const initialRules: RuleItem[] = [
  {
    id: "rule-001",
    name: "高风险区域连续触发告警",
    category: "告警触发",
    logic: "AND",
    conditions: ["置信度 >= 85%", "连续触发帧 >= 5帧", "区域类型 = 高危区"],
    actions: ["推送SMS告警", "截图存档", "启动录像"],
    priority: 1,
    createdAt: "2024-05-10",
    description: "在高危区域内，当目标以高置信度连续出现时触发多通道告警",
  },
  {
    id: "rule-002",
    name: "夜间烟火多目标抑制",
    category: "过滤抑制",
    logic: "OR",
    conditions: ["时间段 = 20:00-06:00", "目标类型 = 烟雾OR火焰", "面积 > 10㎡"],
    actions: ["关联红外通道", "自动增益调节", "推送告警"],
    priority: 2,
    createdAt: "2024-05-15",
    description: "夜间针对多目标烟火场景增强识别，同时对相邻重叠目标进行NMS抑制",
  },
  {
    id: "rule-003",
    name: "低置信度自动忽略规则",
    category: "质量过滤",
    logic: "AND",
    conditions: ["置信度 < 50%", "持续时间 < 2帧"],
    actions: ["自动忽略", "记录日志"],
    priority: 5,
    createdAt: "2024-04-20",
    description: "过滤置信度极低的误报，避免频繁无效告警",
  },
  {
    id: "rule-004",
    name: "重要目标长期驻留告警",
    category: "告警触发",
    logic: "AND",
    conditions: ["目标分类 = 车辆/人员", "驻留时间 > 30分钟", "区域 = 禁区"],
    actions: ["推送邮件告警", "写入事件日志", "生成PDF报告"],
    priority: 3,
    createdAt: "2024-06-01",
    description: "当可疑目标在禁区内持续驻留超过设定时间时，触发复合告警流程",
  },
];

const categoryColors: Record<string, string> = {
  "告警触发": "var(--destructive)",
  "过滤抑制": "var(--warning)",
  "质量过滤": "var(--muted-foreground)",
};

function RuleEditModal({
  rule,
  onClose = () => {},
  onSave = () => {},
}: {
  rule?: RuleItem;
  onClose?: () => void;
  onSave?: (r: RuleItem) => void;
}) {
  const isNew = !rule;
  const [name, setName] = useState(rule?.name || "");
  const [category, setCategory] = useState(rule?.category || "告警触发");
  const [logic, setLogic] = useState(rule?.logic || "AND");
  const [description, setDescription] = useState(rule?.description || "");
  const [priority, setPriority] = useState(rule?.priority || 3);

  const handleSave = () => {
    if (!name) {
      toast.error("规则名称不能为空");
      return;
    }
    const saved: RuleItem = {
      id: rule?.id || `rule-${Date.now()}`,
      name,
      category,
      logic,
      description,
      priority,
      conditions: rule?.conditions || ["新条件"],
      actions: rule?.actions || ["新动作"],
      createdAt: rule?.createdAt || new Date().toISOString().slice(0, 10),
    };
    onSave(saved);
    toast.success(`规则"${name}"已${isNew ? "创建" : "更新"}`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.65)" }}
    >
      <div
        className="rounded-lg shadow-custom"
        style={{ width: 520, background: "var(--card)", border: "1px solid var(--border)" }}
      >
        <div
          className="px-6 py-4 flex items-center justify-between"
          style={{ borderBottom: "1px solid var(--border)" }}
        >
          <div className="flex items-center gap-2">
            <BookOpen size={16} style={{ color: "var(--primary)" }} />
            <span className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>
              {isNew ? "新建规则" : "编辑规则"}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", color: "var(--muted-foreground)", cursor: "pointer" }}
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-6">
          <div className="mb-4">
            <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
              规则名称
            </label>
            <input
              className="input-tech w-full"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="输入规则名称"
            />
          </div>
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                规则分类
              </label>
              <select
                className="input-tech w-full"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option>告警触发</option>
                <option>过滤抑制</option>
                <option>质量过滤</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
                条件逻辑
              </label>
              <select
                className="input-tech w-full"
                value={logic}
                onChange={(e) => setLogic(e.target.value)}
              >
                <option value="AND">AND（全部满足）</option>
                <option value="OR">OR（任意满足）</option>
              </select>
            </div>
          </div>
          <div className="mb-4">
            <label className="flex items-center justify-between text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
              <span>优先级</span>
              <span style={{ color: "var(--primary)" }}>P{priority}</span>
            </label>
            <input
              type="range"
              className="slider-track"
              min={1}
              max={10}
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
            />
            <div className="flex justify-between text-xs mt-1" style={{ color: "var(--muted-foreground)" }}>
              <span>P1 最高</span>
              <span>P10 最低</span>
            </div>
          </div>
          <div className="mb-5">
            <label className="block text-xs mb-1.5" style={{ color: "var(--muted-foreground)" }}>
              规则描述
            </label>
            <textarea
              className="input-tech w-full"
              rows={3}
              style={{ resize: "none" }}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="描述该规则的适用场景和触发逻辑..."
            />
          </div>
          <div className="flex gap-3">
            <button className="flex-1 btn-secondary" onClick={onClose}>
              取消
            </button>
            <button
              className="flex-1 btn-primary flex items-center justify-center gap-2"
              onClick={handleSave}
            >
              <Save size={13} />
              保存规则
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RuleLibrary() {
  const [rules, setRules] = useState<RuleItem[]>(initialRules);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [editRule, setEditRule] = useState<RuleItem | undefined>(undefined);
  const [showModal, setShowModal] = useState(false);
  const [selectedRule, setSelectedRule] = useState<RuleItem | null>(rules[0]);

  const filtered = rules.filter((r) => {
    const matchSearch = r.name.includes(search);
    const matchCat = filterCategory === "all" || r.category === filterCategory;
    return matchSearch && matchCat;
  });

  const handleSave = (r: RuleItem) => {
    setRules((prev) => {
      const idx = prev.findIndex((x) => x.id === r.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = r;
        return next;
      }
      return [...prev, r];
    });
    setSelectedRule(r);
  };

  const handleDelete = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
    if (selectedRule?.id === id) setSelectedRule(null);
    toast.warning("规则已删除");
  };

  return (
    <div data-cmp="RuleLibrary" className="flex gap-5 h-full">
      {/* 左侧规则列表 */}
      <div
        className="flex flex-col rounded-lg"
        style={{ width: 340, background: "var(--card)", border: "1px solid var(--border)", flexShrink: 0 }}
      >
        <div className="p-3 flex flex-col gap-2" style={{ borderBottom: "1px solid var(--border)" }}>
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--muted-foreground)" }} />
            <input
              className="input-tech w-full pl-8"
              placeholder="搜索规则..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="input-tech w-full"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="all">全部分类</option>
            <option>告警触发</option>
            <option>过滤抑制</option>
            <option>质量过滤</option>
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {filtered.map((rule) => (
            <div
              key={rule.id}
              className="px-3 py-2.5 rounded mb-1 cursor-pointer transition-all"
              style={{
                background: selectedRule?.id === rule.id ? "var(--accent)" : "transparent",
                border: `1px solid ${selectedRule?.id === rule.id ? "var(--primary)" : "transparent"}`,
              }}
              onClick={() => setSelectedRule(rule)}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate" style={{ color: "var(--foreground)" }}>
                    {rule.name}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className="text-xs px-1.5 py-0.5 rounded"
                      style={{
                        background: "rgba(56,189,248,0.08)",
                        color: categoryColors[rule.category] || "var(--muted-foreground)",
                        border: `1px solid ${categoryColors[rule.category] || "var(--border)"}20`,
                        fontSize: 10,
                      }}
                    >
                      {rule.category}
                    </span>
                    <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                      P{rule.priority} · {rule.logic}
                    </span>
                  </div>
                </div>
                <ChevronRight size={13} style={{ color: "var(--muted-foreground)", flexShrink: 0, marginTop: 3 }} />
              </div>
            </div>
          ))}
        </div>

        <div className="p-3" style={{ borderTop: "1px solid var(--border)" }}>
          <button
            className="w-full btn-primary flex items-center justify-center gap-2"
            onClick={() => {
              setEditRule(undefined);
              setShowModal(true);
            }}
          >
            <Plus size={14} />
            新建规则
          </button>
        </div>
      </div>

      {/* 右侧详情 */}
      {selectedRule ? (
        <div
          className="flex-1 flex flex-col rounded-lg"
          style={{ background: "var(--card)", border: "1px solid var(--border)" }}
        >
          <div
            className="flex items-center justify-between px-6 py-4"
            style={{ borderBottom: "1px solid var(--border)" }}
          >
            <div>
              <div className="text-base font-semibold" style={{ color: "var(--foreground)" }}>
                {selectedRule.name}
              </div>
              <div className="flex items-center gap-3 mt-1">
                <span
                  className="text-xs px-2 py-0.5 rounded"
                  style={{
                    color: categoryColors[selectedRule.category] || "var(--muted-foreground)",
                    background: "var(--muted)",
                  }}
                >
                  {selectedRule.category}
                </span>
                <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                  创建于 {selectedRule.createdAt}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                className="flex items-center gap-1.5 btn-secondary"
                onClick={() => {
                  setEditRule(selectedRule);
                  setShowModal(true);
                }}
              >
                <Pencil size={13} />
                编辑
              </button>
              <button
                className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs"
                style={{
                  background: "rgba(239,68,68,0.08)",
                  color: "var(--destructive)",
                  border: "1px solid rgba(239,68,68,0.2)",
                  cursor: "pointer",
                }}
                onClick={() => handleDelete(selectedRule.id)}
              >
                <Trash2 size={13} />
                删除
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <div className="mb-5">
              <div className="text-xs font-medium mb-2" style={{ color: "var(--muted-foreground)" }}>
                规则描述
              </div>
              <div className="text-sm" style={{ color: "var(--foreground)" }}>
                {selectedRule.description}
              </div>
            </div>

            <div className="flex gap-4 mb-5">
              <div
                className="flex-1 rounded p-3"
                style={{ background: "var(--muted)", border: "1px solid var(--border)" }}
              >
                <div className="text-xs font-medium mb-2 flex items-center gap-1.5" style={{ color: "var(--muted-foreground)" }}>
                  <Tag size={12} />
                  触发条件（{selectedRule.logic}）
                </div>
                {selectedRule.conditions.map((c, i) => (
                  <div key={i} className="flex items-center gap-2 py-1">
                    <span
                      className="text-xs px-1.5 py-0.5 rounded-full"
                      style={{ background: "var(--accent)", color: "var(--primary)", fontFamily: "monospace" }}
                    >
                      C{i + 1}
                    </span>
                    <span className="text-sm" style={{ color: "var(--foreground)" }}>
                      {c}
                    </span>
                  </div>
                ))}
              </div>

              <div
                className="flex-1 rounded p-3"
                style={{ background: "var(--muted)", border: "1px solid var(--border)" }}
              >
                <div className="text-xs font-medium mb-2 flex items-center gap-1.5" style={{ color: "var(--muted-foreground)" }}>
                  <Tag size={12} />
                  触发动作
                </div>
                {selectedRule.actions.map((a, i) => (
                  <div key={i} className="flex items-center gap-2 py-1">
                    <span
                      className="text-xs px-1.5 py-0.5 rounded-full"
                      style={{ background: "rgba(16,185,129,0.1)", color: "var(--success)", fontFamily: "monospace" }}
                    >
                      A{i + 1}
                    </span>
                    <span className="text-sm" style={{ color: "var(--foreground)" }}>
                      {a}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="flex items-center gap-6 p-3 rounded"
              style={{ background: "var(--muted)", border: "1px solid var(--border)" }}
            >
              <div>
                <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>逻辑关系</div>
                <div className="text-sm font-semibold mt-0.5" style={{ color: "var(--primary)" }}>
                  {selectedRule.logic}
                </div>
              </div>
              <div>
                <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>优先级</div>
                <div className="text-sm font-semibold mt-0.5" style={{ color: "var(--foreground)" }}>
                  P{selectedRule.priority}
                </div>
              </div>
              <div>
                <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>条件数</div>
                <div className="text-sm font-semibold mt-0.5" style={{ color: "var(--foreground)" }}>
                  {selectedRule.conditions.length}
                </div>
              </div>
              <div>
                <div className="text-xs" style={{ color: "var(--muted-foreground)" }}>动作数</div>
                <div className="text-sm font-semibold mt-0.5" style={{ color: "var(--foreground)" }}>
                  {selectedRule.actions.length}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          className="flex-1 flex items-center justify-center rounded-lg"
          style={{ background: "var(--card)", border: "1px solid var(--border)" }}
        >
          <div className="text-center" style={{ color: "var(--muted-foreground)" }}>
            <BookOpen size={40} className="mx-auto mb-3 opacity-30" />
            <div className="text-sm">从左侧选择规则查看详情</div>
          </div>
        </div>
      )}

      {showModal && (
        <RuleEditModal
          rule={editRule}
          onClose={() => setShowModal(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
