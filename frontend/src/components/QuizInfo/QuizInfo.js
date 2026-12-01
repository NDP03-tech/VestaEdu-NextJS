import React, { useState, useEffect } from "react";
import axios from "axios";
import config from "../../config";
import {
  Input,
  Select,
  Button,
  Checkbox,
  Modal,
  InputNumber,
  Switch,
  Space,
  message,
} from "antd";
import {
  FilterOutlined,
  MessageOutlined,
  EyeOutlined,
  PlusOutlined,
  DownOutlined,
  CopyOutlined,
} from "@ant-design/icons";
import ExplanationEditor from "../Explanation/ExplanationEditor";

const { Option } = Select;

/* ------------------------------------------------------------------ */
/* Constants                                                           */
/* ------------------------------------------------------------------ */

const defaultSettings = {
  mode: "practice",
  revealAnswers: false,
  oneQuestionPerPage: false,
  showQuestionNumbers: true,
  shuffle: "none",
  timeLimit: 0,
  maxAttempts: "Unlimited",
  showFeedback: true,
  displayScore: true,
  specialChars: "",
  headerText: "",
  instructionText: "",
  quizCompleteMessage: "",
  showHeaderInput: false,
  showCompletionInput: false,
  showInstructionInput: false,
};

const DISPLAY_TOGGLES = [
  { key: "oneQuestionPerPage", label: "One question per page" },
  { key: "showQuestionNumbers", label: "Show question numbers" },
];

const SHUFFLE_OPTIONS = [
  { value: "none", label: "None" },
  { value: "questions", label: "Shuffle questions" },
  { value: "answers", label: "Shuffle answers" },
  { value: "both", label: "Shuffle questions & answers" },
];

const QUIZ_STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

const MESSAGE_EDITORS = [
  { key: "headerText", label: "Header text" },
  { key: "instructionText", label: "Instruction text" },
  { key: "quizCompleteMessage", label: "Completion message" },
];

const FEEDBACK_TOGGLES = [
  { key: "showHeaderInput", label: "Show header input" },
  { key: "showInstructionInput", label: "Show instruction input" },
  { key: "showCompletionInput", label: "Show completion input" },
  { key: "showFeedback", label: "Show feedback" },
  { key: "displayScore", label: "Display score" },
];

/* ------------------------------------------------------------------ */
/* Small presentational helpers                                        */
/* ------------------------------------------------------------------ */

const Field = ({ label, children, hint }) => (
  <div className="flex min-w-0 flex-col gap-2">
    <label className="text-[11px] font-bold uppercase tracking-[0.12em] text-[color:var(--va-text-subtle)]">{label}</label>
    {children}
    {hint && <span className="text-xs leading-5 text-[color:var(--va-text-subtle)]">{hint}</span>}
  </div>
);

const Group = ({ title, children, className = "" }) => (
  <div
    className={`rounded-lg border border-[color:var(--va-border)] bg-[var(--va-bg-app)] p-4 ${className}`}
  >
    {title && (
      <h4 className="mb-3 text-sm font-semibold text-[color:var(--va-text)]">{title}</h4>
    )}
    {children}
  </div>
);

const ToggleRow = ({ label, checked, onChange }) => (
  <div className="flex items-center justify-between gap-4 rounded-md bg-[var(--va-bg-surface)] px-3 py-2.5 ring-1 ring-[color:var(--va-border-strong)]">
    <span className="text-sm text-[color:var(--va-text-muted)]">{label}</span>
    <Switch size="small" checked={checked} onChange={onChange} />
  </div>
);

const AccordionItem = ({
  icon,
  iconClass,
  title,
  open,
  onToggle,
  children,
}) => (
  <div className="overflow-hidden rounded-xl border border-[color:var(--va-border)] bg-[var(--va-bg-surface)]">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="flex w-full cursor-pointer items-center justify-between gap-3 border-0 bg-transparent px-5 py-4 text-left transition-colors hover:bg-[var(--va-bg-app)]"
    >
      <span className="flex items-center gap-3">
        <span className={`text-lg ${iconClass}`}>{icon}</span>
        <span className="text-[15px] font-semibold text-[color:var(--va-text)]">
          {title}
        </span>
      </span>
      <DownOutlined
        className={`text-xs text-[color:var(--va-text-subtle)] transition-transform duration-200 ${
          open ? "rotate-180" : ""
        }`}
      />
    </button>
    {open && (
      <div className="border-t border-[color:var(--va-border)] px-5 py-5">{children}</div>
    )}
  </div>
);

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

