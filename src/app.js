import { financeService as service } from "./services/financeService.js";

const root = document.querySelector("#app");
const toastRegion = document.querySelector("#toast-region");
const navItems = [
  ["dashboard", "總覽", "grid"], ["records", "收支記錄", "receipt"],
  ["budgets", "預算管理", "chart"], ["goals", "儲蓄目標", "target"],
  ["analysis", "財務分析", "sparkle"], ["reminders", "提醒中心", "bell"],
  ["settings", "個人設定", "settings"],
];
const pageTitles = Object.fromEntries(navItems.map(([key, label]) => [key, label]));
let currentView = "dashboard";
let recordFilter = "all";
let searchText = "";
let composingRecordSearch = false;
let editingTransaction = null;
let state = service.getState();

const icons = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  receipt: '<path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z"/><path d="M8 8h8M8 12h8M8 16h4"/>',
  chart: '<path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  sparkle: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.4.8l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.4-.8l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.7l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.4-.8l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.4.8l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z" transform="translate(-1 -1)"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  fork: '<path d="M6 3v5a4 4 0 0 0 4 4h4a4 4 0 0 1 4 4v5M6 3v5m0-5L3.5 5.5M6 3l2.5 2.5m9 15V3m0 18-2.5-2.5M18 21l2.5-2.5"/>',
  car: '<path d="m5 11 1.5-5h11L19 11M3 11h18v8H3zM6 19v2m12-2v2M6 14h.01M18 14h.01"/>',
  bag: '<path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5v-12Z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8"/>',
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z"/>',
  heart: '<path d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.8 4.8 0 0 1 12 6.5a4.8 4.8 0 0 1 8.8 2.3Z"/>',
  dots: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  wallet: '<path d="M4 6h15a2 2 0 0 1 2 2v11H5a2 2 0 0 1-2-2V6a3 3 0 0 1 3-3h12"/><path d="M16 13h5m-5 0a2 2 0 1 0 0 4h5v-4h-5Z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
};

