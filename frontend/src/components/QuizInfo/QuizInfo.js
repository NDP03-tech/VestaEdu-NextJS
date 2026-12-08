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
  SettingOutlined,
  FieldTimeOutlined,
  MessageOutlined,
  ShareAltOutlined,
  PlusOutlined,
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
  { key: "oneQuestionPerPage", label: "Mỗi trang một câu hỏi", hint: "Học viên bấm Tiếp để sang câu sau" },
  { key: "showQuestionNumbers", label: "Hiện số thứ tự câu hỏi" },
  { key: "showFeedback", label: "Hiện nhận xét sau khi nộp" },
  { key: "displayScore", label: "Hiện điểm sau khi nộp" },
];

const SHUFFLE_OPTIONS = [
  { value: "none", label: "Giữ nguyên thứ tự" },
  { value: "questions", label: "Đảo thứ tự câu hỏi" },
  { value: "answers", label: "Đảo thứ tự đáp án" },
  { value: "both", label: "Đảo cả câu hỏi và đáp án" },
];

const QUIZ_STATUS_OPTIONS = [
  { value: "draft", label: "Bản nháp (ẩn với học viên)" },
  { value: "published", label: "Đã xuất bản" },
  { value: "archived", label: "Lưu trữ" },
];

const MODES = [
  {
    value: "practice",
    title: "Luyện tập",
    desc: "Làm lại không giới hạn, xem đáp án ngay.",
  },
  {
    value: "exam",
    title: "Thi thử",
    desc: "Có giới hạn lượt làm; đáp án ẩn cho đến khi bạn mở.",
  },
];

const TIME_PRESETS = [0, 20, 40, 60, 90];

// Mỗi nội dung hiển thị cho học viên: bật/tắt + soạn thảo
const MESSAGES = [
  {
    toggle: "showInstructionInput",
    key: "instructionText",
    label: "Hướng dẫn trước khi làm bài",
    hint: "Hiện ở màn hình bắt đầu.",
  },
  {
    toggle: "showCompletionInput",
    key: "quizCompleteMessage",
    label: "Lời nhắn sau khi nộp bài",
    hint: "Hiện ở màn hình kết quả.",
  },
];

/* ------------------------------------------------------------------ */
/* Small presentational helpers                                        */
/* ------------------------------------------------------------------ */

const Field = ({ label, hint, children }) => (
  <div className="qb-field flex flex-col gap-1.5">
    <label className="text-sm font-medium text-[color:var(--va-text)]">{label}</label>
    {children}
    {hint && <span className="text-xs text-[color:var(--va-text-subtle)]">{hint}</span>}
  </div>
);

const Section = ({ icon, tone = "brand", title, desc, children }) => (
  <section className="qb-info-card rounded-xl border border-[color:var(--va-border)] bg-[var(--va-bg-surface)] p-5 shadow-sm">
    <header className="mb-4 flex items-start gap-3">
      <span className="va-chip-icon" data-tone={tone} style={{ width: 36, height: 36, fontSize: 16 }} aria-hidden="true">
        {icon}
      </span>
      <div>
        <h3 className="m-0 text-base font-semibold text-[color:var(--va-text)]">{title}</h3>
        {desc && <p className="m-0 mt-0.5 text-sm text-[color:var(--va-text-subtle)]">{desc}</p>}
      </div>
    </header>
    <div className="space-y-4">{children}</div>
  </section>
);

