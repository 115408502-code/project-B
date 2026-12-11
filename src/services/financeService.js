import { initialState } from "../data/demoData.js";

const STORAGE_KEY = "finmate-ai-demo-v1";
const clone = (value) => structuredClone(value);

function readState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.version === initialState.version) return parsed;
    }
  } catch (error) {
    console.warn("FinMate demo storage could not be read; loading sample data.", error);
  }
  return clone(initialState);
}

let state = readState();
const listeners = new Set();

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (error) { console.warn("FinMate demo storage is unavailable.", error); }
  listeners.forEach((listener) => listener(clone(state)));
}

const makeId = (prefix) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const todayISO = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

export const financeService = {
  getState: () => clone(state),
  subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
  resetDemo() { state = clone(initialState); persist(); },
  addTransaction(data) {
    const transaction = { ...data, id: makeId(data.type), createdAt: new Date().toISOString() };
    state.transactions.unshift(transaction); persist(); return transaction;
  },
  updateTransaction(id, patch) {
    const index = state.transactions.findIndex((item) => item.id === id);
    if (index < 0) return null;
    state.transactions[index] = { ...state.transactions[index], ...patch };
    persist(); return clone(state.transactions[index]);
  },
  deleteTransaction(id) {
    const before = state.transactions.length;
    state.transactions = state.transactions.filter((item) => item.id !== id);
    if (before !== state.transactions.length) persist();
  },
  setBudget(categoryId, amount) {
    const category = state.categories.find((item) => item.id === categoryId);
    if (category) { category.budget = Number(amount); persist(); }
  },
  addCategory(data) {
    const category = { ...data, id: makeId("cat") };
    state.categories.push(category); persist(); return category;
  },
  getCategoryUsage(categoryId) {
    return {
      transactions: state.transactions.filter((item) => item.categoryId === categoryId).length,
      fixedExpenses: state.fixedExpenses.filter((item) => item.categoryId === categoryId).length,
      goals: state.goals.filter((item) => item.categoryId === categoryId).length,
    };
  },
  deleteCategory(categoryId) {
    if (initialState.categories.some((item) => item.id === categoryId)) return { deleted: false, reason: "built-in" };
    const index = state.categories.findIndex((item) => item.id === categoryId);
    if (index < 0) return { deleted: false, reason: "missing" };
    const usage = this.getCategoryUsage(categoryId);
    if (usage.transactions || usage.fixedExpenses || usage.goals) return { deleted: false, reason: "in-use", usage };
    state.categories.splice(index, 1);
    persist();
    return { deleted: true };
  },
  addGoal(data) {
    const goal = { ...data, id: makeId("goal"), saved: Number(data.saved || 0) };
    state.goals.push(goal); persist(); return goal;
  },
  updateGoal(id, patch) {
    const goal = state.goals.find((item) => item.id === id);
    if (goal) { Object.assign(goal, patch); persist(); }
  },
  deleteGoal(id) { state.goals = state.goals.filter((goal) => goal.id !== id); persist(); },
  addFixedExpense(data) {
    const item = { ...data, id: makeId("fixed"), amount: Number(data.amount) };
    state.fixedExpenses.push(item); persist(); return item;
  },
  updateFixedExpense(id, patch) {
    const item = state.fixedExpenses.find((entry) => entry.id === id);
    if (item) { Object.assign(item, patch); persist(); }
  },
  settleFixedExpense(id) {
    const item = state.fixedExpenses.find((entry) => entry.id === id);
    if (!item) return null;
    const due = new Date(`${item.dueDate}T00:00:00`);
    if (item.cadence === "每週") due.setDate(due.getDate() + 7);
    else if (item.cadence === "每月") {
      const day = due.getDate(); due.setDate(1); due.setMonth(due.getMonth() + 1);
      const lastDay = new Date(due.getFullYear(), due.getMonth() + 1, 0).getDate(); due.setDate(Math.min(day, lastDay));
    } else if (item.cadence === "每年") due.setFullYear(due.getFullYear() + 1);
    if (item.cadence === "單次") item.paid = true;
    else {
      item.dueDate = `${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, "0")}-${String(due.getDate()).padStart(2, "0")}`;
      item.paid = false;
    }
    persist(); return clone(item);
  },
  deleteFixedExpense(id) { state.fixedExpenses = state.fixedExpenses.filter((item) => item.id !== id); persist(); },
  updateSettings(patch) { Object.assign(state.settings, patch); persist(); },
  updateUser(patch) { Object.assign(state.user, patch); persist(); },
  recordDailyCheck(status, date = todayISO()) {
    state.dailyChecks[date] = { status, updatedAt: new Date().toISOString() }; persist();
  },
  addSuggestion(data) {
    const item = { ...data, id: makeId("suggestion"), createdAt: new Date().toISOString(), status: "pending" };
    state.suggestions.unshift(item); persist(); return item;
  },
  resolveSuggestion(id, status) {
    const item = state.suggestions.find((suggestion) => suggestion.id === id);
    if (item) { item.status = status; persist(); }
  },
  getToday: todayISO,
  getStorageKey: () => STORAGE_KEY,
};
