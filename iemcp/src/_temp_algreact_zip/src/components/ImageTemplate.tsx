import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import {
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Grid3x3,
  Ruler,
  History,
  Eye,
  Save,
  Image,
  Type,
  Clock,
  ShieldCheck,
  QrCode,
  Building2,
  Layers,
  Lock,
  Unlock,
  ChevronRight,
  Copy,
  Trash2,
  Eraser,
  Link,
  ChevronDown,
  MousePointer2,
  Hand,
  Redo2,
} from "lucide-react";
import { toast } from "sonner";

// ─────────────────────────────────────────────────────
// 类型定义
// ─────────────────────────────────────────────────────
type ElementType =
  | "image"
  | "text"
  | "datetime"
  | "antiforge"
  | "qrcode"
  | "logo"
  | "violation_info"
  | "plate_crop";

interface CanvasElement {
  id: string;
  type: ElementType;
  label: string;
  fieldKey: string;
  x: number;
  y: number;
  w: number;
  h: number;
  locked: boolean;
  selected: boolean;
}

interface TemplateRecord {
  id: string;
  name: string;
  width: number;
  height: number;
  elements: CanvasElement[];
  updatedAt: string;
}

interface VersionRecord {
  id: string;
  templateId: string;
  templateName: string;
  createdAt: string;
  width: number;
  height: number;
  elements: CanvasElement[];
}

type CanvasSnapshot = { elements: CanvasElement[]; width: number; height: number };

// ─────────────────────────────────────────────────────
// 画布尺寸（像素单位，对应540×390的实际尺寸）
// ─────────────────────────────────────────────────────
const DEFAULT_CANVAS_W = 1280;
const DEFAULT_CANVAS_H = 720;

// 初始元素
const defaultElements: CanvasElement[] = [
  {
    id: "el-1",
    type: "image",
    label: "图1 - 全景照",
    fieldKey: "photo_wide",
    x: 20,
    y: 20,
    w: 280,
    h: 170,
    locked: false,
    selected: false,
  },
  {
    id: "el-2",
    type: "image",
    label: "图2 - 特写照",
    fieldKey: "photo_close",
    x: 310,
    y: 20,
    w: 210,
    h: 170,
    locked: false,
    selected: false,
  },
  {
    id: "el-3",
    type: "violation_info",
    label: "违法信息栏",
    fieldKey: "violation_info",
    x: 20,
    y: 200,
    w: 270,
    h: 55,
    locked: false,
    selected: false,
  },
  {
    id: "el-4",
    type: "plate_crop",
    label: "车牌特写",
    fieldKey: "plate_crop",
    x: 300,
    y: 200,
    w: 220,
    h: 55,
    locked: false,
    selected: false,
  },
  {
    id: "el-5",
    type: "datetime",
    label: "时间戳",
    fieldKey: "datetime",
    x: 20,
    y: 265,
    w: 150,
    h: 50,
    locked: false,
    selected: false,
  },
  {
    id: "el-6",
    type: "text",
    label: "违法代码",
    fieldKey: "law_code",
    x: 180,
    y: 265,
    w: 155,
    h: 50,
    locked: false,
    selected: false,
  },
  {
    id: "el-7",
    type: "antiforge",
    label: "防伪码",
    fieldKey: "antiforge_code",
    x: 345,
    y: 265,
    w: 175,
    h: 50,
    locked: false,
    selected: false,
  },
  {
    id: "el-8",
    type: "logo",
    label: "单位Logo",
    fieldKey: "org_logo",
    x: 20,
    y: 325,
    w: 145,
    h: 50,
    locked: true,
    selected: false,
  },
];

// ─────────────────────────────────────────────────────
// 组件库定义
// ─────────────────────────────────────────────────────
interface CompLibItem {
  type: ElementType;
  label: string;
  subLabel: string;
  icon: React.ReactNode;
  defaultW: number;
  defaultH: number;
  fieldKey: string;
}

const basicComponents: CompLibItem[] = [
  {
    type: "image",
    label: "图片占位符",
    subLabel: "绑定图片数据字段",
    icon: <Image size={16} />,
    defaultW: 200,
    defaultH: 130,
    fieldKey: "photo_new",
  },
  {
    type: "text",
    label: "文本标签",
    subLabel: "静态或动态文字",
    icon: <Type size={16} />,
    defaultW: 160,
    defaultH: 50,
    fieldKey: "text_field",
  },
  {
    type: "datetime",
    label: "时间戳",
    subLabel: "绑定 {datetime}",
    icon: <Clock size={16} />,
    defaultW: 150,
    defaultH: 50,
    fieldKey: "datetime",
  },
];

const securityComponents: CompLibItem[] = [
  {
    type: "qrcode",
    label: "防伪码",
    subLabel: "二维码/条形码",
    icon: <QrCode size={16} />,
    defaultW: 80,
    defaultH: 80,
    fieldKey: "qrcode",
  },
  {
    type: "logo",
    label: "Logo",
    subLabel: "机构标识",
    icon: <Building2 size={16} />,
    defaultW: 120,
    defaultH: 50,
    fieldKey: "org_logo",
  },
  {
    type: "antiforge",
    label: "防伪水印",
    subLabel: "防伪码标记",
    icon: <ShieldCheck size={16} />,
    defaultW: 160,
    defaultH: 50,
    fieldKey: "antiforge_code",
  },
];

// ─────────────────────────────────────────────────────
// 元素样式辅助
// ─────────────────────────────────────────────────────
function getElementStyle(type: ElementType, selected: boolean) {
  const base = {
    borderStyle: "dashed" as const,
    borderWidth: selected ? 2 : 1,
  };
  switch (type) {
    case "image":
      return {
        ...base,
        borderColor: selected ? "var(--primary)" : "var(--border)",
        background: selected ? "rgba(56,189,248,0.06)" : "rgba(30,42,61,0.5)",
      };
    case "text":
      return {
        ...base,
        borderColor: selected ? "var(--warning)" : "rgba(245,158,11,0.5)",
        background: selected ? "rgba(245,158,11,0.08)" : "rgba(245,158,11,0.04)",
      };
    case "datetime":
      return {
        ...base,
        borderColor: selected ? "var(--primary)" : "rgba(56,189,248,0.4)",
        background: "transparent",
      };
    case "violation_info":
      return {
        ...base,
        borderColor: selected ? "var(--primary)" : "rgba(56,189,248,0.4)",
        background: "transparent",
      };
    case "plate_crop":
      return {
        ...base,
        borderColor: selected ? "var(--success)" : "rgba(16,185,129,0.5)",
        background: "rgba(16,185,129,0.04)",
      };
    case "antiforge":
      return {
        ...base,
        borderColor: selected ? "var(--primary)" : "rgba(56,189,248,0.4)",
        background: "transparent",
      };
    case "logo":
      return {
        ...base,
        borderColor: selected ? "var(--muted-foreground)" : "rgba(100,116,139,0.4)",
        background: "transparent",
      };
    case "qrcode":
      return {
        ...base,
        borderColor: selected ? "var(--primary)" : "rgba(56,189,248,0.4)",
        background: "transparent",
      };
    default:
      return {
        ...base,
        borderColor: "var(--border)",
        background: "transparent",
      };
  }
}