const icon = (name, cls = "") => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.sparkle}</svg>`;
const esc = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const today = () => service.getToday();
const localDateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const monthKey = (date = today()) => date.slice(0, 7);
const thisMonthTransactions = () => state.transactions.filter((item) => item.date?.startsWith(monthKey()));
const money = (value, compact = false) => {
  const amount = Number(value || 0);
  return new Intl.NumberFormat("zh-TW", { style: "currency", currency: state.user.currency || "TWD", maximumFractionDigits: 0, notation: compact && amount >= 10000 ? "compact" : "standard" }).format(amount);
};
const dateText = (value, options = { month: "numeric", day: "numeric" }) => value ? new Intl.DateTimeFormat("zh-TW", options).format(new Date(`${value}T00:00:00`)) : "—";
const categoryFor = (id) => state.categories.find((category) => category.id === id) || { name: "其他", icon: "dots", color: "slate", budget: 0 };
const amountFor = (type) => thisMonthTransactions().filter((item) => item.type === type).reduce((sum, item) => sum + Number(item.amount || 0), 0);
const goalMonthlyNeed = (goal) => {
  const months = Math.max(1, (new Date(`${goal.dueDate}T00:00:00`).getFullYear() - new Date(`${today()}T00:00:00`).getFullYear()) * 12 + new Date(`${goal.dueDate}T00:00:00`).getMonth() - new Date(`${today()}T00:00:00`).getMonth());
  return Math.max(0, Math.ceil((Number(goal.target) - Number(goal.saved)) / months));
};
const totals = () => {
  const income = amountFor("income");
  const expense = amountFor("expense");
  const upcomingFixed = state.fixedExpenses.filter((item) => item.dueDate?.startsWith(monthKey()) && !item.paid).reduce((sum, item) => sum + Number(item.amount), 0);
  const savingsReserve = state.goals.reduce((sum, goal) => sum + goalMonthlyNeed(goal), 0) + Number(state.settings.extraSavingsReservations?.[monthKey()] || 0);
  return { income, expense, upcomingFixed, savingsReserve, available: income - expense - upcomingFixed - savingsReserve };
};
const spentIn = (categoryId) => thisMonthTransactions().filter((item) => item.type === "expense" && item.categoryId === categoryId).reduce((sum, item) => sum + Number(item.amount), 0);
const pendingChecks = () => {
  const monthStart = `${monthKey()}-01`;
  return Array.from({ length: Math.max(1, Math.floor((new Date(`${today()}T00:00:00`) - new Date(`${monthStart}T00:00:00`)) / 86400000) + 1) }, (_, index) => {
    const date = new Date(`${monthStart}T00:00:00`); date.setDate(date.getDate() + index);
    return localDateKey(date);
  }).filter((date) => !state.dailyChecks[date] || state.dailyChecks[date].status === "later");
};

function navMarkup(mobile = false) {
  return navItems.map(([key, label, glyph]) => `<button class="nav-item ${currentView === key ? "active" : ""}" data-nav="${key}" aria-current="${currentView === key ? "page" : "false"}">${icon(glyph)}<span>${label}</span>${key === "reminders" && state.settings.reminderEnabled && pendingChecks().length ? '<i class="nav-dot"></i>' : ""}</button>`).join("");
}

function renderShell() {
  const names = { dashboard: "嗨，" + state.user.name + " 👋", records: "收支記錄", budgets: "預算管理", goals: "儲蓄目標", analysis: "財務分析", reminders: "提醒中心", settings: "個人設定" };
  root.innerHTML = `
    <aside class="sidebar">
      <a class="brand" href="#" data-nav="dashboard" aria-label="AI個人財務規劃助理首頁"><span class="brand-mark">AI</span><span><strong>AI個人財務規劃助理</strong><small>PERSONAL FINANCE PLANNER</small></span></a>
      <div class="side-label">財務空間</div>
      <nav class="nav-list" aria-label="主要導覽">${navMarkup()}</nav>
      <div class="sidebar-bottom"><div class="tip-card"><span class="tip-orb">✦</span><strong>讓每一筆花費<br>都有方向</strong><p>小小的習慣，讓財務更從容。</p><button data-nav="analysis">查看本月分析 ${icon("arrow")}</button></div><div class="profile-mini"><div class="avatar">${esc(state.user.name.slice(0, 1))}</div><span><b>${esc(state.user.name)}</b><small>個人帳戶</small></span><button class="icon-button" data-nav="settings" aria-label="個人設定">${icon("settings")}</button></div></div>
    </aside>
    <div class="main-column">
      <header class="topbar"><div class="topbar-title"><span class="eyebrow">AI個人財務規劃助理 / PERSONAL FINANCE</span><h1>${esc(names[currentView])}</h1></div><div class="topbar-actions"><span class="date-pill">${icon("calendar")} ${new Intl.DateTimeFormat("zh-TW", { year: "numeric", month: "long" }).format(new Date())}</span><button class="icon-button notification-button" data-nav="reminders" aria-label="提醒中心">${icon("bell")}${pendingChecks().length ? '<i></i>' : ""}</button><button class="button button-primary top-add" data-action="open-transaction" data-type="expense">${icon("plus")} 新增記錄</button><button class="icon-button mobile-menu" data-action="toggle-mobile-nav" aria-label="開啟導覽">${icon("menu")}</button></div></header>
      <main id="main-content" class="page-content" tabindex="-1"></main>
    </div>
    <nav class="mobile-nav" aria-label="行動版主要導覽">${navItems.slice(0, 5).map(([key, label, glyph]) => `<button class="mobile-nav-item ${currentView === key ? "active" : ""}" data-nav="${key}" aria-label="${label}">${icon(glyph)}<span>${label}</span></button>`).join("")}<button class="mobile-nav-item" data-action="toggle-mobile-nav" aria-label="更多功能">${icon("menu")}<span>更多</span></button></nav>
    <div class="mobile-more hidden" id="mobile-more">${navItems.slice(5).map(([key, label, glyph]) => `<button class="nav-item" data-nav="${key}">${icon(glyph)}<span>${label}</span></button>`).join("")}</div>
    <div id="modal-root"></div>`;
  renderPage();
}

function categoryIcon(category, extra = "") {
  return `<span class="category-icon tone-${esc(category.color)} ${extra}">${icon(category.icon)}</span>`;
}

function renderDashboard() {
  const t = totals();
  const monthExpense = t.expense;
  const allBudget = state.categories.reduce((sum, category) => sum + Number(category.budget || 0), 0);
  const highest = [...state.categories].sort((a, b) => spentIn(b.id) - spentIn(a.id))[0];
  const ratio = Math.round((monthExpense / Math.max(amountFor("income"), 1)) * 100);
  const availablePercent = Math.max(0, Math.min(100, Math.round((t.available / Math.max(t.income, 1)) * 100)));
  const budgetRows = state.categories.slice(0, 5).map((category) => {
    const used = spentIn(category.id); const pct = Math.min(100, Math.round(used / Math.max(category.budget, 1) * 100));
    return `<div class="budget-row"><div class="budget-row-name">${categoryIcon(category)}<b>${esc(category.name)}</b></div><div class="progress-track"><span class="progress-fill fill-${esc(category.color)}" style="width:${pct}%"></span></div><span class="budget-row-amount">${money(used)} <small>/ ${money(category.budget)}</small></span></div>`;
  }).join("");
  const nextFixed = state.fixedExpenses.filter((item) => !item.paid).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  const prevIncome = state.transactions.filter((item) => item.type === "income" && item.date.startsWith(prevMonthKey())).reduce((sum, item) => sum + Number(item.amount), 0);
  const prevExpenses = state.transactions.filter((item) => item.type === "expense" && item.date.startsWith(prevMonthKey())).reduce((sum, item) => sum + Number(item.amount), 0);
  const change = prevExpenses ? Math.round((monthExpense - prevExpenses) / prevExpenses * 100) : 0;
  return `<section class="welcome-row"><div><p class="eyebrow">${new Intl.DateTimeFormat("zh-TW", { month: "long", day: "numeric", weekday: "long" }).format(new Date())} · 財務概況</p><h2>把日常收支，變成更安心的選擇。</h2><p class="muted">這是你本月的財務快照，穩穩掌握每一步。</p></div><button class="button button-soft" data-nav="analysis">查看財務分析 ${icon("arrow")}</button></section>
  <section class="summary-grid" aria-label="本月財務摘要">
    <article class="summary-card income-card"><div class="summary-card-top"><span>本月總收入</span><span class="summary-icon">${icon("wallet")}</span></div><strong>${money(t.income)}</strong><small><span class="positive">+ ${state.transactions.filter((x) => x.type === "income" && x.date.startsWith(monthKey())).length} 筆收入</span> 已記錄</small><div class="card-sparkline spark-income"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></article>
    <article class="summary-card expense-card"><div class="summary-card-top"><span>本月總支出</span><span class="summary-icon">${icon("receipt")}</span></div><strong>${money(t.expense)}</strong><small><span class="trend-up">${change >= 0 ? "↑" : "↓"} ${Math.abs(change)}%</span> 相較上月同期</small><div class="card-sparkline spark-expense"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></article>
    <article class="summary-card available-card"><div class="summary-card-top"><span>剩餘可支配金額</span><span class="summary-icon">${icon("sparkle")}</span></div><strong>${money(t.available)}</strong><small>已預留儲蓄 ${money(t.savingsReserve)} · 固定支出 ${money(t.upcomingFixed)}</small><div class="available-meter"><span style="width:${availablePercent}%"></span></div><small class="meter-caption">約佔本月收入 ${availablePercent}%</small></article>
  </section>
  <section class="dashboard-grid">
    <article class="panel budget-panel"><div class="panel-heading"><div><p class="eyebrow">SPENDING PLAN</p><h3>預算使用進度</h3></div><button class="text-button" data-nav="budgets">管理預算 ${icon("arrow")}</button></div><div class="budget-overview"><div><span class="eyebrow">本月總預算</span><b>${money(allBudget)}</b></div><div class="budget-overview-right"><span class="eyebrow">已使用</span><b>${money(monthExpense)} <small>${Math.round(monthExpense / Math.max(allBudget, 1) * 100)}%</small></b></div></div><div class="budget-list">${budgetRows}</div><button class="panel-footer-link" data-nav="budgets">查看全部類別 ${icon("arrow")}</button></article>
    <article class="panel insight-panel"><div class="panel-heading"><div class="heading-with-icon"><span class="ai-badge">✦</span><div><p class="eyebrow">FINMATE INSIGHT</p><h3>本月財務小提醒</h3></div></div><span class="demo-chip">模擬分析</span></div><div class="insight-illustration"><div class="insight-circle">✦</div><span class="insight-spark spark-a">✧</span><span class="insight-spark spark-b">✦</span></div><div class="insight-copy"><strong>${esc(highest?.name || "日常")}支出目前最多</strong><p>目前支出約為收入的 <b>${ratio}%</b>，先留意固定支出與儲蓄預留，再決定額外消費會更安心。</p></div><div class="insight-stat"><span>本月已使用收入</span><b>${ratio}%</b></div><button class="button button-dark" data-nav="analysis">查看完整分析 ${icon("arrow")}</button></article>
    <article class="panel recent-panel"><div class="panel-heading"><div><p class="eyebrow">LATEST ACTIVITY</p><h3>最近收支</h3></div><button class="text-button" data-nav="records">全部記錄 ${icon("arrow")}</button></div><div class="transaction-list compact">${renderTransactionRows([...thisMonthTransactions()].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)).slice(0, 5), { compact: true })}</div></article>
    <article class="panel small-info-panel"><div class="panel-heading"><div><p class="eyebrow">NEXT UP</p><h3>接下來的提醒</h3></div><button class="icon-button tiny" data-nav="reminders" aria-label="前往提醒中心">${icon("arrow")}</button></div>${!state.settings.reminderEnabled ? `<div class="reminder-preview"><span class="reminder-icon">${icon("bell")}</span><div><b>每日提醒已關閉</b><small>仍可前往提醒中心手動確認收支</small></div></div>` : pendingChecks().length ? `<div class="reminder-preview"><span class="reminder-icon">${icon("calendar")}</span><div><b>今日記帳確認</b><small>確認今天是否有未記錄的支出</small></div><button class="button button-small button-soft" data-nav="reminders">確認</button></div>` : '<div class="reminder-preview"><span class="reminder-icon success">' + icon("check") + '</span><div><b>今日已完成確認</b><small>太好了，今天的資料已確認。</small></div></div>'}${nextFixed ? `<div class="upcoming-fixed"><span>${icon("clock")}</span><div><b>${esc(nextFixed.name)}</b><small>${dateText(nextFixed.dueDate)} 到期 · ${money(nextFixed.amount)}</small></div></div>` : ""}</article>
  </section>`;
}

function renderTransactionRows(items, { compact = false, actions = false } = {}) {
  if (!items.length) return `<div class="empty-state"><span class="empty-icon">${icon("receipt")}</span><b>目前沒有收支記錄</b><p>新增一筆收支，開始掌握日常財務。</p><button class="button button-soft" data-action="open-transaction" data-type="expense">${icon("plus")} 新增記錄</button></div>`;
  return items.map((item) => {
    const category = item.type === "income" ? { name: item.title === "生活費" ? "生活費" : "收入", icon: "wallet", color: "green" } : categoryFor(item.categoryId);
    return `<div class="transaction-row ${compact ? "compact-row" : ""}"><span class="transaction-symbol ${item.type === "income" ? "income-symbol" : ""}">${categoryIcon(category)}</span><div class="transaction-description"><b>${esc(item.title)}</b><small>${esc(category.name)} <span>·</span> ${dateText(item.date)}${item.note ? ` <span>·</span> ${esc(item.note)}` : ""}</small></div><strong class="transaction-amount ${item.type === "income" ? "amount-income" : ""}">${item.type === "income" ? "+" : "−"}${money(item.amount)}</strong>${actions ? `<div class="row-actions"><button class="icon-button tiny" data-action="edit-transaction" data-id="${esc(item.id)}" aria-label="編輯記錄">${icon("settings")}</button><button class="icon-button tiny danger-hover" data-action="delete-transaction" data-id="${esc(item.id)}" aria-label="刪除記錄">${icon("close")}</button></div>` : ""}</div>`;
  }).join("");
}

function renderRecords() {
  const all = thisMonthTransactions().filter((item) => recordFilter === "all" || item.type === recordFilter).filter((item) => !searchText || `${item.title} ${categoryFor(item.categoryId).name}`.toLowerCase().includes(searchText.toLowerCase())).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  const t = totals();
  return `<section class="page-intro"><div><p class="eyebrow">YOUR TRANSACTIONS</p><h2>每一筆，都清楚有跡可循。</h2><p class="muted">查看本月收入與支出，分類可隨時調整。</p></div><div class="button-row"><button class="button button-outline" data-action="open-transaction" data-type="income">${icon("plus")} 新增收入</button><button class="button button-primary" data-action="open-transaction" data-type="expense">${icon("plus")} 新增支出</button></div></section>
    <section class="summary-strip"><div><span>收入</span><b class="text-positive">${money(t.income)}</b></div><i></i><div><span>支出</span><b>${money(t.expense)}</b></div><i></i><div><span>記錄筆數</span><b>${thisMonthTransactions().length} <small>筆</small></b></div></section>
    <section class="panel records-panel"><div class="records-toolbar"><div class="segmented-control"><button class="${recordFilter === "all" ? "selected" : ""}" data-filter="all">全部</button><button class="${recordFilter === "expense" ? "selected" : ""}" data-filter="expense">支出</button><button class="${recordFilter === "income" ? "selected" : ""}" data-filter="income">收入</button></div><label class="search-box">${icon("receipt")}<input id="record-search" type="search" placeholder="搜尋記錄..." value="${esc(searchText)}" /></label></div><div class="transaction-list">${renderTransactionRows(all, { actions: true })}</div></section>`;
}

function renderBudgets() {
  const t = totals();
  const rows = state.categories.map((category) => {
    const spent = spentIn(category.id); const left = Number(category.budget) - spent; const pct = Math.round(spent / Math.max(category.budget, 1) * 100); const over = left < 0;
    const deleteButton = category.id.startsWith("cat-") ? `<button class="text-button category-delete-button" data-action="delete-category" data-id="${esc(category.id)}" aria-label="刪除自訂類別：${esc(category.name)}">${icon("close")}刪除</button>` : "";
    return `<article class="budget-manage-card"><div class="budget-manage-top">${categoryIcon(category)}<div><b>${esc(category.name)}</b><small>${over ? `已超出 ${money(Math.abs(left))}` : `剩餘 ${money(left)}`}</small></div>${deleteButton}<span class="budget-percentage ${over ? "over" : ""}">${pct}%</span></div><div class="progress-track large"><span class="progress-fill fill-${esc(category.color)} ${over ? "over-fill" : ""}" style="width:${Math.min(100, pct)}%"></span></div><div class="budget-manage-bottom"><span>已使用 <b>${money(spent)}</b></span><form data-form="budget" class="inline-budget-form"><label>每月上限 <input name="amount" type="number" min="0" step="100" value="${Number(category.budget)}" required /></label><input type="hidden" name="categoryId" value="${esc(category.id)}" /><button class="text-button" type="submit">儲存</button></form></div></article>`;
  }).join("");
  const pendingIncome = state.transactions.filter((item) => item.type === "income" && item.date.startsWith(monthKey())).length;
  const pendingAllocations = state.suggestions.filter((item) => item.type === "income-allocation" && item.status === "pending");
  return `<section class="page-intro"><div><p class="eyebrow">PLAN WITH CLARITY</p><h2>替每個日常類別，留好剛剛好的空間。</h2><p class="muted">預算可隨時調整；已記錄消費會即時更新使用進度。</p></div><button class="button button-outline" data-action="open-category">${icon("plus")} 新增類別</button></section>
  ${pendingAllocations.map((suggestion) => `<article class="income-allocation-card"><span class="ai-badge">✦</span><div class="allocation-copy"><b>新增收入「${esc(suggestion.sourceName)}」的分配建議</b><p>模擬建議先將 ${money(suggestion.savingsReserve)} 留作彈性儲蓄預留，其餘金額保留給本月生活與預算調整。接受前不會套用。</p></div><button class="button button-soft" data-action="accept-income-suggestion" data-id="${esc(suggestion.id)}">接受建議</button><button class="text-button" data-action="ignore-income-suggestion" data-id="${esc(suggestion.id)}">忽略</button></article>`).join("")}
  <section class="budget-summary-band"><div><span>本月總預算</span><b>${money(state.categories.reduce((sum, c) => sum + Number(c.budget), 0))}</b></div><div><span>已使用</span><b>${money(t.expense)}</b></div><div><span>本月收入來源</span><b>${pendingIncome} <small>筆</small></b></div><div class="band-accent">${icon("sparkle")}<span>預算建議僅供參考，採用前可自行調整。</span></div></section>
  <section class="budget-card-grid">${rows}</section>
  <section class="panel recommendation-panel"><div class="panel-heading"><div class="heading-with-icon"><span class="ai-badge">✦</span><div><p class="eyebrow">SUGGESTED PLAN</p><h3>本月預算分配建議</h3></div></div><span class="demo-chip">模擬建議</span></div><p class="muted">依目前收入、消費紀錄與儲蓄目標，建議先檢視使用率較高的類別。你可以編輯建議金額後再套用。</p><div class="suggestion-grid">${state.categories.map((category) => `<label class="suggestion-field">${categoryIcon(category)}<span>${esc(category.name)}</span><input type="number" min="0" step="100" value="${Math.max(0, Math.round(category.budget * (category.id === "food" ? 0.95 : 1) / 100) * 100)}" data-suggested-budget="${esc(category.id)}" /></label>`).join("")}</div><button class="button button-dark" data-action="apply-budget-suggestion">採用調整建議 ${icon("arrow")}</button></section>`;
}

function renderGoals() {
  const ordered = [...state.goals].sort((a, b) => a.priority - b.priority);
  const cards = ordered.length ? ordered.map((goal, index) => {
    const pct = Math.min(100, Math.round(goal.saved / Math.max(goal.target, 1) * 100)); const left = Math.max(0, goal.target - goal.saved); const monthly = goalMonthlyNeed(goal);
    return `<article class="goal-card"><div class="goal-card-top"><span class="goal-number">0${index + 1}</span><button class="icon-button tiny danger-hover" data-action="delete-goal" data-id="${esc(goal.id)}" aria-label="刪除儲蓄目標">${icon("close")}</button></div><div class="goal-icon goal-${index % 3}">${icon(categoryFor(goal.categoryId).icon)}</div><h3>${esc(goal.name)}</h3><p class="muted">目標日期 ${dateText(goal.dueDate, { year: "numeric", month: "long", day: "numeric" })}</p><div class="goal-progress"><div><span>已存 ${money(goal.saved)}</span><span>${pct}%</span></div><div class="progress-track large"><span class="progress-fill fill-green" style="width:${pct}%"></span></div><div class="goal-target-line"><span>目標 ${money(goal.target)}</span><span>尚差 ${money(left)}</span></div></div><div class="goal-card-footer"><div><small>建議每月存入</small><b>${money(monthly)}</b></div><button class="button button-small button-soft" data-action="deposit-goal" data-id="${esc(goal.id)}">新增存款 ${icon("plus")}</button></div></article>`;
  }).join("") : '<div class="empty-state"><b>還沒有儲蓄目標</b><p>設定一個目標，看看每月需要預留多少。</p></div>';
  const sumNeed = state.goals.reduce((sum, goal) => sum + goalMonthlyNeed(goal), 0);
  const totalsBeforeGoals = totals();
  const goalCapacity = totalsBeforeGoals.income - totalsBeforeGoals.expense - totalsBeforeGoals.upcomingFixed - Number(state.settings.extraSavingsReservations?.[monthKey()] || 0);
  const goalRisk = sumNeed > Math.max(0, goalCapacity);
  return `<section class="page-intro"><div><p class="eyebrow">SAVE WITH PURPOSE</p><h2>把想完成的事，變成看得見的進度。</h2><p class="muted">設定目標金額與日期，系統會估算每月建議存入金額。</p></div><button class="button button-primary" data-action="open-goal">${icon("plus")} 新增目標</button></section>
  <section class="goal-overview ${goalRisk ? "goal-risk" : ""}"><div class="goal-overview-icon">${icon("target")}</div><div><span>目前追蹤 ${state.goals.length} 個目標</span><b>建議每月儲蓄 ${money(sumNeed)}</b></div><p>${goalRisk ? `目標建議額高於目前可支配估算 ${money(totals().available)}，請檢視目標金額或期限。` : "目標依優先順序排列。若進度落後，請依實際能力調整目標或期限。"}</p><button class="text-button" data-action="reorder-goals">調整優先順序 ${icon("arrow")}</button></section>
  <section class="goal-grid">${cards}<button class="goal-add-card" data-action="open-goal"><span>${icon("plus")}</span><b>設定新的儲蓄目標</b><small>從想完成的一件事開始</small></button></section>
  <section class="panel savings-note"><div class="note-icon">${icon("sparkle")}</div><div><b>每月建議額是估算值</b><p>以目標金額扣除目前累積金額，再依剩餘月份平均分配；若期限不足一個月，以一個月計算。AI 風險分析目前使用模擬服務。</p></div></section>`;
}

function renderAnalysis() {
  const t = totals();
  const currentSpend = t.expense;
  const prevSpend = state.transactions.filter((item) => item.type === "expense" && item.date.startsWith(prevMonthKey())).reduce((sum, item) => sum + Number(item.amount), 0);
  const delta = prevSpend ? Math.round((currentSpend - prevSpend) / prevSpend * 100) : 0;
  const daysCount = Math.max(1, new Date(`${today()}T00:00:00`).getDate());
  const daysInMonth = new Date(new Date(`${today()}T00:00:00`).getFullYear(), new Date(`${today()}T00:00:00`).getMonth() + 1, 0).getDate();
  const forecast = Math.round(currentSpend / daysCount * daysInMonth);
  const monthlySpendLimit = t.income - t.upcomingFixed - t.savingsReserve;
  const cashFlowRisk = forecast > monthlySpendLimit;
  const categoriesBySpend = [...state.categories].map((category) => ({ ...category, spent: spentIn(category.id) })).sort((a, b) => b.spent - a.spent);
  const frequentCategory = state.categories.map((category) => ({ ...category, count: thisMonthTransactions().filter((item) => item.type === "expense" && item.categoryId === category.id).length, spent: spentIn(category.id) })).sort((a, b) => b.count - a.count)[0];
  const smallSpendCount = thisMonthTransactions().filter((item) => item.type === "expense" && Number(item.amount) <= 300).length;
  const overCategory = categoriesBySpend.find((category) => category.spent > Number(category.budget));
  const maxSpend = Math.max(...categoriesBySpend.map((x) => x.spent), 1);
  const ranked = categoriesBySpend.slice(0, 5);
  const completeDays = daysCount - pendingChecks().length;
  const dailyPercent = Math.round(completeDays / daysCount * 100);
  const monthlyBars = ["餐飲", "交通", "購物", "生活"].map((name) => {
    const cat = state.categories.find((x) => x.name === name); const now = cat ? spentIn(cat.id) : 0;
    const prev = state.transactions.filter((x) => x.type === "expense" && x.date.startsWith(prevMonthKey()) && categoryFor(x.categoryId).name === name).reduce((sum, x) => sum + Number(x.amount), 0);
    return `<div class="compare-row"><span>${esc(name)}</span><div class="compare-bars"><div><i style="width:${Math.min(100, Math.round(now / Math.max(now, prev, 1) * 100))}%"></i></div><div><i style="width:${Math.min(100, Math.round(prev / Math.max(now, prev, 1) * 100))}%"></i></div></div><b>${money(now)}</b></div>`;
  }).join("");
  return `<section class="page-intro"><div><p class="eyebrow">UNDERSTAND YOUR MONEY</p><h2>看懂消費變化，找到可以調整的一小步。</h2><p class="muted">本頁依目前已記錄資料產生摘要，資料未確認的日期不推定為漏記。</p></div><span class="demo-chip large-chip">${icon("sparkle")} 模擬分析結果</span></section>
  <section class="analysis-highlight"><div class="highlight-copy"><span class="eyebrow">MONTHLY SNAPSHOT</span><h3>本月已記錄支出 <b>${money(currentSpend)}</b></h3><p>與上月記錄的支出 ${money(prevSpend)} 相比，${delta >= 0 ? "增加" : "減少"} <strong class="${delta >= 0 ? "text-warning" : "text-positive"}">${Math.abs(delta)}%</strong>。以目前平均消費速度估算，月底支出約為 <strong>${money(forecast)}</strong>。</p></div><div class="highlight-chart"><div class="chart-axis"><span>${money(Math.ceil(forecast / 1000) * 1000)}</span><span>${money(Math.ceil(forecast / 2000) * 1000)}</span><span>$0</span></div><div class="chart-bars">${Array.from({ length: 12 }, (_, index) => `<span style="--bar:${Math.max(12, Math.min(90, Math.round((index < 4 ? [18, 33, 49, 67][index] : 70 + Math.sin(index * 2) * 18))))}%" class="${index === 3 ? "current" : ""}"></span>`).join("")}</div><div class="chart-months"><span>月初</span><span>目前</span><span>月底預估</span></div></div></section>
  ${cashFlowRisk ? `<section class="cashflow-alert"><span class="pattern-icon amber">${icon("bell")}</span><div><b>目前消費速度可能讓生活費提前用完</b><p>月底支出估算 ${money(forecast)} 高於收入扣除固定支出與儲蓄預留後可用於消費的 ${money(monthlySpendLimit)}。此估算依目前資料推算，請先確認記錄完整性。</p></div><button class="text-button" data-nav="budgets">檢視預算 ${icon("arrow")}</button></section>` : ""}
  <section class="analysis-grid"><article class="panel category-analysis"><div class="panel-heading"><div><p class="eyebrow">SPENDING BREAKDOWN</p><h3>類別支出排行</h3></div><span class="demo-chip">本月</span></div>${ranked.map((category, index) => `<div class="rank-row"><span class="rank-number">0${index + 1}</span>${categoryIcon(category)}<b>${esc(category.name)}</b><div class="rank-track"><span class="fill-${esc(category.color)}" style="width:${Math.round(category.spent / maxSpend * 100)}%"></span></div><strong>${money(category.spent)}</strong></div>`).join("")}</article>
  <article class="panel compare-panel"><div class="panel-heading"><div><p class="eyebrow">MONTH OVER MONTH</p><h3>本月與上月比較</h3></div><div class="compare-legend"><i></i>本月 <i class="last"></i>上月</div></div><div class="compare-chart">${monthlyBars}</div></article>
  <article class="panel pattern-panel"><div class="panel-heading"><div><p class="eyebrow">SPENDING PATTERN</p><h3>消費模式觀察</h3></div><span class="ai-badge">✦</span></div><div class="pattern-item"><span class="pattern-icon amber">${icon("fork")}</span><div><b>${overCategory ? `${esc(overCategory.name)}已超出類別預算` : `${esc(categoriesBySpend[0]?.name || "日常")}是目前支出較高的類別`}</b><p>${overCategory ? `目前超出 ${money(overCategory.spent - overCategory.budget)}。` : `已使用該類別預算 ${Math.round((categoriesBySpend[0]?.spent || 0) / Math.max(categoriesBySpend[0]?.budget || 1, 1) * 100)}%。`}可先檢視近期消費，再決定是否調整。</p></div></div><div class="pattern-item"><span class="pattern-icon blue">${icon("receipt")}</span><div><b>本月有 ${smallSpendCount} 筆 300 元以下支出</b><p>記錄最頻繁的類別為「${esc(frequentCategory?.name || "其他")}」，共 ${frequentCategory?.count || 0} 筆；小額累積也可納入檢視。</p></div></div></article>
  <article class="panel data-quality-panel"><div class="panel-heading"><div><p class="eyebrow">DATA COVERAGE</p><h3>資料完整性</h3></div><span class="quality-score">${dailyPercent}%</span></div><div class="quality-track"><span style="width:${dailyPercent}%"></span></div><p>${pendingChecks().length ? `目前有 ${pendingChecks().length} 天尚未完成每日確認。分析結果可能未涵蓋所有消費。` : "本月已確認日期均有記錄狀態，分析仍以手動輸入資料為準。"}</p><button class="text-button" data-nav="reminders">前往確認記帳 ${icon("arrow")}</button></article></section>
  <section class="panel suggestion-panel"><div class="panel-heading"><div class="heading-with-icon"><span class="ai-badge">✦</span><div><p class="eyebrow">NEXT BEST STEP</p><h3>可以考慮的小調整</h3></div></div><span class="demo-chip">模擬建議</span></div><div class="suggestion-content"><div class="suggestion-emblem">${icon("sparkle")}</div><div><b>先為接下來的固定支出與儲蓄留出空間</b><p>目前可支配估算為 ${money(t.available)}。若近期有額外消費，可先查看「${esc(categoriesBySpend[0]?.name || "餐飲")}」預算餘額，再決定是否需要調整預算或儲蓄目標。</p></div><button class="button button-outline" data-nav="budgets">查看預算 ${icon("arrow")}</button></div></section>`;
}

function prevMonthKey() {
  const date = new Date(`${today()}T00:00:00`); date.setDate(1); date.setMonth(date.getMonth() - 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function renderReminders() {
  const checks = pendingChecks(); const next = [...state.fixedExpenses].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const todayCheck = state.dailyChecks[today()];
  return `<section class="page-intro"><div><p class="eyebrow">A GENTLE NUDGE</p><h2>提醒，是為了讓重要的事不被忘記。</h2><p class="muted">你可以在此確認今日收支，或管理固定支出的提醒。</p></div><button class="button button-outline" data-action="open-fixed">${icon("plus")} 新增固定支出</button></section>
  <section class="reminder-grid"><article class="panel daily-reminder-card"><div class="daily-reminder-visual"><span>${icon("calendar")}</span><div class="floating-check">${icon("check")}</div></div><div class="daily-reminder-copy"><span class="eyebrow">DAILY CHECK-IN</span><h3>${todayCheck && todayCheck.status !== "later" ? "今日記帳確認完成" : "今天有沒有尚未記錄的支出？"}</h3><p>${!state.settings.reminderEnabled ? "每日提醒已關閉；你仍可在此手動確認今日收支。" : todayCheck ? (todayCheck.status === "has-expenses" ? "已記錄今天有消費，記得補上交易明細。" : todayCheck.status === "no-expenses" ? "已記錄今天沒有支出。" : "已將今日提醒延後；今日確認仍待完成。") : `已有 ${checks.length} 天尚未完成每日確認。確認狀態有助於判斷分析資料是否完整。`}</p></div><div class="daily-actions"><button class="button button-primary" data-action="daily-has-expenses">有消費，去記帳 ${icon("arrow")}</button><button class="button button-outline" data-action="daily-no-expenses">今天沒有支出 ${icon("check")}</button><button class="text-button" data-action="daily-later">稍後提醒</button></div></article>
  <article class="panel reminder-settings-card"><div class="panel-heading"><div><p class="eyebrow">REMINDER PREFERENCE</p><h3>每日記帳提醒</h3></div><span class="reminder-icon">${icon("bell")}</span></div><p class="muted">模擬版會在網站開啟時顯示提醒狀態，不會於關閉網站後推播通知。</p><form data-form="reminder-settings" class="reminder-setting-form"><label class="toggle-line"><span><b>啟用每日確認提醒</b><small>每天提醒一次，確認有無未記錄支出</small></span><input type="checkbox" name="enabled" ${state.settings.reminderEnabled ? "checked" : ""} /><i class="toggle-visual"></i></label><label class="field-label">提醒時間<input type="time" name="time" value="${esc(state.settings.reminderTime)}" /></label><button class="button button-soft" type="submit">儲存提醒設定</button></form></article></section>
  <section class="panel fixed-expenses-panel"><div class="panel-heading"><div><p class="eyebrow">RECURRING COSTS</p><h3>固定支出與到期提醒</h3></div><span class="demo-chip">${state.fixedExpenses.length} 項</span></div><p class="muted">登錄每月固定帳單，方便預留支出並掌握到期日。</p>${next.length ? `<div class="fixed-list">${next.map((item) => `<div class="fixed-row"><span class="fixed-date ${item.paid ? "paid" : ""}">${item.paid ? icon("check") : dateText(item.dueDate)}</span><div class="fixed-description"><b>${esc(item.name)}</b><small>${esc(categoryFor(item.categoryId).name)} · ${esc(item.cadence)}</small></div><strong>${money(item.amount)}</strong><span class="fixed-status ${item.paid ? "paid" : ""}">${item.paid ? "已支付" : "待支付"}</span>${item.paid ? "" : `<button class="text-button" data-action="pay-fixed" data-id="${esc(item.id)}">標記已支付</button>`}<button class="icon-button tiny danger-hover" data-action="delete-fixed" data-id="${esc(item.id)}" aria-label="刪除固定支出">${icon("close")}</button></div>`).join("")}</div>` : '<div class="empty-state compact-empty"><b>尚未設定固定支出</b><p>新增固定帳單後，系統會顯示提醒與預留金額。</p></div>'}<button class="panel-footer-link" data-action="open-fixed">${icon("plus")} 新增固定支出</button></section>
  <section class="daily-history"><div class="panel-heading"><div><p class="eyebrow">CONFIRMATION LOG</p><h3>本月確認記錄</h3></div><span class="muted">${Object.keys(state.dailyChecks).filter((key) => key.startsWith(monthKey()) && state.dailyChecks[key].status !== "later").length} 天</span></div><div class="history-days">${Array.from({ length: Math.min(14, new Date(`${today()}T00:00:00`).getDate()) }, (_, index) => { const d = `${monthKey()}-${String(index + 1).padStart(2, "0")}`; const check = state.dailyChecks[d]; return `<span class="history-day ${check && check.status !== "later" ? "checked" : ""}" title="${d}: ${check?.status || "尚未確認"}">${index + 1}</span>`; }).join("")}</div></section>`;
}

function renderSettings() {
  const years = [2026];
  return `<section class="page-intro"><div><p class="eyebrow">YOUR FINMATE</p><h2>讓系統設定符合你的生活節奏。</h2><p class="muted">個人偏好會保存在這個瀏覽器的模擬資料中。</p></div></section>
  <section class="settings-grid"><article class="panel settings-profile"><div class="panel-heading"><div><p class="eyebrow">PROFILE</p><h3>個人資料</h3></div><div class="avatar large-avatar">${esc(state.user.name.slice(0, 1))}</div></div><form data-form="profile" class="settings-form"><label class="field-label">暱稱<input name="name" required maxlength="24" value="${esc(state.user.name)}" /></label><label class="field-label">電子郵件<input name="email" type="email" value="${esc(state.user.email)}" /></label><label class="field-label">顯示幣別<select name="currency"><option value="TWD" ${state.user.currency === "TWD" ? "selected" : ""}>新台幣（TWD）</option><option value="USD" ${state.user.currency === "USD" ? "selected" : ""}>美元（USD）</option><option value="JPY" ${state.user.currency === "JPY" ? "selected" : ""}>日圓（JPY）</option></select></label><button class="button button-primary" type="submit">儲存個人資料</button></form></article>
  <article class="panel settings-period"><div class="panel-heading"><div><p class="eyebrow">BUDGET PERIOD</p><h3>預算期間</h3></div>${icon("calendar", "panel-heading-icon")}</div><div class="period-option selected"><span class="radio-mark"></span><div><b>每月 1 日至月底</b><small>依曆月統計收入、支出與預算</small></div><span class="recommended-tag">目前使用</span></div><p class="helper-text">本版本以曆月為固定預算期間，尚不支援自訂發薪日或跨月結轉。</p></article>
  <article class="panel privacy-card"><div class="panel-heading"><div><p class="eyebrow">DATA & PRIVACY</p><h3>資料與隱私</h3></div>${icon("wallet", "panel-heading-icon")}</div><div class="privacy-note"><span>${icon("check")}</span><p>目前為前端模擬版。記錄只儲存在此瀏覽器的 localStorage，不會傳送至 Firebase 或外部 AI API。</p></div><button class="button button-outline" data-action="reset-demo">重設模擬資料</button><small class="helper-text">重設會清除本瀏覽器中本系統的模擬紀錄，並載入初始範例。</small></article>
  <article class="panel login-card"><div class="panel-heading"><div><p class="eyebrow">SIGN-IN</p><h3>登入方式（後續階段）</h3></div><span class="demo-chip">尚未串接</span></div><p>正式版本預計使用 Firebase Authentication 的 Google 登入。此原型不會收集或驗證登入憑證。</p><div class="login-preview">${icon("wallet")}<span>Google 登入按鈕會於 Firebase 串接階段加入</span></div></article></section>`;
}

function renderPage() {
  const main = document.querySelector("#main-content");
  if (!main) return;
  const pages = { dashboard: renderDashboard, records: renderRecords, budgets: renderBudgets, goals: renderGoals, analysis: renderAnalysis, reminders: renderReminders, settings: renderSettings };
  main.innerHTML = (pages[currentView] || renderDashboard)();
}

function showToast(message, type = "success") {
  const toast = document.createElement("div"); toast.className = `toast toast-${type}`;
  toast.innerHTML = `${icon(type === "success" ? "check" : "bell")}<span>${esc(message)}</span>`;
  toastRegion.append(toast); requestAnimationFrame(() => toast.classList.add("visible"));
  setTimeout(() => { toast.classList.remove("visible"); setTimeout(() => toast.remove(), 250); }, 2800);
}

function modal(content, title = "") {
  const modalRoot = document.querySelector("#modal-root");
  modalRoot.innerHTML = `<div class="modal-backdrop" data-action="close-modal"><section class="modal-card" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-heading"><div><p class="eyebrow">AI個人財務規劃助理</p><h2>${esc(title)}</h2></div><button class="icon-button" data-action="close-modal" aria-label="關閉">${icon("close")}</button></div>${content}</section></div>`;
  modalRoot.querySelector("input:not([type=hidden]),select")?.focus();
}

