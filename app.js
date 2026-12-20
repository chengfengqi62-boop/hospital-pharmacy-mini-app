const seedPrescriptions = [
  { id: "RX-260618-038", patient: "周女士", medicine: "氯沙坦钾片", quantity: "1 盒", doctor: "王医生", source: "门诊处方", received: "09:42", status: "待核对", initials: "周", note: "" },
  { id: "RX-260618-037", patient: "陈先生", medicine: "阿托伐他汀钙片", quantity: "2 盒", doctor: "李医生", source: "门诊处方", received: "09:18", status: "配药中", initials: "陈", note: "" },
  { id: "RX-260618-036", patient: "赵女士", medicine: "二甲双胍片", quantity: "1 盒", doctor: "张医生", source: "复诊处方", received: "08:56", status: "待取药", initials: "赵", note: "" },
  { id: "RX-260618-035", patient: "刘先生", medicine: "氨氯地平片", quantity: "1 盒", doctor: "王医生", source: "门诊处方", received: "08:32", status: "待取药", initials: "刘", note: "" },
  { id: "RX-260618-034", patient: "孙女士", medicine: "奥美拉唑肠溶胶囊", quantity: "1 盒", doctor: "李医生", source: "门诊处方", received: "08:05", status: "已完成", initials: "孙", note: "" },
  { id: "RX-260618-033", patient: "吴先生", medicine: "头孢克肟胶囊", quantity: "1 盒", doctor: "张医生", source: "门诊处方", received: "昨日 16:40", status: "已完成", initials: "吴", note: "" },
];

let prescriptions = [...seedPrescriptions];
let activeFilter = "all";
let currentRole = "pharmacy";
let toastTimer;
const statusClass = { "待核对": "status-review", "配药中": "status-preparing", "待取药": "status-ready", "已完成": "status-done" };
const nextStatus = { "待核对": "配药中", "配药中": "待取药", "待取药": "已完成" };
const actionLabels = { "待核对": "开始核对", "配药中": "标记待取药", "待取药": "确认交付", "已完成": "已完成" };

const byId = (id) => document.getElementById(id);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