function getElementIcon(type: ElementType) {
  switch (type) {
    case "image":
      return <Image size={14} />;
    case "text":
      return <Type size={14} />;
    case "datetime":
      return <Clock size={14} />;
    case "antiforge":
    case "qrcode":
      return <ShieldCheck size={14} />;
    case "logo":
      return <Building2 size={14} />;
    case "violation_info":
      return <Type size={14} />;
    case "plate_crop":
      return <Image size={14} />;
    default:
      return <Image size={14} />;
  }
}

function getLayerIconColor(type: ElementType) {
  switch (type) {
    case "image":
      return "var(--primary)";
    case "text":
    case "violation_info":
      return "var(--warning)";
    case "datetime":
      return "var(--primary)";
    case "plate_crop":
      return "var(--success)";
    case "antiforge":
    case "qrcode":
      return "var(--info)";
    case "logo":
      return "var(--muted-foreground)";
    default:
      return "var(--muted-foreground)";
  }
}

// ─────────────────────────────────────────────────────
// 主组件
// ─────────────────────────────────────────────────────
export default function ImageTemplate() {
  const [elements, setElements] = useState<CanvasElement[]>(defaultElements);
  const [selectedId, setSelectedId] = useState<string | null>("el-1");
  const [canvasW, setCanvasW] = useState(DEFAULT_CANVAS_W);
  const [canvasH, setCanvasH] = useState(DEFAULT_CANVAS_H);
  const [zoom, setZoom] = useState(100);
  const [showGrid, setShowGrid] = useState(true);
  const [showRuler, setShowRuler] = useState(true);
  const [compTab, setCompTab] = useState<"basic" | "scene">("basic");
  const [bindingExpanded, setBindingExpanded] = useState(true);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [templateName, setTemplateName] = useState("二合一-松江版");
  const [templates, setTemplates] = useState<TemplateRecord[]>([
    { id: "tpl-1", name: "二合一-松江版", width: DEFAULT_CANVAS_W, height: DEFAULT_CANVAS_H, elements: defaultElements, updatedAt: "2026-04-22 10:00" },
  ]);
  const [activeTemplateId, setActiveTemplateId] = useState("tpl-1");
  const [versions, setVersions] = useState<VersionRecord[]>([]);
  const [undoStack, setUndoStack] = useState<CanvasSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<CanvasSnapshot[]>([]);
  const [canvasTool, setCanvasTool] = useState<"select" | "grab">("select");
  const [draftSnapshot, setDraftSnapshot] = useState<CanvasSnapshot | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const canvasViewportRef = useRef<HTMLDivElement>(null);
  const canvasScrollRef = useRef<HTMLDivElement>(null);
  const grabPanRef = useRef<{ startX: number; startY: number; sl: number; st: number } | null>(null);
  const [canvasViewport, setCanvasViewport] = useState({ width: 0, height: 0 });

  // 拖拽状态
  const dragRef = useRef<{
    id: string;
    startMouseX: number;
    startMouseY: number;
    startElemX: number;
    startElemY: number;
  } | null>(null);

  const selectedEl = elements.find((e) => e.id === selectedId) || null;

  const pushUndo = useCallback(() => {
    setUndoStack((prev) => [...prev, { elements: elements.map((el) => ({ ...el })), width: canvasW, height: canvasH }].slice(-30));
    setRedoStack([]);
  }, [elements, canvasW, canvasH]);

  useEffect(() => {
    const el = canvasViewportRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const w = Math.round(el.clientWidth);
        const h = Math.round(el.clientHeight);
        setCanvasViewport((prev) => {
          if (prev.width === w && prev.height === h) return prev;
          return { width: w, height: h };
        });
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  const rulerSize = 20;
  const rulerOffset = showRuler ? rulerSize : 0;
  const isScaledView = zoom !== 100;
  const scale = useMemo(() => {
    const fitWidth = Math.max(1, canvasViewport.width - rulerOffset - 24);
    const fitHeight = Math.max(1, canvasViewport.height - rulerOffset - 24);
    const cw = Math.max(1, Number.isFinite(canvasW) ? canvasW : 1);
    const ch = Math.max(1, Number.isFinite(canvasH) ? canvasH : 1);
    const adaptiveScale = Math.min(fitWidth / cw, fitHeight / ch);
    const z = Number.isFinite(zoom) && zoom > 0 ? zoom / 100 : 1;
    const s = adaptiveScale * z;
    return Number.isFinite(s) && s > 0 ? Math.max(0.1, s) : 0.1;
  }, [canvasViewport.width, canvasViewport.height, rulerOffset, canvasW, canvasH, zoom]);

  const selectElement = useCallback((id: string | null) => {
    setSelectedId(id);
  }, []);

  // 拖拽开始
  const handleMouseDown = useCallback(
    (e: React.MouseEvent, id: string) => {
      if (canvasTool === "grab") return;
      e.stopPropagation();
      const el = elements.find((elem) => elem.id === id);
      if (!el || el.locked) return;
      selectElement(id);
      dragRef.current = {
        id,
        startMouseX: e.clientX,
        startMouseY: e.clientY,
        startElemX: el.x,
        startElemY: el.y,
      };

      const onMouseMove = (ev: MouseEvent) => {
        if (!dragRef.current) return;
        const dx = (ev.clientX - dragRef.current.startMouseX) / scale;
        const dy = (ev.clientY - dragRef.current.startMouseY) / scale;
        setElements((prev) =>
          prev.map((elem) =>
            elem.id === dragRef.current!.id
              ? {
                  ...elem,
                  x: Math.max(0, Math.round(dragRef.current!.startElemX + dx)),
                  y: Math.max(0, Math.round(dragRef.current!.startElemY + dy)),
                }
              : elem
          )
        );
      };

      const onMouseUp = () => {
        dragRef.current = null;
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
      };

      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    },
    [elements, scale, canvasTool, selectElement]
  );

  // 从组件库拖入画布
  const handleAddComponent = (comp: CompLibItem) => {
    pushUndo();
    const newEl: CanvasElement = {
      id: `el-${Date.now()}`,
      type: comp.type,
      label: comp.label,
      fieldKey: comp.fieldKey,
      x: 40,
      y: 40,
      w: comp.defaultW,
      h: comp.defaultH,
      locked: false,
      selected: false,
    };
    setElements((prev) => [...prev, newEl]);
    setSelectedId(newEl.id);
    toast.success(`已添加「${comp.label}」组件`);
  };

  // 属性变更
  const updateProp = (key: keyof CanvasElement, value: number | string | boolean) => {
    if (!selectedId) return;
    pushUndo();
    setElements((prev) =>
      prev.map((el) => (el.id === selectedId ? { ...el, [key]: value } : el))
    );
  };

  // 切换锁定
  const toggleLock = (id: string) => {
    setElements((prev) =>
      prev.map((el) => (el.id === id ? { ...el, locked: !el.locked } : el))
    );
    toast.info(
      elements.find((e) => e.id === id)?.locked ? "已解锁图层" : "已锁定图层"
    );
  };

  // 删除元素
  const deleteElement = (id: string) => {
    pushUndo();
    setElements((prev) => prev.filter((e) => e.id !== id));
    if (selectedId === id) setSelectedId(null);
    toast.warning("已删除元素");
  };

  // 复制元素
  const duplicateElement = (id: string) => {
    const el = elements.find((e) => e.id === id);
    if (!el) return;
    pushUndo();
    const copy: CanvasElement = { ...el, id: `el-${Date.now()}`, x: el.x + 16, y: el.y + 16 };
    setElements((prev) => [...prev, copy]);
    setSelectedId(copy.id);
    toast.success("已复制元素");
  };

  const undo = () => {
    const snapshot = undoStack[undoStack.length - 1];
    if (!snapshot) {
      toast.info("暂无可撤销操作");
      return;
    }
    const current: CanvasSnapshot = {
      elements: elements.map((el) => ({ ...el })),
      width: canvasW,
      height: canvasH,
    };
    const nextIds = new Set(snapshot.elements.map((e) => e.id));
    const nextSelect =
      selectedId && nextIds.has(selectedId) ? selectedId : snapshot.elements[0]?.id ?? null;
    setRedoStack((prev) => [...prev, current].slice(-30));
    setUndoStack((prev) => prev.slice(0, -1));
    setElements(snapshot.elements.map((el) => ({ ...el })));
    setCanvasW(snapshot.width);
    setCanvasH(snapshot.height);
    setSelectedId(nextSelect);
    toast.success("已撤销");
  };

  const redo = () => {
    const snapshot = redoStack[redoStack.length - 1];
    if (!snapshot) {
      toast.info("暂无可还原操作");
      return;
    }
    const current: CanvasSnapshot = {
      elements: elements.map((el) => ({ ...el })),
      width: canvasW,
      height: canvasH,
    };
    const nextIds = new Set(snapshot.elements.map((e) => e.id));
    const nextSelect =
      selectedId && nextIds.has(selectedId) ? selectedId : snapshot.elements[0]?.id ?? null;
    setUndoStack((prev) => [...prev, current].slice(-30));
    setRedoStack((prev) => prev.slice(0, -1));
    setElements(snapshot.elements.map((el) => ({ ...el })));
    setCanvasW(snapshot.width);
    setCanvasH(snapshot.height);
    setSelectedId(nextSelect);
    toast.success("已还原");
  };

  const clearCanvas = () => {
    pushUndo();
    setElements([]);
    setSelectedId(null);
    toast.warning("已清空画布");
  };

  const saveDraft = () => {
    setDraftSnapshot({ elements: elements.map((el) => ({ ...el })), width: canvasW, height: canvasH });
    toast.success("临时保存成功");
  };

  const saveTemplate = () => {
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");
    const active = activeTemplateId || `tpl-${Date.now()}`;
    setTemplates((prev) => {
      const exists = prev.some((t) => t.id === active);
      const payload: TemplateRecord = {
        id: active,
        name: templateName.trim() || "未命名模板",
        width: canvasW,
        height: canvasH,
        elements: elements.map((el) => ({ ...el })),
        updatedAt: now,
      };
      if (exists) return prev.map((t) => (t.id === active ? payload : t));
      return [payload, ...prev];
    });
    setActiveTemplateId(active);
    setVersions((prev) => [
      {
        id: `ver-${Date.now()}`,
        templateId: active,
        templateName: templateName.trim() || "未命名模板",
        createdAt: now,
        width: canvasW,
        height: canvasH,
        elements: elements.map((el) => ({ ...el })),
      },
      ...prev,
    ]);
    toast.success("保存模板成功，已生成历史版本");
  };

  const loadTemplate = (tpl: TemplateRecord) => {
    pushUndo();
    setActiveTemplateId(tpl.id);
    setTemplateName(tpl.name);
    setCanvasW(tpl.width);
    setCanvasH(tpl.height);
    setElements(tpl.elements.map((el) => ({ ...el })));
    setSelectedId(null);
  };

  const createTemplateFromCurrent = () => {
    const id = `tpl-${Date.now()}`;
    const now = new Date().toISOString().slice(0, 16).replace("T", " ");
    const newName = `${templateName || "模板"}-副本`;
    setTemplates((prev) => [
      {
        id,
        name: newName,
        width: canvasW,
        height: canvasH,
        elements: elements.map((el) => ({ ...el })),
        updatedAt: now,
      },
      ...prev,
    ]);
    setActiveTemplateId(id);
    setTemplateName(newName);
    toast.success("已复制并创建新模板");
  };

  const deleteTemplate = (id: string) => {
    if (templates.length <= 1) {
      toast.warning("至少保留一个模板");
      return;
    }
    const remain = templates.filter((t) => t.id !== id);
    setTemplates(remain);
    if (activeTemplateId === id) {
      loadTemplate(remain[0]);
    }
    toast.warning("模板已删除");
  };

  const applyVersion = (version: VersionRecord) => {
    pushUndo();
    setTemplateName(version.templateName);
    setCanvasW(version.width);
    setCanvasH(version.height);
    setElements(version.elements.map((el) => ({ ...el })));
    setShowVersionHistory(false);
    toast.success("已切换到指定历史版本");
  };

  // 标尺刻度渲染
  const renderRulerTicks = (len: number, orient: "h" | "v") => {
    const ticks: React.ReactNode[] = [];
    const step = 50;
    for (let i = 0; i <= len; i += step) {
      if (orient === "h") {
        ticks.push(
          <div
            key={i}
            className="absolute flex flex-col items-center"
            style={{ left: i * scale, top: 0, width: 1, height: rulerSize }}
          >
            <div
              style={{
                width: 1,
                height: 6,
                background: "var(--muted-foreground)",
                marginTop: rulerSize - 6,
              }}
            />
            <span
              style={{
                fontSize: 8,
                color: "var(--muted-foreground)",
                position: "absolute",
                top: 2,
                left: 2,
                whiteSpace: "nowrap",
              }}
            >
              {i}
            </span>
          </div>
        );
      } else {
        ticks.push(
          <div
            key={i}
            className="absolute"
            style={{ top: i * scale, left: 0, width: rulerSize, height: 1 }}
          >
            <div
              style={{
                height: 1,
                width: 6,
                background: "var(--muted-foreground)",
                marginLeft: rulerSize - 6,
              }}
            />
            <span
              style={{
                fontSize: 8,
                color: "var(--muted-foreground)",
                position: "absolute",
                top: 2,
                left: 2,
                whiteSpace: "nowrap",
                transform: "rotate(-90deg)",
                transformOrigin: "left top",
              }}
            >
              {i}
            </span>
          </div>
        );
      }
    }
    return ticks;
  };

  const layerPanel = (
    <div
      style={{
        borderTop: "1px solid var(--border)",
        flexShrink: 0,
        maxHeight: 220,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        className="flex items-center justify-between px-3 py-2"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--foreground)" }}>
          <Layers size={12} style={{ color: "var(--primary)" }} />
          图层
        </div>
        <span
          className="text-xs px-1.5 py-0.5 rounded"
          style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
        >
          {elements.length}
        </span>
      </div>
      <div className="overflow-y-auto flex-1">
        {[...elements].reverse().map((el) => (
          <div
            key={el.id}
            className="flex items-center gap-2 px-3 py-1.5 cursor-pointer transition-all"
            style={{
              background: selectedId === el.id ? "var(--accent)" : "transparent",
              borderLeft: selectedId === el.id ? `2px solid var(--primary)` : "2px solid transparent",
            }}
            onClick={() => selectElement(el.id)}
          >
            <div style={{ color: getLayerIconColor(el.type), flexShrink: 0 }}>
              {getElementIcon(el.type)}
            </div>
            <span
              className="flex-1 text-xs truncate"
              style={{ color: selectedId === el.id ? "var(--foreground)" : "var(--muted-foreground)" }}
            >
              {el.label}
            </span>
            <div
              style={{ color: "var(--muted-foreground)", flexShrink: 0 }}
              onClick={(e) => {
                e.stopPropagation();
                toggleLock(el.id);
              }}
            >
              {el.locked ? <Lock size={10} /> : <Unlock size={10} />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div
      data-cmp="ImageTemplate"
      className="flex flex-col overflow-hidden rounded-lg"
      style={{
        height: "calc(100vh - 140px)",
        minHeight: 600,
        background: "var(--card)",
        border: "1px solid var(--border)",
      }}
    >
      {/* ── 顶部工具栏 ── */}
      <div
        className="flex items-center justify-between px-4 py-2"
        style={{
          borderBottom: "1px solid var(--border)",
          flexShrink: 0,
          minHeight: 48,
        }}
      >
        {/* 左：面包屑 */}
        <div className="flex items-center gap-1 text-xs" style={{ color: "var(--muted-foreground)" }}>
          <span>算法管理</span>
          <ChevronRight size={12} />
          <span style={{ color: "var(--foreground)" }}>合成模板编辑器</span>
        </div>

        {/* 中：缩放 + 网格/标尺 + 编辑工具条 */}
        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-1 rounded"
            style={{ background: "var(--muted)", padding: "2px 6px" }}
          >
            <button
              className="flex items-center justify-center rounded"
              style={{
                width: 22,
                height: 22,
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--muted-foreground)",
              }}
              onClick={() => setZoom((z) => Math.max(50, z - 10))}
            >
              <RotateCcw size={12} />
            </button>
            <button
              className="flex items-center justify-center rounded"
              style={{
                width: 22,
                height: 22,
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--muted-foreground)",
              }}
              onClick={() => setZoom((z) => Math.max(50, z - 10))}
            >
              <ZoomOut size={12} />
            </button>
            <span
              className="text-xs font-medium px-1"
              style={{ color: "var(--foreground)", minWidth: 40, textAlign: "center" }}
            >
              {zoom}%
            </span>
            <button
              className="flex items-center justify-center rounded"
              style={{
                width: 22,
                height: 22,
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--muted-foreground)",
              }}
              onClick={() => setZoom((z) => Math.min(200, z + 10))}
            >
              <ZoomIn size={12} />
            </button>
            <button
              className="flex items-center justify-center rounded"
              style={{
                width: 22,
                height: 22,
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--muted-foreground)",
              }}
              onClick={() => setZoom((z) => Math.min(200, z + 10))}
            >
              <RotateCw size={12} />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded"
              style={{
                background: showGrid ? "var(--accent)" : "var(--muted)",
                border: `1px solid ${showGrid ? "var(--primary)" : "var(--border)"}`,
                color: showGrid ? "var(--primary)" : "var(--muted-foreground)",
                cursor: "pointer",
              }}
              onClick={() => setShowGrid((v) => !v)}
            >
              <Grid3x3 size={12} />
              网格
            </button>
            <button
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded"
              style={{
                background: showRuler ? "var(--accent)" : "var(--muted)",
                border: `1px solid ${showRuler ? "var(--primary)" : "var(--border)"}`,
                color: showRuler ? "var(--primary)" : "var(--muted-foreground)",
                cursor: "pointer",
              }}
              onClick={() => setShowRuler((v) => !v)}
            >
              <Ruler size={12} />
              标尺
            </button>
          </div>

          <div className="flex items-center gap-1 rounded px-1 py-1" style={{ background: "var(--muted)", border: "1px solid var(--border)" }}>
            <button
              type="button"
              className="flex items-center justify-center rounded"
              style={{
                width: 28,
                height: 28,
                background: canvasTool === "select" ? "var(--accent)" : "var(--card)",
                border: `1px solid ${canvasTool === "select" ? "var(--primary)" : "var(--border)"}`,
                color: canvasTool === "select" ? "var(--primary)" : "var(--muted-foreground)",
                cursor: "pointer",
              }}
              onClick={() => setCanvasTool("select")}
              title="选择"
              aria-label="选择"
            >
              <MousePointer2 size={14} />
            </button>
            <button
              type="button"
              className="flex items-center justify-center rounded"
              style={{
                width: 28,
                height: 28,
                background: canvasTool === "grab" ? "var(--accent)" : "var(--card)",
                border: `1px solid ${canvasTool === "grab" ? "var(--primary)" : "var(--border)"}`,
                color: canvasTool === "grab" ? "var(--primary)" : "var(--muted-foreground)",
                cursor: "pointer",
              }}
              onClick={() => setCanvasTool("grab")}
              title="抓取（平移视口）"
              aria-label="抓取"
            >
              <Hand size={14} />
            </button>
            <button
              type="button"
              className="flex items-center justify-center rounded"
              style={{ width: 28, height: 28, background: "var(--card)", border: "1px solid var(--border)", color: "var(--muted-foreground)", cursor: "pointer" }}
              onClick={undo}
              title="撤销"
              aria-label="撤销"
            >
              <RotateCcw size={14} />
            </button>
            <button
              type="button"
              className="flex items-center justify-center rounded"
              style={{ width: 28, height: 28, background: "var(--card)", border: "1px solid var(--border)", color: "var(--muted-foreground)", cursor: "pointer" }}
              onClick={redo}
              title="还原"
              aria-label="还原"
            >
              <Redo2 size={14} />
            </button>
            <button
              className="flex items-center justify-center rounded"
              style={{ width: 28, height: 28, background: draftSnapshot ? "var(--accent)" : "var(--card)", border: "1px solid var(--border)", color: draftSnapshot ? "var(--primary)" : "var(--muted-foreground)", cursor: "pointer" }}
              onClick={saveDraft}
              title={draftSnapshot ? "已临存" : "临时保存"}
              aria-label="临时保存"
            >
              <Save size={14} />
            </button>
            <button
              className="flex items-center justify-center rounded"
              style={{ width: 28, height: 28, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)", color: "var(--destructive)", cursor: "pointer" }}
              onClick={() => selectedId ? deleteElement(selectedId) : toast.warning("请先选中元素")}
              title="删除选中"
              aria-label="删除选中"
            >
              <Trash2 size={14} />
            </button>
            <button
              className="flex items-center justify-center rounded"
              style={{ width: 28, height: 28, background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)", color: "var(--destructive)", cursor: "pointer" }}
              onClick={clearCanvas}
              title="清空画布"
              aria-label="清空画布"
            >
              <Eraser size={14} />
            </button>
          </div>
        </div>

        {/* 右：操作按钮 */}
        <div className="flex items-center gap-2" style={{ position: "relative" }}>
          <div style={{ position: "relative" }}>
            <button
              className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded"
              style={{
                background: showVersionHistory ? "var(--accent)" : "var(--muted)",
                border: `1px solid ${showVersionHistory ? "var(--primary)" : "var(--border)"}`,
                color: showVersionHistory ? "var(--primary)" : "var(--muted-foreground)",
                cursor: "pointer",
              }}
              onClick={() => setShowVersionHistory((v) => !v)}
            >
              <History size={12} />
              历史版本
            </button>
            {showVersionHistory && (
              <div
                className="rounded-md p-2"
                style={{
                  position: "absolute",
                  top: "calc(100% + 6px)",
                  left: 0,
                  width: 320,
                  maxHeight: 280,
                  overflowY: "auto",
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
                  zIndex: 40,
                }}
              >
                {versions.length === 0 ? (
                  <div className="text-xs px-2 py-2" style={{ color: "var(--muted-foreground)" }}>
                    暂无历史版本，请先保存模板
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {versions.map((ver) => (
                      <button
                        key={ver.id}
                        className="w-full text-left rounded px-2 py-2"
                        style={{ background: "var(--muted)", border: "1px solid var(--border)", cursor: "pointer" }}
                        onClick={() => applyVersion(ver)}
                      >
                        <div className="text-xs" style={{ color: "var(--foreground)" }}>{ver.templateName}</div>
                        <div className="text-[11px]" style={{ color: "var(--muted-foreground)" }}>{ver.createdAt} · {ver.width}×{ver.height}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
          <button
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded"
            style={{
              background: "var(--muted)",
              border: "1px solid var(--border)",
              color: "var(--muted-foreground)",
              cursor: "pointer",
            }}
            onClick={() => setShowPreview(true)}
          >
            <Eye size={12} />
            预览效果
          </button>
          <button
            className="flex items-center gap-1.5 text-xs px-4 py-1.5 rounded font-medium"
            style={{
              background: "var(--primary)",
              border: "none",
              color: "var(--primary-foreground)",
              cursor: "pointer",
            }}
            onClick={saveTemplate}
          >
            <Save size={12} />
            保存模板
          </button>
        </div>
      </div>

      {/* ── 主体三栏布局 ── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── 左侧面板 ── */}
        <div
          className="flex flex-col overflow-hidden"
          style={{
            width: 192,
            flexShrink: 0,
            borderRight: "1px solid var(--border)",
          }}
        >
          <div
            className="px-3 py-2.5"
            style={{ borderBottom: "1px solid var(--border)", flex: "0 0 50%", display: "flex", flexDirection: "column", minHeight: 0 }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold" style={{ color: "var(--foreground)" }}>已有模板</span>
              <button
                className="text-xs px-2 py-0.5 rounded"
                style={{ background: "var(--muted)", border: "1px solid var(--border)", color: "var(--muted-foreground)" }}
                onClick={createTemplateFromCurrent}
              >
                复制新建
              </button>
            </div>
            <div className="flex-1 overflow-y-auto flex flex-col gap-1">
              {templates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="px-2 py-1.5 rounded text-xs cursor-pointer"
                  style={{
                    background: activeTemplateId === tpl.id ? "var(--accent)" : "var(--muted)",
                    border: `1px solid ${activeTemplateId === tpl.id ? "var(--primary)" : "var(--border)"}`,
                    color: activeTemplateId === tpl.id ? "var(--primary)" : "var(--muted-foreground)",
                  }}
                  onClick={() => loadTemplate(tpl)}
                >
                  <div className="font-medium truncate">{tpl.name}</div>
                  <div className="text-[10px] opacity-80">{tpl.updatedAt}</div>
                  <button
                    className="mt-1 text-[10px]"
                    style={{ color: "var(--destructive)", background: "transparent", border: "none", cursor: "pointer", padding: 0 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteTemplate(tpl.id);
                    }}
                  >
                    删除
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div style={{ flex: "1 1 50%", display: "flex", flexDirection: "column", minHeight: 0 }}>
            {/* 组件库标题 */}
            <div
              className="px-4 py-2.5 text-xs font-semibold"
              style={{
                borderBottom: "1px solid var(--border)",
                color: "var(--foreground)",
                flexShrink: 0,
              }}
            >
              组件库
            </div>

            {/* 选项卡 */}
            <div
              className="flex"
              style={{ borderBottom: "1px solid var(--border)", flexShrink: 0 }}
            >
              {(["basic", "scene"] as const).map((tab) => (
                <button
                  key={tab}
                  className="flex-1 text-xs py-2"
                  style={{
                    background: compTab === tab ? "var(--accent)" : "transparent",
                    color: compTab === tab ? "var(--primary)" : "var(--muted-foreground)",
                    borderTop: "none",
                    borderLeft: "none",
                    borderRight: "none",
                    borderBottom: compTab === tab ? `2px solid var(--primary)` : "2px solid transparent",
                    cursor: "pointer",
                    fontWeight: compTab === tab ? 600 : 400,
                  }}
                  onClick={() => setCompTab(tab)}
                >
                  {tab === "basic" ? "基础组件" : "场景组件"}
                </button>
              ))}
            </div>

            {/* 组件列表 */}
            <div className="flex-1 overflow-y-auto p-2">
            {compTab === "basic" && (
              <div>
                <div
                  className="text-xs px-1 py-1 mb-1"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  布局与媒体
                </div>
                <div className="flex flex-col gap-1">
                  {basicComponents.map((comp) => (
                    <div
                      key={comp.type + comp.label}
                      className="flex items-center gap-2 px-2 py-2 rounded cursor-pointer transition-all"
                      style={{
                        background: "var(--muted)",
                        border: "1px solid var(--border)",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLDivElement).style.borderColor = "var(--primary)";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)";
                      }}
                      onClick={() => handleAddComponent(comp)}
                    >
                      <div
                        className="flex items-center justify-center rounded"
                        style={{
                          width: 28,
                          height: 28,
                          background: "var(--accent)",
                          color: "var(--primary)",
                          flexShrink: 0,
                        }}
                      >
                        {comp.icon}
                      </div>
                      <div>
                        <div className="text-xs font-medium" style={{ color: "var(--foreground)" }}>
                          {comp.label}
                        </div>
                        <div className="text-xs" style={{ color: "var(--muted-foreground)", fontSize: 10 }}>
                          {comp.subLabel}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div
                  className="text-xs px-1 py-1 mb-1 mt-3"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  安全与标识
                </div>
                <div className="flex flex-col gap-1">
                  {securityComponents.map((comp) => (
                    <div
                      key={comp.type + comp.label}
                      className="flex items-center gap-2 px-2 py-2 rounded cursor-pointer transition-all"
                      style={{
                        background: "var(--muted)",
                        border: "1px solid var(--border)",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLDivElement).style.borderColor = "var(--primary)";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLDivElement).style.borderColor = "var(--border)";
                      }}
                      onClick={() => handleAddComponent(comp)}
                    >
                      <div
                        className="flex items-center justify-center rounded"
                        style={{
                          width: 28,
                          height: 28,
                          background: "var(--accent)",
                          color: "var(--info)",
                          flexShrink: 0,
                        }}
                      >
                        {comp.icon}
                      </div>
                      <div>
                        <div className="text-xs font-medium" style={{ color: "var(--foreground)" }}>
                          {comp.label}
                        </div>
                        <div className="text-xs" style={{ color: "var(--muted-foreground)", fontSize: 10 }}>
                          {comp.subLabel}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {compTab === "scene" && (
              <div className="flex items-center justify-center h-20">
                <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                  暂无场景组件
                </span>
              </div>
            )}
            </div>
          </div>
        </div>

        {/* ── 中间画布区域 ── */}
        <div
          ref={canvasViewportRef}
          className="flex-1"
          style={{ background: "var(--muted)", position: "relative" }}
          onClick={() => {
            if (canvasTool !== "grab") selectElement(null);
          }}
        >
          {/* 标尺 */}
          {showRuler && (
            <>
              {/* 左上角 */}
              <div
                style={{
                  position: "sticky",
                  top: 0,
                  left: 0,
                  width: rulerSize,
                  height: rulerSize,
                  background: "var(--card)",
                  borderRight: "1px solid var(--border)",
                  borderBottom: "1px solid var(--border)",
                  zIndex: 10,
                  flexShrink: 0,
                }}
              />
            </>
          )}

          <div
            ref={canvasScrollRef}
            className="flex items-start justify-center"
            style={{
              padding: showRuler ? `${rulerSize}px 12px 12px ${rulerSize}px` : "12px",
              minWidth: "100%",
              minHeight: "100%",
              overflow: isScaledView ? "auto" : "hidden",
              cursor: canvasTool === "grab" ? "grab" : "default",
              touchAction: canvasTool === "grab" ? "none" : undefined,
            }}
            onPointerDown={(e) => {
              if (canvasTool !== "grab") return;
              const sc = canvasScrollRef.current;
              if (!sc) return;
              grabPanRef.current = {
                startX: e.clientX,
                startY: e.clientY,
                sl: sc.scrollLeft,
                st: sc.scrollTop,
              };
              sc.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (canvasTool !== "grab" || !grabPanRef.current) return;
              const sc = canvasScrollRef.current;
              if (!sc) return;
              const dx = e.clientX - grabPanRef.current.startX;
              const dy = e.clientY - grabPanRef.current.startY;
              sc.scrollLeft = grabPanRef.current.sl - dx;
              sc.scrollTop = grabPanRef.current.st - dy;
            }}
            onPointerUp={(e) => {
              grabPanRef.current = null;
              const sc = canvasScrollRef.current;
              if (sc?.hasPointerCapture(e.pointerId)) {
                try {
                  sc.releasePointerCapture(e.pointerId);
                } catch {
                  /* ignore */
                }
              }
            }}
            onPointerCancel={(e) => {
              grabPanRef.current = null;
              const sc = canvasScrollRef.current;
              if (sc?.hasPointerCapture(e.pointerId)) {
                try {
                  sc.releasePointerCapture(e.pointerId);
                } catch {
                  /* ignore */
                }
              }
            }}
          >
            {/* 画布容器 */}
            <div style={{ position: "relative" }}>
              {/* 水平标尺 */}
              {showRuler && (
                <div
                  style={{
                    position: "absolute",
                    top: -rulerSize,
                    left: 0,
                    width: canvasW * scale,
                    height: rulerSize,
                    background: "var(--card)",
                    borderBottom: "1px solid var(--border)",
                    overflow: "hidden",
                  }}
                >
                  {renderRulerTicks(canvasW, "h")}
                </div>
              )}

              {/* 垂直标尺 */}
              {showRuler && (
                <div
                  style={{
                    position: "absolute",
                    left: -rulerSize,
                    top: 0,
                    width: rulerSize,
                    height: canvasH * scale,
                    background: "var(--card)",
                    borderRight: "1px solid var(--border)",
                    overflow: "hidden",
                  }}
                >
                  {renderRulerTicks(canvasH, "v")}
                </div>
              )}

              {/* 尺寸说明 */}
              <div
                style={{
                  position: "absolute",
                  top: -(rulerSize + 18),
                  left: 0,
                  fontSize: 11,
                  color: "var(--muted-foreground)",
                }}
              >
                {canvasW} × {canvasH}px · {templateName}
              </div>

              {/* 实际画布 */}
              <div
                ref={canvasRef}
                style={{
                  width: canvasW * scale,
                  height: canvasH * scale,
                  background: "var(--background)",
                  position: "relative",
                  overflow: "hidden",
                  cursor: "default",
                  border: "1px solid var(--border)",
                }}
                onClick={(e) => {
                  if (e.target === canvasRef.current) selectElement(null);
                }}
              >
                {/* 网格 */}
                {showGrid && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      backgroundImage: `
                        linear-gradient(var(--border) 1px, transparent 1px),
                        linear-gradient(90deg, var(--border) 1px, transparent 1px)
                      `,
                      backgroundSize: `${20 * scale}px ${20 * scale}px`,
                      opacity: 0.4,
                    }}
                  />
                )}

                {/* 元素 */}
                {elements.map((el) => {
                  const style = getElementStyle(el.type, selectedId === el.id);
                  return (
                    <div
                      key={el.id}
                      style={{
                        position: "absolute",
                        left: el.x * scale,
                        top: el.y * scale,
                        width: el.w * scale,
                        height: el.h * scale,
                        borderStyle: style.borderStyle,
                        borderWidth: style.borderWidth,
                        borderColor: style.borderColor,
                        background: style.background,
                        boxSizing: "border-box",
                        cursor: el.locked ? "not-allowed" : "move",
                        userSelect: "none",
                      }}
                      onMouseDown={(e) => handleMouseDown(e, el.id)}
                      onClick={(e) => {
                        e.stopPropagation();
                        selectElement(el.id);
                      }}
                    >
                      {/* 元素内容 */}
                      <div
                        className="absolute inset-0 flex flex-col items-center justify-center gap-1"
                        style={{ pointerEvents: "none" }}
                      >
                        <div style={{ color: style.borderColor, opacity: 0.8 }}>
                          {getElementIcon(el.type)}
                        </div>
                        <div
                          className="text-center px-1"
                          style={{
                            fontSize: Math.max(9, 11 * scale),
                            color: "var(--muted-foreground)",
                            lineHeight: 1.3,
                          }}
                        >
                          <div style={{ color: "var(--foreground)", fontWeight: 500 }}>{el.label}</div>
                          <div>{`{${el.fieldKey}}`}</div>
                        </div>
                      </div>

                      {/* 锁定角标 */}
                      {el.locked && (
                        <div
                          className="absolute bottom-0.5 right-0.5"
                          style={{ color: "var(--muted-foreground)" }}
                        >
                          <Lock size={10} />
                        </div>
                      )}

                      {/* 选中控制点 */}
                      {selectedId === el.id && !el.locked && (
                        <>
                          {[
                            { top: -4, left: -4 },
                            { top: -4, left: "50%", marginLeft: -4 },
                            { top: -4, right: -4 },
                            { top: "50%", left: -4, marginTop: -4 },
                            { top: "50%", right: -4, marginTop: -4 },
                            { bottom: -4, left: -4 },
                            { bottom: -4, left: "50%", marginLeft: -4 },
                            { bottom: -4, right: -4 },
                          ].map((pos, i) => (
                            <div
                              key={i}
                              style={{
                                position: "absolute",
                                width: 8,
                                height: 8,
                                background: "var(--primary)",
                                border: "1.5px solid var(--primary-foreground)",
                                borderRadius: 2,
                                ...pos,
                              }}
                            />
                          ))}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* ── 右侧属性面板 ── */}
        <div
          className="flex flex-col overflow-hidden"
          style={{
            width: 240,
            flexShrink: 0,
            borderLeft: "1px solid var(--border)",
          }}
        >
          {selectedEl ? (
            <>
              {/* 标题栏 */}
              <div
                className="flex items-center justify-between px-4 py-3"
                style={{ borderBottom: "1px solid var(--border)", flexShrink: 0 }}
              >
                <div>
                  <div className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
                    {selectedEl.label}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: "var(--muted-foreground)" }}>
                    {{
                      image: "Image",
                      text: "Text",
                      datetime: "DateTime",
                      antiforge: "AntiForge",
                      qrcode: "QRCode",
                      logo: "Logo",
                      violation_info: "Text",
                      plate_crop: "Image",
                    }[selectedEl.type]}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted-foreground)", padding: 4 }}
                    onClick={() => duplicateElement(selectedEl.id)}
                    title="复制"
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--destructive)", padding: 4 }}
                    onClick={() => deleteElement(selectedEl.id)}
                    title="删除"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                {/* 位置与尺寸 */}
                <div
                  className="px-4 py-3"
                  style={{ borderBottom: "1px solid var(--border)" }}
                >
                  <div className="text-xs font-semibold mb-3" style={{ color: "var(--muted-foreground)" }}>
                    位置与尺寸
                  </div>
                  <div className="flex gap-3 mb-2">
                    <div className="flex-1">
                      <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>X</div>
                      <input
                        type="number"
                        className="w-full input-tech text-center"
                        style={{ fontSize: 12 }}
                        value={selectedEl.x}
                        onChange={(e) => updateProp("x", Number(e.target.value))}
                      />
                    </div>
                    <div className="flex-1">
                      <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>Y</div>
                      <input
                        type="number"
                        className="w-full input-tech text-center"
                        style={{ fontSize: 12 }}
                        value={selectedEl.y}
                        onChange={(e) => updateProp("y", Number(e.target.value))}
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>W</div>
                      <input
                        type="number"
                        className="w-full input-tech text-center"
                        style={{ fontSize: 12 }}
                        value={selectedEl.w}
                        onChange={(e) => updateProp("w", Number(e.target.value))}
                      />
                    </div>
                    <div className="flex-1">
                      <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>H</div>
                      <input
                        type="number"
                        className="w-full input-tech text-center"
                        style={{ fontSize: 12 }}
                        value={selectedEl.h}
                        onChange={(e) => updateProp("h", Number(e.target.value))}
                      />
                    </div>
                  </div>
                </div>

                {/* 数据绑定 */}
                <div
                  className="px-4 py-3"
                  style={{ borderBottom: "1px solid var(--border)" }}
                >
                  <button
                    className="flex items-center justify-between w-full mb-2"
                    style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
                    onClick={() => setBindingExpanded((v) => !v)}
                  >
                    <div
                      className="flex items-center gap-1.5 text-xs font-semibold"
                      style={{ color: "var(--muted-foreground)" }}
                    >
                      <Link size={11} />
                      数据绑定
                    </div>
                    <ChevronDown
                      size={12}
                      style={{
                        color: "var(--muted-foreground)",
                        transform: bindingExpanded ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "transform 0.2s",
                      }}
                    />
                  </button>
                  {bindingExpanded && (
                    <div>
                      <div
                        className="flex items-center justify-between text-xs px-3 py-2 rounded mb-2"
                        style={{
                          background: "var(--muted)",
                          border: "1px solid var(--border)",
                          color: "var(--foreground)",
                        }}
                      >
                        <span>{`{${selectedEl.fieldKey}}`}</span>
                        <ChevronDown size={11} style={{ color: "var(--muted-foreground)" }} />
                      </div>
                      <div
                        className="flex items-center gap-2 text-xs px-3 py-2 rounded"
                        style={{
                          background: "rgba(56,189,248,0.08)",
                          border: "1px solid rgba(56,189,248,0.2)",
                          color: "var(--primary)",
                        }}
                      >
                        <Link size={10} />
                        {`{${selectedEl.fieldKey}}`}
                      </div>
                    </div>
                  )}
                </div>

                {/* 锁定位置 */}
                <div className="px-4 py-3">
                  <div
                    className="flex items-center justify-between text-xs"
                    style={{ color: "var(--muted-foreground)" }}
                  >
                    <span className="font-semibold">锁定位置</span>
                    <button
                      style={{ background: "none", border: "none", cursor: "pointer", color: selectedEl.locked ? "var(--warning)" : "var(--muted-foreground)" }}
                      onClick={() => toggleLock(selectedEl.id)}
                      title={selectedEl.locked ? "解锁" : "锁定"}
                    >
                      {selectedEl.locked ? <Lock size={14} /> : <Unlock size={14} />}
                    </button>
                  </div>
                </div>
              </div>
              {layerPanel}

              {/* 底部画布信息 */}
              <div
                className="px-4 py-3"
                style={{ borderTop: "1px solid var(--border)", flexShrink: 0 }}
              >
                <div className="mb-2">
                  <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>模板名称</div>
                  <input className="input-tech w-full" value={templateName} onChange={(e) => setTemplateName(e.target.value)} />
                </div>
                <div className="mb-2">
                  <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>画布尺寸自定义</div>
                  <div className="flex items-center gap-2">
                    <input type="number" className="input-tech w-full text-center" value={canvasW} onChange={(e) => setCanvasW(Math.max(320, Number(e.target.value) || 320))} />
                    <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>×</span>
                    <input type="number" className="input-tech w-full text-center" value={canvasH} onChange={(e) => setCanvasH(Math.max(240, Number(e.target.value) || 240))} />
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span style={{ color: "var(--muted-foreground)" }}>画布尺寸</span>
                  <span style={{ color: "var(--foreground)" }}>{canvasW} × {canvasH}</span>
                </div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span style={{ color: "var(--muted-foreground)" }}>组件数量</span>
                  <span style={{ color: "var(--foreground)" }}>{elements.length}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span style={{ color: "var(--muted-foreground)" }}>缩放比例</span>
                  <span style={{ color: "var(--foreground)" }}>{zoom}%</span>
                </div>
              </div>
            </>
          ) : (
            <>
              <div
                className="px-4 py-3 text-xs font-semibold"
                style={{ borderBottom: "1px solid var(--border)", color: "var(--foreground)", flexShrink: 0 }}
              >
                属性面板
              </div>
              <div className="flex-1 flex flex-col items-center justify-center gap-2 px-4">
                <Layers size={24} style={{ color: "var(--muted-foreground)" }} />
                <span className="text-xs text-center" style={{ color: "var(--muted-foreground)" }}>
                  点击画布中的元素以查看和编辑属性
                </span>
              </div>
              {layerPanel}
              <div
                className="px-4 py-3"
                style={{ borderTop: "1px solid var(--border)", flexShrink: 0 }}
              >
                <div className="mb-2">
                  <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>模板名称</div>
                  <input className="input-tech w-full" value={templateName} onChange={(e) => setTemplateName(e.target.value)} />
                </div>
                <div className="mb-2">
                  <div className="text-xs mb-1" style={{ color: "var(--muted-foreground)" }}>画布尺寸自定义</div>
                  <div className="flex items-center gap-2">
                    <input type="number" className="input-tech w-full text-center" value={canvasW} onChange={(e) => setCanvasW(Math.max(320, Number(e.target.value) || 320))} />
                    <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>×</span>
                    <input type="number" className="input-tech w-full text-center" value={canvasH} onChange={(e) => setCanvasH(Math.max(240, Number(e.target.value) || 240))} />
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span style={{ color: "var(--muted-foreground)" }}>画布尺寸</span>
                  <span style={{ color: "var(--foreground)" }}>{canvasW} × {canvasH}</span>
                </div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span style={{ color: "var(--muted-foreground)" }}>组件数量</span>
                  <span style={{ color: "var(--foreground)" }}>{elements.length}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span style={{ color: "var(--muted-foreground)" }}>缩放比例</span>
                  <span style={{ color: "var(--foreground)" }}>{zoom}%</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.6)" }} onClick={() => setShowPreview(false)}>
          <div className="rounded-lg p-4" style={{ width: 760, background: "var(--card)", border: "1px solid var(--border)" }} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>预览效果 · {templateName}</div>
              <button onClick={() => setShowPreview(false)} style={{ background: "none", border: "none", color: "var(--muted-foreground)", cursor: "pointer" }}>
                <ChevronDown size={16} style={{ transform: "rotate(90deg)" }} />
              </button>
            </div>
            <div style={{ border: "1px solid var(--border)", background: "var(--background)", width: "100%", aspectRatio: `${canvasW}/${canvasH}`, position: "relative", overflow: "hidden" }}>
              {elements.map((el) => (
                <div
                  key={el.id}
                  style={{
                    position: "absolute",
                    left: `${(el.x / canvasW) * 100}%`,
                    top: `${(el.y / canvasH) * 100}%`,
                    width: `${(el.w / canvasW) * 100}%`,
                    height: `${(el.h / canvasH) * 100}%`,
                    border: "1px dashed var(--primary)",
                    color: "var(--muted-foreground)",
                    fontSize: 10,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {el.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