function closeModal() { const modalRoot = document.querySelector("#modal-root"); if (modalRoot) modalRoot.innerHTML = ""; editingTransaction = null; }

function suggestCategory(title) {
  const text = title.toLowerCase();
  const rules = [
    ["food", /餐|午餐|晚餐|早餐|咖啡|飲料|便當|聚餐|超商|food|coffee|lunch|dinner/],
    ["transport", /捷運|公車|計程車|交通|加值|車票|uber|bus|train/],
    ["shopping", /購物|衣服|外套|鞋|用品|網購|蝦皮|shopping|買/],
    ["fun", /電影|遊戲|娛樂|訂閱|音樂|唱歌|fun|netflix/],
    ["study", /書|課程|文具|學習|教材|study|課本/],
    ["health", /藥|診所|醫療|看病|健康|health/],
    ["living", /生活|水電|房租|日用品|超市|家用|living/],
  ];
  return rules.find(([, regex]) => regex.test(text))?.[0] || "other";
}

function previewExpense(categoryId, amount) {
  const category = categoryFor(categoryId); const currentSpent = spentIn(categoryId); const projected = Number(category.budget || 0) - currentSpent - Number(amount || 0);
  const total = totals(); const afterAvailable = total.available - Number(amount || 0);
  return `<div class="impact-preview ${projected < 0 || afterAvailable < 0 ? "impact-warning" : ""}"><div><span>${esc(category.name)}預算餘額</span><b>${money(Number(category.budget) - currentSpent)}</b></div><span class="impact-arrow">↓</span><div><span>新增後${projected < 0 ? "預計超出" : "預計餘額"}</span><b>${projected < 0 ? money(Math.abs(projected)) + " 超出" : money(projected)}</b></div><div class="impact-divider"></div><div><span>可支配金額估算</span><b>${money(afterAvailable)}</b></div></div>`;
}