function showToast(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function countStatus(status) {
  return visiblePrescriptions().filter((item) => item.status === status).length;
}

function visiblePrescriptions() {
  return currentRole === "patient" ? prescriptions.filter((item) => item.patient === "赵女士") : prescriptions;
}

function statusBadge(status) {
  return `<span class="status ${statusClass[status]}">${escapeHtml(status)}</span>`;
}

function personCell(item) {
  return `<div class="person-cell"><span class="avatar">${escapeHtml(item.initials || item.patient.slice(0, 1))}</span><div><strong>${escapeHtml(item.patient)}</strong><small>${escapeHtml(item.id)}</small></div></div>`;
}

function renderOverviewRows() {
  const queue = visiblePrescriptions().filter((item) => item.status !== "已完成").slice(0, 4);
  byId("prescriptionRows").innerHTML = queue.map((item) => `
    <tr>
      <td>${personCell(item)}</td><td class="med-name">${escapeHtml(item.medicine)}</td><td class="muted">${escapeHtml(item.received)}</td>
      <td>${statusBadge(item.status)}</td><td>${currentRole === "pharmacy" ? `<button class="row-action" data-action="${escapeHtml(item.id)}">${actionLabels[item.status]}</button>` : ""}</td>
    </tr>`).join("");
  byId("emptyQueue").classList.toggle("hidden", queue.length > 0);
}

function renderList() {
  const query = byId("searchInput").value.trim().toLowerCase();
  const filtered = visiblePrescriptions().filter((item) => {
    const matchesStatus = activeFilter === "all" || item.status === activeFilter;
    const matchesQuery = !query || `${item.id} ${item.patient} ${item.medicine}`.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });
  byId("allPrescriptionRows").innerHTML = filtered.map((item) => `
    <tr>
      <td>${personCell(item)}</td><td class="med-name">${escapeHtml(item.medicine)}<small class="cell-sub">${escapeHtml(item.quantity)}</small></td>
      <td>${escapeHtml(item.doctor)}</td><td class="muted">${escapeHtml(item.source)}</td><td class="muted">${escapeHtml(item.received)}</td>
      <td>${statusBadge(item.status)}</td><td>${currentRole === "pharmacy" ? `<button class="row-action" data-action="${escapeHtml(item.id)}" ${item.status === "已完成" ? "disabled" : ""}>${actionLabels[item.status]}</button>` : ""}</td>
    </tr>`).join("");
  byId("emptyList").classList.toggle("hidden", filtered.length > 0);
  byId("allCount").textContent = prescriptions.length;
  byId("reviewCount").textContent = countStatus("待核对");
  byId("preparingCount").textContent = countStatus("配药中");
  byId("readyCount").textContent = countStatus("待取药");
  byId("doneCount").textContent = countStatus("已完成");
}

function renderPatients() {
  const ready = visiblePrescriptions().filter((item) => item.status === "待取药");
  byId("patientCards").innerHTML = ready.map((item) => `
    <article class="patient-card">
      <div><h3>${escapeHtml(item.patient)}</h3><p>${escapeHtml(item.id)}</p></div><span class="pickup-code">${escapeHtml(item.id.slice(-3))}</span>
      <div class="patient-meta"><span>处方药品：${escapeHtml(item.medicine)}</span><span>数量：${escapeHtml(item.quantity)}</span></div>
      ${currentRole === "pharmacy" ? `<button class="primary-button" data-action="${escapeHtml(item.id)}">核验并确认交付</button>` : ""}
    </article>`).join("");
  byId("emptyPatients").classList.toggle("hidden", ready.length > 0);
}

function renderActivity() {
  const recent = visiblePrescriptions().slice(0, 3);
  byId("activityList").innerHTML = recent.map((item) => {
    const label = item.status === "已完成" ? "处方已完成交付" : item.status === "待取药" ? "药品已备妥待取" : item.status === "配药中" ? "处方正在配药" : "收到新的处方";
    return `<div class="activity-item"><span class="activity-icon">${item.status === "已完成" ? "✓" : "⌁"}</span><div><strong>${escapeHtml(label)}</strong><small>${escapeHtml(item.patient)} · ${escapeHtml(item.received)}</small></div></div>`;
  }).join("");
}

function renderStats() {
  byId("pendingStat").textContent = String(currentRole === "patient" ? visiblePrescriptions().length : countStatus("待核对")).padStart(2, "0");
  byId("pickupStat").textContent = String(countStatus("待取药")).padStart(2, "0");
  byId("completedStat").textContent = currentRole === "patient" ? String(countStatus("已完成")).padStart(2, "0") : String(8 + countStatus("已完成") - 2).padStart(2, "0");
  byId("navCount").textContent = currentRole === "patient" ? visiblePrescriptions().length : countStatus("待核对");
}

function render() {
  renderStats();
  renderOverviewRows();
  renderList();
  renderPatients();
  renderActivity();
}

function setView(name) {
  document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
  byId(`${name}View`).classList.add("active");
  document.querySelectorAll(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === name));
  const labels = { overview: "工作概览", prescriptions: currentRole === "pharmacy" ? "处方管理" : "我的处方", patients: currentRole === "pharmacy" ? "患者取药" : "取药指引" };
  byId("breadcrumbCurrent").textContent = labels[name];
}

