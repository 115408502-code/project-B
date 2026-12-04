export const categories = [
  { id: "food", name: "餐飲", icon: "fork", color: "coral", budget: 5000 },
  { id: "transport", name: "交通", icon: "car", color: "blue", budget: 2000 },
  { id: "shopping", name: "購物", icon: "bag", color: "pink", budget: 2000 },
  { id: "fun", name: "娛樂", icon: "sparkle", color: "amber", budget: 1000 },
  { id: "study", name: "學習", icon: "book", color: "green", budget: 2000 },
  { id: "living", name: "生活", icon: "home", color: "violet", budget: 3000 },
  { id: "health", name: "醫療", icon: "heart", color: "rose", budget: 1000 },
  { id: "other", name: "其他", icon: "dots", color: "slate", budget: 1000 },
];

const expense = (id, day, title, categoryId, amount) => ({
  id, type: "expense", date: `2026-12-${String(day).padStart(2, "0")}`, title, categoryId, amount,
  note: "", createdAt: `2026-12-${String(day).padStart(2, "0")}T12:00:00`,
});

export const initialState = {
  version: 1,
  user: { name: "沛欣", email: "peihsin@example.com", currency: "TWD" },
  settings: { reminderTime: "21:00", reminderEnabled: true, monthStartsOn: 1, extraSavingsReservations: {} },
  categories: structuredClone(categories),
  transactions: [
    { id: "inc-1", type: "income", date: "2026-12-01", title: "生活費", categoryId: "allowance", amount: 20000, note: "每月生活費", createdAt: "2026-12-01T09:00:00" },
    { id: "inc-2", type: "income", date: "2026-12-03", title: "兼職薪資", categoryId: "parttime", amount: 4000, note: "", createdAt: "2026-12-03T11:30:00" },
    expense("exp-1", 1, "午餐便當", "food", 120),
    expense("exp-2", 1, "捷運加值", "transport", 120),
    expense("exp-3", 1, "生活用品", "living", 300),
    expense("exp-4", 2, "和朋友聚餐", "food", 360),
    expense("exp-5", 2, "公車", "transport", 45),
    expense("exp-6", 2, "線上課程", "study", 400),
    expense("exp-7", 3, "超市採買", "living", 350),
    expense("exp-8", 3, "電影票", "fun", 220),
    expense("exp-9", 3, "文具", "study", 100),
    expense("exp-10", 4, "咖啡與早餐", "food", 210),
    expense("exp-11", 4, "午餐", "food", 180),
    expense("exp-12", 4, "日用品補貨", "living", 250),
    expense("exp-13", 4, "運動用品", "shopping", 400),
    expense("exp-14", 4, "藥品", "health", 300),
    expense("exp-15", 4, "小額訂閱", "fun", 80),
    expense("exp-16", 4, "其他支出", "other", 200),
    expense("exp-17", 4, "晚餐", "food", 320),
    expense("exp-18", 4, "搭車", "transport", 215),
    expense("exp-19", 4, "添購外套", "shopping", 100),
    // Previous month supports comparison cards; no external data is used.
    { id: "nov-inc-1", type: "income", date: "2026-11-01", title: "生活費", categoryId: "allowance", amount: 23000, note: "", createdAt: "2026-11-01T09:00:00" },
    { id: "nov-exp-1", type: "expense", date: "2026-11-04", title: "上月餐飲", categoryId: "food", amount: 4400, note: "", createdAt: "2026-11-04T12:00:00" },
    { id: "nov-exp-2", type: "expense", date: "2026-11-10", title: "上月交通", categoryId: "transport", amount: 1700, note: "", createdAt: "2026-11-10T12:00:00" },
    { id: "nov-exp-3", type: "expense", date: "2026-11-18", title: "上月購物", categoryId: "shopping", amount: 1200, note: "", createdAt: "2026-11-18T12:00:00" },
    { id: "nov-exp-4", type: "expense", date: "2026-11-24", title: "上月生活", categoryId: "living", amount: 2100, note: "", createdAt: "2026-11-24T12:00:00" },
  ],
  goals: [
    { id: "goal-1", name: "購買筆電", target: 20000, saved: 12000, dueDate: "2027-04-30", priority: 1, categoryId: "study" },
    { id: "goal-2", name: "旅行基金", target: 10000, saved: 3000, dueDate: "2027-07-31", priority: 2, categoryId: "fun" },
    { id: "goal-3", name: "緊急預備金", target: 15000, saved: 2000, dueDate: "2027-12-31", priority: 3, categoryId: "living" },
  ],
  fixedExpenses: [
    { id: "fixed-1", name: "手機月租", amount: 599, dueDate: "2026-12-10", categoryId: "living", cadence: "每月", paid: false },
    { id: "fixed-2", name: "音樂串流", amount: 149, dueDate: "2026-12-18", categoryId: "fun", cadence: "每月", paid: false },
  ],
  dailyChecks: {},
  suggestions: [],
};