function openTransaction(type = "expense", transaction = null) {
  editingTransaction = transaction?.id || null;
  const itemType = transaction?.type || type;
  const cats = state.categories.map((category) => `<option value="${esc(category.id)}" ${transaction?.categoryId === category.id ? "selected" : ""}>${esc(category.name)}</option>`).join("");
  const date = transaction?.date || today();
  const categoryId = transaction?.categoryId || state.categories[0]?.id;
  modal(`<form data-form="transaction" class="modal-form"><div class="type-switch"><button type="button" class="${itemType === "expense" ? "selected" : ""}" data-action="switch-type" data-type="expense">支出</button><button type="button" class="${itemType === "income" ? "selected" : ""}" data-action="switch-type" data-type="income">收入</button></div><input type="hidden" name="type" value="${itemType}" /><label class="field-label">${itemType === "income" ? "收入名稱" : "消費內容"}<input name="title" maxlength="60" required placeholder="${itemType === "income" ? "例如：生活費、兼職薪資" : "例如：午餐、搭捷運"}" value="${esc(transaction?.title || "")}" /></label><div class="form-two-col"><label class="field-label">金額<input name="amount" type="number" min="1" step="1" required placeholder="0" value="${transaction?.amount ?? ""}" /></label><label class="field-label">日期<input name="date" type="date" required value="${esc(date)}" /></label></div>${itemType === "expense" ? `<label class="field-label">消費類別<div class="select-with-ai"><select name="categoryId" required>${cats}</select><button class="button button-tiny button-ai" type="button" data-action="suggest-category">✦ 建議分類</button></div><small class="field-hint">分類建議由本機關鍵字規則模擬，可自行修改。</small></label><div id="impact-preview">${previewExpense(categoryId, transaction?.amount || 0)}</div>` : '<label class="field-label">收入來源<select name="categoryId"><option value="allowance">生活費／零用錢</option><option value="parttime">兼職收入</option><option value="scholarship">獎學金</option><option value="other">其他</option></select></label>'}<label class="field-label">備註（選填）<textarea name="note" rows="2" maxlength="120" placeholder="補充說明">${esc(transaction?.note || "")}</textarea></label><div class="modal-actions"><button type="button" class="button button-outline" data-action="close-modal">取消</button><button type="submit" class="button button-primary">${transaction ? "儲存修改" : itemType === "income" ? "新增收入" : "確認新增支出"}</button></div></form>`, transaction ? "編輯收支記錄" : itemType === "income" ? "新增收入" : "記一筆支出");
  document.querySelector('[data-form="transaction"] [name="categoryId"]')?.addEventListener("change", updateImpact);
  document.querySelector('[data-form="transaction"] [name="amount"]')?.addEventListener("input", updateImpact);
  if (itemType === "expense") document.querySelector('[data-form="transaction"] [name="title"]')?.addEventListener("input", (event) => {
    if (event.target.value.trim()) document.querySelector('[data-form="transaction"] [name="categoryId"]').value = suggestCategory(event.target.value);
    updateImpact();
  });
}