function setRole(role) {
  currentRole = role;
  const patient = role === "patient";
  byId("deskEyebrow").textContent = patient ? "PATIENT SERVICE · DEMO ACCOUNT" : "TUESDAY · PHARMACY DESK";
  byId("greeting").firstChild.textContent = patient ? "您好，赵女士 " : (new Date().getHours() < 12 ? "早上好，林药师 " : "下午好，林药师 ");
  byId("userName").textContent = patient ? "赵女士" : "林药师";
  byId("userMeta").textContent = patient ? "演示患者账号" : "市一医院 · 门诊药房";
  byId("sideUserAvatar").textContent = patient ? "赵" : "林";
  byId("roleIcon").textContent = patient ? "♡" : "✳";
  byId("roleLabel").textContent = patient ? "患者服务台" : "药房工作台";
  byId("patientNavLabel").textContent = patient ? "取药指引" : "患者取药";
  byId("prescriptionNavLabel").textContent = patient ? "我的处方" : "处方管理";
  byId("queueHeading").textContent = patient ? "我的处方进度" : "处方处理队列";
  byId("queueDescription").textContent = patient ? "查看处方在药房的办理状态" : "按接收时间排序，及时完成处方核对";
  byId("newPrescriptionButton").classList.toggle("hidden", patient);
  byId("listNewButton").classList.toggle("hidden", patient);
  byId("listTitle").textContent = patient ? "我的处方" : "处方管理";
  byId("listSubtitle").textContent = patient ? "查看处方流转状态；用药请遵循医师处方。" : "管理来自医师的处方与药房处理进度。";
  byId("patientPageTitle").textContent = patient ? "取药指引" : "患者取药";
  byId("patientPageSubtitle").textContent = patient ? "处方待取药时，请携取药凭证前往医院药房。" : "核对取药凭证与处方信息，完成药品交付。";
  byId("patientPanelTitle").textContent = patient ? "待取药处方" : "待取药患者";
  byId("patientPanelDescription").textContent = patient ? "请携带有效凭证到医院药房，按现场流程核验身份并领取。" : "请核对患者提供的取药码与身份信息后再办理交付。";
  byId("patientNote").classList.toggle("hidden", !patient);
  byId("pendingLabel").textContent = patient ? "我的处方记录" : "待核对处方";
  byId("pendingHint").textContent = patient ? "仅展示当前演示账号" : "今日新增 2 份";
  byId("pickupLabel").textContent = patient ? "我的待取药" : "待取药";
  byId("pickupHint").textContent = patient ? "携凭证前往医院药房" : "请留意患者到店情况";
  byId("completedLabel").textContent = patient ? "我的已完成处方" : "今日已完成";
  byId("completedHint").textContent = patient ? "处方状态记录" : "服务有序进行中";
  if (patient) {
    byId("newPrescriptionButton").classList.add("hidden");
    byId("listNewButton").classList.add("hidden");
  }
  render();
  setView("overview");
}

function progressPrescription(id) {
  const item = prescriptions.find((prescription) => prescription.id === id);
  if (!item || item.status === "已完成") return;
  const previous = item.status;
  item.status = nextStatus[item.status];
  if (item.status === "已完成") {
    showToast(`已记录 ${item.patient} 的药品交付，请按院内流程核验身份。`);
  } else {
    showToast(`${item.id} 已更新为「${item.status}」。`);
  }
  if (previous === "待核对") item.received = "刚刚";
  render();
}

document.querySelectorAll(".nav-item").forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
byId("roleSwitch").addEventListener("click", () => setRole(currentRole === "pharmacy" ? "patient" : "pharmacy"));
byId("viewAllButton").addEventListener("click", () => setView("prescriptions"));
byId("newPrescriptionButton").addEventListener("click", () => byId("prescriptionDialog").showModal());
byId("listNewButton").addEventListener("click", () => byId("prescriptionDialog").showModal());
byId("filterTabs").addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  document.querySelectorAll(".filter-tab").forEach((tab) => tab.classList.toggle("active", tab === button));
  renderList();
});
byId("searchInput").addEventListener("input", renderList);
document.body.addEventListener("click", (event) => {
  const action = event.target.closest("[data-action]");
  if (action && currentRole === "pharmacy") progressPrescription(action.dataset.action);
});
byId("prescriptionForm").addEventListener("submit", (event) => {
  if (event.submitter?.value === "cancel") return;
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const id = String(data.get("id")).trim().toUpperCase();
  if (prescriptions.some((item) => item.id.toLowerCase() === id.toLowerCase())) {
    showToast("该处方编号已存在，请核对后重新填写。");
    return;
  }
  const patient = String(data.get("patient")).trim();
  prescriptions.unshift({
    id,
    patient,
    medicine: String(data.get("medicine")).trim(),
    quantity: String(data.get("quantity")).trim(),
    doctor: String(data.get("doctor")).trim(),
    source: "医师处方",
    received: "刚刚",
    status: "待核对",
    initials: patient.slice(0, 1),
    note: String(data.get("note")).trim(),
  });
  byId("prescriptionDialog").close();
  form.reset();
  render();
  setView("prescriptions");
  showToast("处方已登记，请按院内流程核对后配药。");
});
byId("todayLabel").textContent = new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric", weekday: "long" }).format(new Date());
byId("greeting").firstChild.textContent = new Date().getHours() < 12 ? "早上好，林药师 " : "下午好，林药师 ";
render();