const ToggleRow = ({ label, hint, checked, onChange }) => (
  <div className="qb-toggle-row flex items-center justify-between gap-4 rounded-lg bg-[var(--va-bg-surface-2)] px-3 py-2.5">
    <span className="min-w-0">
      <span className="block text-sm text-[color:var(--va-text)]">{label}</span>
      {hint && <span className="block text-xs text-[color:var(--va-text-subtle)]">{hint}</span>}
    </span>
    <Switch size="small" checked={!!checked} onChange={onChange} aria-label={label} />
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

  const quizLink = `https://vestaedu.online/quiz/${quizId}`;

  const setSetting = (key, value) =>
    setUiSettings((prev) => ({ ...prev, [key]: value }));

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
      message.success("Đã thêm danh mục");
    } catch (err) {
      message.error("Không thể thêm danh mục");
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(quizLink);
    message.success("Đã sao chép liên kết");
  };

  const toggleClass = (classId, checked) =>
    setAssignedClasses((prev) =>
      checked ? [...prev, classId] : prev.filter((id) => id !== classId),
    );

  /* ------------------------------ Render ----------------------------- */

  const isExam = uiSettings.mode === "exam";

  return (
    <div className="qb-info-grid grid w-full grid-cols-1 gap-5 xl:grid-cols-2">
      {/* Cột trái */}
      <div className="space-y-5">
        <Section
          icon={<SettingOutlined />}
          title="Thông tin cơ bản"
          desc="Tên đề, danh mục và trạng thái xuất bản."
        >
          <Field label="Tên bài quiz">
            <Input
              size="large"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: IELTS Reading Practice Test 1"
            />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Danh mục">
              <Space.Compact style={{ width: "100%" }}>
                <Select
                  className="flex-1"
                  value={category || undefined}
                  onChange={setCategory}
                  placeholder="Chọn danh mục"
                >
                  {categories.map((cat, index) => (
                    <Option key={index} value={cat}>
                      {cat}
                    </Option>
                  ))}
                </Select>
                <Button
                  icon={<PlusOutlined />}
                  onClick={() => setShowCategoryModal(true)}
                  title="Thêm danh mục mới"
                  aria-label="Thêm danh mục mới"
                />
              </Space.Compact>
            </Field>
            <Field label="Trạng thái">
              <Select value={status} onChange={setStatus}>
                {QUIZ_STATUS_OPTIONS.map((option) => (
                  <Option key={option.value} value={option.value}>
                    {option.label}
                  </Option>
                ))}
              </Select>
            </Field>
          </div>
        </Section>

        <Section
          icon={<FieldTimeOutlined />}
          tone="warning"
          title="Cách làm bài"
          desc="Chế độ, thời gian và số lượt làm."
        >
          <div role="radiogroup" aria-label="Chế độ làm bài" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {MODES.map((m) => {
              const active = uiSettings.mode === m.value;
              return (
                <button
                  key={m.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSetting("mode", m.value)}
                  className={`cursor-pointer rounded-lg border p-3 text-left transition-colors ${
                    active
                      ? "border-[color:var(--va-brand)] bg-[var(--va-brand-soft)]"
                      : "border-[color:var(--va-border)] bg-[var(--va-bg-surface)] hover:border-[color:var(--va-border-strong)]"
                  }`}
                >
                  <span className="block text-sm font-semibold text-[color:var(--va-text)]">{m.title}</span>
                  <span className="mt-0.5 block text-xs text-[color:var(--va-text-muted)]">{m.desc}</span>
                </button>
              );
            })}
          </div>

          <Field label="Thời gian làm bài (phút)" hint="0 = không giới hạn thời gian">
            <div className="flex flex-wrap items-center gap-2">
              <InputNumber
                min={0}
                value={uiSettings.timeLimit || 0}
                onChange={(value) => setSetting("timeLimit", value || 0)}
                style={{ width: 110 }}
              />
              {TIME_PRESETS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSetting("timeLimit", t)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    (uiSettings.timeLimit || 0) === t
                      ? "border-[color:var(--va-brand)] bg-[var(--va-brand-soft)] text-[color:var(--va-brand-text)]"
                      : "border-[color:var(--va-border)] bg-[var(--va-bg-surface)] text-[color:var(--va-text-muted)] hover:border-[color:var(--va-border-strong)]"
                  }`}
                >
                  {t === 0 ? "Không giới hạn" : `${t}'`}
                </button>
              ))}
            </div>
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Số lượt làm tối đa">
              <Select
                value={uiSettings.maxAttempts}
                onChange={(value) => setSetting("maxAttempts", value)}
              >
                <Option value="Unlimited">Không giới hạn</Option>
                {[1, 2, 3, 4, 5].map((attempt) => (
                  <Option key={attempt} value={attempt}>
                    {attempt} lượt
                  </Option>
                ))}
              </Select>
            </Field>
            <Field label="Điểm đạt (%)">
              <InputNumber
                className="w-full"
                min={0}
                max={100}
                value={passingScore}
                onChange={(value) => setPassingScore(value ?? 90)}
              />
            </Field>
          </div>

          {isExam && (
            <ToggleRow
              label="Cho xem đáp án sau khi nộp bài"
              hint="Tắt: học viên chỉ thấy điểm cho đến khi bạn mở đáp án."
              checked={uiSettings.revealAnswers}
              onChange={(checked) => setSetting("revealAnswers", checked)}
            />
          )}

          <Field label="Xáo trộn">
            <Select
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
        </Section>

        <Section
          icon={<ShareAltOutlined />}
          tone="success"
          title="Chia sẻ & quyền xem"
          desc="Ai được làm bài này."
        >
          <Field label="Liên kết bài quiz">
            <Space.Compact style={{ width: "100%" }}>
              <Input value={quizLink} readOnly className="font-mono" />
              <Button icon={<CopyOutlined />} onClick={handleCopyLink}>
                Sao chép
              </Button>
            </Space.Compact>
          </Field>

          <Field label="Ai được làm bài">
            <Select value={visibleTo} onChange={setVisibleTo}>
              <Option value="everyone">Tất cả mọi người</Option>
              <Option value="everyone_record">Tất cả (xem bản ghi đáp án)</Option>
              <Option value="classes">Chỉ các lớp được chọn</Option>
              <Option value="just_me">Chỉ mình tôi</Option>
            </Select>
          </Field>

          {visibleTo === "classes" && (
            <Field label="Chọn lớp" hint={availableClasses.length === 0 ? "Chưa có lớp nào." : undefined}>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {availableClasses.map((cls) => {
                  const checked = assignedClasses.includes(cls.id);
                  return (
                    <label
                      key={cls.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-lg border bg-[var(--va-bg-surface)] px-3 py-2.5 text-sm transition-colors ${
                        checked
                          ? "border-[color:var(--va-brand)] text-[color:var(--va-brand-text)]"
                          : "border-[color:var(--va-border)] text-[color:var(--va-text-muted)] hover:border-[color:var(--va-border-strong)]"
                      }`}
                    >
                      <Checkbox
                        checked={checked}
                        onChange={(e) => toggleClass(cls.id, e.target.checked)}
                      />
                      <span className="font-medium">{cls.name}</span>
                    </label>
                  );
                })}
              </div>
            </Field>
          )}
        </Section>
      </div>

      {/* Cột phải */}
      <div className="space-y-5">
        <Section
          icon={<MessageOutlined />}
          tone="info"
          title="Hiển thị cho học viên"
          desc="Giao diện và nội dung học viên nhìn thấy."
        >
          <div className="space-y-2">
            {DISPLAY_TOGGLES.map(({ key, label, hint }) => (
              <ToggleRow
                key={key}
                label={label}
                hint={hint}
                checked={uiSettings[key]}
                onChange={(checked) => setSetting(key, checked)}
              />
            ))}
          </div>

          <Field label="Tiêu đề hiển thị trên đầu bài" hint="Để trống sẽ dùng tên bài quiz.">
            <Input
              value={uiSettings.headerText}
              onChange={(e) => setSetting("headerText", e.target.value)}
              placeholder={title || "Tên bài quiz"}
            />
          </Field>

          {MESSAGES.map(({ toggle, key, label, hint }) => (
            <div key={key} className="space-y-2 rounded-lg border border-[color:var(--va-border)] p-3">
              <ToggleRow
                label={label}
                hint={hint}
                checked={uiSettings[toggle]}
                onChange={(checked) => setSetting(toggle, checked)}
              />
              {uiSettings[toggle] && (
                <ExplanationEditor
                  value={uiSettings[key]}
                  onChange={(val) => setSetting(key, val)}
                />
              )}
            </div>
          ))}

          <Field label="Ký tự đặc biệt" hint="Các ký tự học viên có thể chèn nhanh khi trả lời (tuỳ chọn).">
            <Input
              value={uiSettings.specialChars}
              onChange={(e) => setSetting("specialChars", e.target.value)}
              placeholder="Ví dụ: é è ê ñ"
            />
          </Field>
        </Section>
      </div>

      {/* Category modal */}
      <Modal
        title="Thêm danh mục mới"
        open={showCategoryModal}
        onOk={handleSaveCategory}
        onCancel={() => setShowCategoryModal(false)}
        okText="Lưu"
        cancelText="Huỷ"
      >
        <Input
          size="large"
          autoFocus
          placeholder="Tên danh mục..."
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          onPressEnter={handleSaveCategory}
        />
      </Modal>
    </div>
  );
};

export default QuizInfo;