function updateImpact() {
  const form = document.querySelector('[data-form="transaction"]'); if (!form || form.elements.type.value !== "expense") return;
  const holder = document.querySelector("#impact-preview"); if (holder) holder.innerHTML = previewExpense(form.elements.categoryId.value, form.elements.amount.value);
}

function openCategory() {
  modal(`<form data-form="category" class="modal-form"><label class="field-label">類別名稱<input name="name" required maxlength="16" placeholder="例如：寵物" /></label><div class="form-two-col"><label class="field-label">每月預算<input name="budget" type="number" min="0" step="100" value="1000" required /></label><label class="field-label">代表色<select name="color"><option value="violet">薰衣草紫</option><option value="blue">天空藍</option><option value="green">薄荷綠</option><option value="coral">珊瑚橘</option></select></label></div><div class="modal-actions"><button type="button" class="button button-outline" data-action="close-modal">取消</button><button type="submit" class="button button-primary">新增類別</button></div></form>`, "新增預算類別");
}

function openGoal() {
  modal(`<form data-form="goal" class="modal-form"><label class="field-label">目標名稱<input name="name" maxlength="40" required placeholder="例如：旅行基金" /></label><div class="form-two-col"><label class="field-label">目標金額<input name="target" type="number" min="1" step="1" required placeholder="10000" /></label><label class="field-label">目前累積<input name="saved" type="number" min="0" step="1" value="0" /></label></div><div class="form-two-col"><label class="field-label">預計完成日期<input name="dueDate" type="date" min="${today()}" required /></label><label class="field-label">優先順序<select name="priority">${Array.from({ length: state.goals.length + 1 }, (_, i) => `<option value="${i + 1}">第 ${i + 1} 順位</option>`).join("")}</select></label></div><label class="field-label">關聯類別<select name="categoryId">${state.categories.map((category) => `<option value="${esc(category.id)}">${esc(category.name)}</option>`).join("")}</select></label><div class="modal-actions"><button type="button" class="button button-outline" data-action="close-modal">取消</button><button type="submit" class="button button-primary">建立儲蓄目標</button></div></form>`, "建立儲蓄目標");
}