const QuizInfo = ({ onQuizInfoChange, quizId, quizInfo = {} }) => {
  const quizVersion = quizInfo.version;
  const [title, setTitle] = useState(quizInfo.title || "");
  const [category, setCategory] = useState(quizInfo.category || "");
  const [uiSettings, setUiSettings] = useState({
    ...defaultSettings,
    ...quizInfo.uiSettings,
  });

  const [categories, setCategories] = useState([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategory, setNewCategory] = useState("");

  const [visibleTo, setVisibleTo] = useState(quizInfo.visibleTo || "everyone");
  const [status, setStatus] = useState(quizInfo.status || "published");
  const [passingScore, setPassingScore] = useState(
    quizInfo.passingScore ?? 90,
  );
  const [availableClasses, setAvailableClasses] = useState([]);
  const [assignedClasses, setAssignedClasses] = useState(quizInfo.classes || []);

  const [activePanels, setActivePanels] = useState([]);

  const quizLink = `https://vestaedu.online/quiz/${quizId}`;

  const setSetting = (key, value) =>
    setUiSettings((prev) => ({ ...prev, [key]: value }));

  const togglePanel = (key) =>
    setActivePanels((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );

  /* ----------------------------- Effects ----------------------------- */

  useEffect(() => {
    onQuizInfoChange({
      title,
      category,
      uiSettings,
      visibleTo,
      status,
      passingScore,
      classes: assignedClasses,
      version: quizVersion,
    });
  }, [
    title,
    category,
    uiSettings,
    visibleTo,
    status,
    passingScore,
    assignedClasses,
    quizVersion,
    onQuizInfoChange,
  ]);

  useEffect(() => {
    axios
      .get(`${config.API_URL}/api/categories`)
      .then((res) => setCategories(res.data.map((c) => c.name)))
      .catch((err) => console.error("Lỗi khi lấy danh mục:", err));
  }, []);

  useEffect(() => {
    if (visibleTo === "classes") {
      axios
        .get(`${config.API_URL}/api/classes`)
        .then((res) => setAvailableClasses(res.data))
        .catch((err) => console.error("Lỗi khi lấy danh sách lớp:", err));
    }
  }, [visibleTo]);

  useEffect(() => {
    if (quizId && assignedClasses.length > 0) {
      assignedClasses.forEach((classId) => {
        axios
          .post(`${config.API_URL}/api/classes/${classId}/add-quiz`, { quizId })
          .catch((err) => console.error("Không thể gán quiz vào class:", err));
      });
    }
  }, [assignedClasses, quizId]);

  /* ----------------------------- Handlers ---------------------------- */

  const handleSaveCategory = async () => {
    try {
      const res = await axios.post(`${config.API_URL}/api/categories`, {
        name: newCategory,
      });
      const newCat = res.data.name;
      setCategories((prev) => [...prev, newCat]);
      setCategory(newCat);
      setNewCategory("");
      setShowCategoryModal(false);
      message.success("Category added successfully!");
    } catch (err) {
      message.error("❌ Không thể thêm danh mục");
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(quizLink);
    message.success("Link copied to clipboard!");
  };

  const toggleClass = (classId, checked) =>
    setAssignedClasses((prev) =>
      checked ? [...prev, classId] : prev.filter((id) => id !== classId),
    );

  /* ------------------------------ Render ----------------------------- */

  return (
    <div className="w-full space-y-5">
      {/* Header */}
      <header className="flex flex-col gap-2 border-b border-[color:var(--va-border)] pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[var(--va-brand-soft)] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[color:var(--va-brand-text)]">
            <FilterOutlined /> Quiz configuration
          </div>
          <h2 className="m-0 text-2xl font-bold tracking-tight text-[color:var(--va-text)] sm:text-[28px]">Quiz settings</h2>
          <p className="mb-0 mt-1.5 text-sm leading-6 text-[color:var(--va-text-subtle)]">Configure your quiz settings and options.</p>
        </div>
        <span className="text-xs font-medium text-[color:var(--va-text-subtle)]">Basic information <span className="text-[color:var(--va-danger)]">*</span></span>
      </header>

      {/* Basic info */}
      <section className="rounded-2xl border border-[color:var(--va-border)] bg-[var(--va-bg-surface)] p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--va-brand-soft)] text-[color:var(--va-brand-text)]"><FilterOutlined /></div>
          <div>
            <h3 className="m-0 text-base font-bold text-[color:var(--va-text)]">Basic information</h3>
            <p className="m-0 mt-0.5 text-xs text-[color:var(--va-text-subtle)]">Set a clear title, publishing state and category.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-4">
          <div className="lg:col-span-6">
            <Field label="Quiz title" hint="Use a short, descriptive name learners can recognize.">
              <Input size="large" value={title} onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. English Grammar – Unit 1"
                className="!h-12 !rounded-xl !border-[color:var(--va-border-strong)] !bg-[var(--va-bg-app)] !px-4 !text-sm hover:!border-[color:var(--va-brand)] focus:!border-[color:var(--va-brand)]" />
            </Field>
          </div>

          <div className="lg:col-span-3">
            <Field label="Publication status" hint="Control who can access this quiz.">
              <Select size="large" value={status} onChange={setStatus} className="w-full quiz-builder-select">
                {QUIZ_STATUS_OPTIONS.map((option) => (
                  <Option key={option.value} value={option.value}>
                    <span className="inline-flex items-center gap-2">
                      <span className={option.value === "published" ? "h-2 w-2 rounded-full bg-emerald-500" : option.value === "draft" ? "h-2 w-2 rounded-full bg-amber-500" : "h-2 w-2 rounded-full bg-slate-400"} />
                      {option.label}
                    </span>
                  </Option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="lg:col-span-3">
            <Field label="Category" hint="Organize quizzes by subject or course.">
              <div className="flex min-w-0 gap-2">
                <Select size="large" className="min-w-0 flex-1 quiz-builder-select" value={category}
                  onChange={setCategory} placeholder="Choose category">
                  <Option value="">Uncategorized</Option>
                  {categories.map((cat, index) => <Option key={index} value={cat}>{cat}</Option>)}
                </Select>
                <Button size="large" icon={<PlusOutlined />} onClick={() => setShowCategoryModal(true)}
                  title="Add new category" aria-label="Add new category"
                  className="!h-10 !w-10 !shrink-0 !rounded-xl !border-[color:var(--va-border-strong)] !bg-[var(--va-bg-app)] !text-[color:var(--va-brand-text)] hover:!border-[color:var(--va-brand)] hover:!bg-[var(--va-brand-soft)]" />
              </div>
            </Field>
          </div>
        </div>
      </section>

      {/* Advanced settings */}
      <div className="space-y-3">
        {/* 1. Display & order */}
        <AccordionItem
          icon={<FilterOutlined />}
          iconClass="text-[color:var(--va-brand-text)]"
          title="Display & order"
          open={activePanels.includes("1")}
          onToggle={() => togglePanel("1")}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Group title="Display options">
              <div className="space-y-2">
                {DISPLAY_TOGGLES.map(({ key, label }) => (
                  <ToggleRow
                    key={key}
                    label={label}
                    checked={uiSettings[key]}
                    onChange={(checked) => setSetting(key, checked)}
                  />
                ))}
              </div>
            </Group>

            <Group title="Question order">
              <Field label="Shuffle mode">
                <Select
                  className="w-full"
                  value={uiSettings.shuffle}
                  onChange={(value) => setSetting("shuffle", value)}
                >
                  {SHUFFLE_OPTIONS.map((opt) => (
                    <Option key={opt.value} value={opt.value}>
                      {opt.label}
                    </Option>
                  ))}
                </Select>
              </Field>
            </Group>

            <Group title="Quiz limits">
              <Field label="Mode">
                <Select
                  className="w-full"
                  value={uiSettings.mode}
                  onChange={(value) => setSetting("mode", value)}
                >
                  <Option value="practice">Practice</Option>
                  <Option value="exam">Exam</Option>
                </Select>
              </Field>
              <Field label="Time limit (minutes)">
                <InputNumber
                  className="w-full"
                  min={0}
                  value={uiSettings.timeLimit || 0}
                  onChange={(value) => setSetting("timeLimit", value || 0)}
                  placeholder="0 = No limit"
                />
              </Field>
            </Group>

            <Group title="Attempts">
              <Field label="Passing score (%)">
                <InputNumber
                  className="w-full"
                  min={0}
                  max={100}
                  value={passingScore}
                  onChange={(value) => setPassingScore(value ?? 90)}
                />
              </Field>
              <Field label="Max attempts">
                <Select
                  className="w-full"
                  value={uiSettings.maxAttempts}
                  onChange={(value) => setSetting("maxAttempts", value)}
                >
                  <Option value="Unlimited">Unlimited</Option>
                  {[1, 2, 3, 4, 5].map((attempt) => (
                    <Option key={attempt} value={attempt}>
                      {attempt}
                    </Option>
                  ))}
                </Select>
              </Field>
              {uiSettings.mode === "exam" && (
                <ToggleRow
                  label="Reveal answers after submission"
                  checked={uiSettings.revealAnswers}
                  onChange={(checked) => setSetting("revealAnswers", checked)}
                />
              )}
            </Group>
          </div>
        </AccordionItem>

        {/* 2. Feedback & messages */}
        <AccordionItem
          icon={<MessageOutlined />}
          iconClass="text-[color:var(--va-success)]"
          title="Feedback & messages"
          open={activePanels.includes("2")}
          onToggle={() => togglePanel("2")}
        >
          <div className="space-y-4">
            {MESSAGE_EDITORS.map(({ key, label }) => (
              <Group key={key} title={label}>
                <ExplanationEditor
                  value={uiSettings[key]}
                  onChange={(val) => setSetting(key, val)}
                />
              </Group>
            ))}

            <Group title="Display options">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {FEEDBACK_TOGGLES.map(({ key, label }) => (
                  <ToggleRow
                    key={key}
                    label={label}
                    checked={uiSettings[key]}
                    onChange={(checked) => setSetting(key, checked)}
                  />
                ))}
              </div>
            </Group>

            <Field label="Special characters">
              <Input
                value={uiSettings.specialChars}
                onChange={(e) => setSetting("specialChars", e.target.value)}
                placeholder="Enter special characters..."
              />
            </Field>
          </div>
        </AccordionItem>

        {/* 3. Visibility */}
        <AccordionItem
          icon={<EyeOutlined />}
          iconClass="text-[color:var(--va-warning)]"
          title="Visibility"
          open={activePanels.includes("3")}
          onToggle={() => togglePanel("3")}
        >
          <div className="space-y-4">
            <Field label="Quiz link">
              <Space.Compact style={{ width: "100%" }}>
                <Input value={quizLink} disabled className="font-mono" />
                <Button
                  type="primary"
                  icon={<CopyOutlined />}
                  onClick={handleCopyLink}
                >
                  Copy
                </Button>
              </Space.Compact>
            </Field>

            <Field label="Visible to">
              <Select
                className="w-full"
                value={visibleTo}
                onChange={setVisibleTo}
              >
                <Option value="everyone">Everyone</Option>
                <Option value="everyone_record">
                  Everyone (record answers)
                </Option>
                <Option value="classes">Learnclick classes</Option>
                <Option value="just_me">Just me</Option>
              </Select>
            </Field>

            {visibleTo === "classes" && (
              <Group title="Assign to classes">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {availableClasses.map((cls) => {
                    const checked = assignedClasses.includes(cls.id);
                    return (
                      <label
                        key={cls.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-md border bg-[var(--va-bg-surface)] px-3 py-2.5 text-sm transition-colors ${
                          checked
                            ? "border-[color:var(--va-brand)] text-[color:var(--va-brand-text)]"
                            : "border-[color:var(--va-border)] text-[color:var(--va-text-muted)] hover:border-[color:var(--va-border-strong)]"
                        }`}
                      >
                        <Checkbox
                          checked={checked}
                          onChange={(e) =>
                            toggleClass(cls.id, e.target.checked)
                          }
                        />
                        <span className="font-medium">{cls.name}</span>
                      </label>
                    );
                  })}
                </div>
              </Group>
            )}
          </div>
        </AccordionItem>
      </div>

      {/* Category modal */}
      <Modal
        title="Add new category"
        open={showCategoryModal}
        onOk={handleSaveCategory}
        onCancel={() => setShowCategoryModal(false)}
        okText="Save"
        cancelText="Cancel"
      >
        <Input
          size="large"
          autoFocus
          placeholder="Enter category name..."
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          onPressEnter={handleSaveCategory}
        />
      </Modal>
    </div>
  );
};

export default QuizInfo;