function openFixed() {
  modal(`<form data-form="fixed" class="modal-form"><label class="field-label">固定支出名稱<input name="name" required maxlength="40" placeholder="例如：手機月租" /></label><div class="form-two-col"><label class="field-label">金額<input name="amount" type="number" min="1" required placeholder="599" /></label><label class="field-label">下次到期日<input name="dueDate" type="date" required value="${today()}" /></label></div><div class="form-two-col"><label class="field-label">週期<select name="cadence"><option>每月</option><option>每週</option><option>每年</option><option>單次</option></select></label><label class="field-label">支出類別<select name="categoryId">${state.categories.map((category) => `<option value="${esc(category.id)}">${esc(category.name)}</option>`).join("")}</select></label></div><div class="modal-actions"><button type="button" class="button button-outline" data-action="close-modal">取消</button><button type="submit" class="button button-primary">新增固定支出</button></div></form>`, "新增固定支出");
}

function openDeposit(goalId) {
  const goal = state.goals.find((item) => item.id === goalId); if (!goal) return;
  modal(`<form data-form="deposit" class="modal-form"><p class="deposit-context">為「<b>${esc(goal.name)}</b>」新增一筆累積存款。</p><label class="field-label">本次存入金額<input name="amount" type="number" min="1" step="1" required placeholder="1000" /></label><input type="hidden" name="goalId" value="${esc(goal.id)}"/><div class="modal-actions"><button type="button" class="button button-outline" data-action="close-modal">取消</button><button type="submit" class="button button-primary">更新儲蓄進度</button></div></form>`, "新增目標存款");
}

function openReorder() {
  const goals = [...state.goals].sort((a, b) => a.priority - b.priority);
  modal(`<form data-form="reorder" class="modal-form"><p class="muted">調整目標優先順序，建議額仍會依剩餘金額與期限計算。</p><div class="reorder-list">${goals.map((goal, index) => `<label class="reorder-row"><span>${index + 1}</span><b>${esc(goal.name)}</b><select name="priority-${esc(goal.id)}">${goals.map((_, i) => `<option value="${i + 1}" ${i === index ? "selected" : ""}>第 ${i + 1} 順位</option>`).join("")}</select></label>`).join("")}</div><div class="modal-actions"><button type="button" class="button button-outline" data-action="close-modal">取消</button><button type="submit" class="button button-primary">儲存順序</button></div></form>`, "調整目標順序");
}

function serializeForm(form) { return Object.fromEntries(new FormData(form).entries()); }

root.addEventListener("click", (event) => {
  const submitButton = event.target.closest('button[type="submit"]');
  if (submitButton) {
    event.preventDefault();
    const form = submitButton.form;
    if (form?.reportValidity()) handleFormSubmit(form);
    return;
  }
  const target = event.target.closest("[data-nav], [data-action], [data-filter]"); if (!target) return;
  if (target.dataset.nav) {
    currentView = target.dataset.nav; document.querySelector("#mobile-more")?.classList.add("hidden"); renderShell(); return;
  }
  if (target.dataset.filter) { recordFilter = target.dataset.filter; renderPage(); return; }
  const { action, id, type } = target.dataset;
  if (action === "open-transaction") openTransaction(type || "expense");
  else if (action === "edit-transaction") { const transaction = state.transactions.find((item) => item.id === id); if (transaction) openTransaction(transaction.type, transaction); }
  else if (action === "delete-transaction") {
    const item = state.transactions.find((row) => row.id === id); if (!item) return;
    modal(`<div class="confirm-copy"><p>確定刪除「${esc(item.title)}」這筆記錄嗎？刪除後預算與摘要會重新計算。</p><div class="modal-actions"><button class="button button-outline" data-action="close-modal">保留記錄</button><button class="button button-danger" data-action="confirm-delete-transaction" data-id="${esc(id)}">刪除記錄</button></div></div>`, "刪除收支記錄");
  } else if (action === "confirm-delete-transaction") { service.deleteTransaction(id); closeModal(); showToast("收支記錄已刪除"); }
  else if (action === "delete-category") {
    const category = state.categories.find((item) => item.id === id);
    if (!category || !id.startsWith("cat-")) return;
    const usage = service.getCategoryUsage(id);
    const references = [
      usage.transactions ? `${usage.transactions} 筆收支` : "",
      usage.fixedExpenses ? `${usage.fixedExpenses} 項固定支出` : "",
      usage.goals ? `${usage.goals} 個儲蓄目標` : "",
    ].filter(Boolean);
    if (references.length) {
      modal(`<div class="confirm-copy"><p>「${esc(category.name)}」仍被${references.join("、")}使用。請先修改或移除相關資料，再刪除這個類別。</p><div class="modal-actions"><button class="button button-outline" data-action="close-modal">知道了</button></div></div>`, "目前無法刪除類別");
    } else {
      modal(`<div class="confirm-copy"><p>確定刪除自訂類別「${esc(category.name)}」嗎？刪除後會從預算清單及類別選單移除。</p><div class="modal-actions"><button class="button button-outline" data-action="close-modal">取消</button><button class="button button-danger" data-action="confirm-delete-category" data-id="${esc(id)}">刪除類別</button></div></div>`, "刪除自訂預算類別");
    }
  }
  else if (action === "confirm-delete-category") {
    const result = service.deleteCategory(id);
    closeModal();
    if (result.deleted) showToast("自訂類別已刪除");
    else if (result.reason === "in-use") showToast("此類別仍有關聯資料，請先處理後再刪除");
    else if (result.reason === "built-in") showToast("內建類別不能刪除");
    else showToast("找不到這個類別，請重新整理頁面");
  }
  else if (action === "close-modal") {
    if (target.classList.contains("modal-backdrop")) {
      if (event.target === target) closeModal();
    } else if (target.matches('button[data-action="close-modal"]')) closeModal();
  }
  else if (action === "switch-type") { const values = serializeForm(document.querySelector('[data-form="transaction"]')); openTransaction(type, { ...values, amount: values.amount ? Number(values.amount) : "", date: values.date }); }
  else if (action === "suggest-category") { const form = document.querySelector('[data-form="transaction"]'); form.elements.categoryId.value = suggestCategory(form.elements.title.value); updateImpact(); showToast(`已依關鍵字建議「${categoryFor(form.elements.categoryId.value).name}」分類`); }
  else if (action === "open-category") openCategory();
  else if (action === "open-goal") openGoal();
  else if (action === "delete-goal") { service.deleteGoal(id); showToast("儲蓄目標已刪除"); }
  else if (action === "deposit-goal") openDeposit(id);
  else if (action === "reorder-goals") openReorder();
  else if (action === "open-fixed") openFixed();
  else if (action === "delete-fixed") { service.deleteFixedExpense(id); showToast("固定支出已刪除"); }
  else if (action === "pay-fixed") {
    const fixed = state.fixedExpenses.find((item) => item.id === id); if (!fixed) return;
    service.settleFixedExpense(id);
    service.addTransaction({ type: "expense", date: today(), title: fixed.name, categoryId: fixed.categoryId, amount: fixed.amount, note: "固定支出" });
    showToast("已標記支付並新增一筆支出記錄");
  }
  else if (action === "accept-income-suggestion") {
    const suggestion = state.suggestions.find((item) => item.id === id); if (!suggestion) return;
    const reservations = { ...(state.settings.extraSavingsReservations || {}) };
    reservations[monthKey()] = Number(reservations[monthKey()] || 0) + Number(suggestion.savingsReserve || 0);
    service.updateSettings({ extraSavingsReservations: reservations });
    service.resolveSuggestion(id, "accepted"); showToast("已採用建議並更新本月儲蓄預留");
  }
  else if (action === "ignore-income-suggestion") { service.resolveSuggestion(id, "ignored"); showToast("已忽略這項建議，其他資料未變更"); }
  else if (action === "daily-has-expenses") { service.recordDailyCheck("has-expenses"); currentView = "records"; renderShell(); showToast("已記錄，請補上今日支出"); setTimeout(() => openTransaction("expense"), 80); }
  else if (action === "daily-no-expenses") { service.recordDailyCheck("no-expenses"); showToast("已記錄今天沒有支出"); }
  else if (action === "daily-later") { service.recordDailyCheck("later"); showToast("已記錄稍後提醒"); }
  else if (action === "apply-budget-suggestion") {
    document.querySelectorAll("[data-suggested-budget]").forEach((input) => service.setBudget(input.dataset.suggestedBudget, Number(input.value)));
    showToast("預算建議已採用並更新");
  }
  else if (action === "reset-demo") {
    modal(`<div class="confirm-copy"><p>這會重設此瀏覽器內「AI個人財務規劃助理」的模擬資料，回復至初始範例。</p><div class="modal-actions"><button class="button button-outline" data-action="close-modal">取消</button><button class="button button-danger" data-action="confirm-reset">重設資料</button></div></div>`, "重設模擬資料");
  }
  else if (action === "confirm-reset") { service.resetDemo(); closeModal(); showToast("模擬資料已重設"); }
  else if (action === "toggle-mobile-nav") document.querySelector("#mobile-more")?.classList.toggle("hidden");
});

function handleFormSubmit(form) {
  const data = serializeForm(form);
  if (form.dataset.form === "transaction") {
    const record = { type: data.type, title: data.title.trim(), amount: Number(data.amount), date: data.date, categoryId: data.categoryId || "other", note: data.note.trim() };
    const wasEditing = Boolean(editingTransaction);
    if (wasEditing) service.updateTransaction(editingTransaction, record); else service.addTransaction(record);
    if (!wasEditing && record.type === "income") {
      service.addSuggestion({ type: "income-allocation", sourceName: record.title, amount: record.amount, savingsReserve: Math.round(record.amount * 0.3 / 100) * 100 });
    }
    closeModal();
    if (!wasEditing && record.type === "income") { currentView = "budgets"; renderShell(); }
    showToast(wasEditing ? "收支記錄已更新" : record.type === "income" ? "收入已新增，請檢視分配建議" : "支出已新增");
  } else if (form.dataset.form === "budget") {
    service.setBudget(data.categoryId, Number(data.amount)); showToast("預算額度已儲存");
  } else if (form.dataset.form === "category") {
    service.addCategory({ name: data.name.trim(), budget: Number(data.budget), icon: "dots", color: data.color }); closeModal(); showToast("預算類別已新增");
  } else if (form.dataset.form === "goal") {
    service.addGoal({ name: data.name.trim(), target: Number(data.target), saved: Number(data.saved || 0), dueDate: data.dueDate, priority: Number(data.priority), categoryId: data.categoryId }); closeModal(); showToast("儲蓄目標已建立");
  } else if (form.dataset.form === "deposit") {
    const goal = state.goals.find((item) => item.id === data.goalId); if (goal) service.updateGoal(goal.id, { saved: Number(goal.saved) + Number(data.amount) }); closeModal(); showToast("已更新儲蓄目標進度");
  } else if (form.dataset.form === "reorder") {
    state.goals.forEach((goal) => service.updateGoal(goal.id, { priority: Number(data[`priority-${goal.id}`]) })); closeModal(); showToast("目標優先順序已更新");
  } else if (form.dataset.form === "fixed") {
    service.addFixedExpense({ ...data, name: data.name.trim(), amount: Number(data.amount), paid: false }); closeModal(); showToast("固定支出提醒已新增");
  } else if (form.dataset.form === "reminder-settings") {
    service.updateSettings({ reminderEnabled: form.elements.enabled.checked, reminderTime: data.time }); showToast("提醒偏好已儲存");
  } else if (form.dataset.form === "profile") {
    service.updateUser({ name: data.name.trim(), email: data.email.trim(), currency: data.currency }); showToast("個人資料已更新");
  }
}

document.addEventListener("submit", (event) => {
  const form = event.target.closest("form[data-form]"); if (!form) return;
  event.preventDefault(); handleFormSubmit(form);
}, true);

function updateRecordSearch(input) {
  const value = input.value;
  if (value === searchText) return;
  searchText = value;
  const selectionStart = input.selectionStart;
  const selectionEnd = input.selectionEnd;
  renderPage();
  const next = document.querySelector("#record-search");
  next?.focus();
  if (selectionStart !== null && selectionEnd !== null) next?.setSelectionRange(selectionStart, selectionEnd);
}

root.addEventListener("compositionstart", (event) => {
  if (event.target.id === "record-search") composingRecordSearch = true;
});

root.addEventListener("compositionend", (event) => {
  if (event.target.id !== "record-search") return;
  composingRecordSearch = false;
  updateRecordSearch(event.target);
});

root.addEventListener("input", (event) => {
  if (event.target.id !== "record-search" || composingRecordSearch || event.isComposing) return;
  updateRecordSearch(event.target);
});

document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeModal(); });
service.subscribe((nextState) => { state = nextState; renderShell(); });
renderShell();
