import apiClient from "./client";
import type {
  AuthResponse,
  LoginInput,
  RegisterInput,
  User,
  WorkItem,
  TaskFilters,
  AnalyticsOverview,
  ProductivityData,
  WorkloadData,
  TeamAnalytics,
  DailyBrief,
  Alert,
  ConnectedAccount,
  SyncResult,
  CreateTaskInput,
  UpdateTaskInput,
  ExtractionResult,
  DuplicateResult,
} from "@/types";

// ═══════════════════════════════════════════════════════
// Auth API
// ═══════════════════════════════════════════════════════
export const authApi = {
  register: (data: RegisterInput) =>
    apiClient.post<AuthResponse>("/auth/register", data).then((r) => r.data),

  login: (data: LoginInput) =>
    apiClient.post<AuthResponse>("/auth/login", data).then((r) => r.data),

  me: () =>
    apiClient.get<User>("/auth/me").then((r) => r.data),
};

// ═══════════════════════════════════════════════════════
// Tasks API
// ═══════════════════════════════════════════════════════
export const tasksApi = {
  getAll: (filters?: TaskFilters) => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.set(key, value);
      });
    }
    return apiClient.get<WorkItem[]>(`/tasks?${params}`).then((r) => r.data);
  },

  getToday: () =>
    apiClient.get<WorkItem[]>("/tasks/today").then((r) => r.data),

  getOverdue: () =>
    apiClient.get<WorkItem[]>("/tasks/overdue").then((r) => r.data),

  getById: (id: string) =>
    apiClient.get<WorkItem>(`/tasks/${id}`).then((r) => r.data),

  create: (data: CreateTaskInput) =>
    apiClient.post<WorkItem>("/tasks", data).then((r) => r.data),

  update: (id: string, data: UpdateTaskInput) =>
    apiClient.patch<WorkItem>(`/tasks/${id}`, data).then((r) => r.data),

  confirm: (id: string) =>
    apiClient.post<WorkItem>(`/tasks/${id}/confirm`).then((r) => r.data),

  dismiss: (id: string) =>
    apiClient.post<WorkItem>(`/tasks/${id}/dismiss`).then((r) => r.data),

  getDuplicates: () =>
    apiClient.get<DuplicateResult>("/tasks/duplicates").then((r) => r.data),

  merge: (keepId: string, duplicateId: string) =>
    apiClient.post("/tasks/merge", { keep_id: keepId, duplicate_id: duplicateId }).then((r) => r.data),

  extractSandbox: (text: string) =>
    apiClient.post<ExtractionResult>("/tasks/extract", { text }).then((r) => r.data),
};

// ═══════════════════════════════════════════════════════
// Integrations API
// ═══════════════════════════════════════════════════════
export const integrationsApi = {
  getStatus: () =>
    apiClient.get<ConnectedAccount[]>("/integrations/status").then((r) => r.data),

  connect: (provider: string) =>
    apiClient.post<ConnectedAccount>(`/integrations/connect/${provider}`).then((r) => r.data),

  disconnect: (provider: string) =>
    apiClient.delete(`/integrations/disconnect/${provider}`).then((r) => r.data),
};

// ═══════════════════════════════════════════════════════
// Sync API
// ═══════════════════════════════════════════════════════
export const syncApi = {
  run: () =>
    apiClient.post<SyncResult[]>("/sync/run").then((r) => r.data),

  runProvider: (provider: string) =>
    apiClient.post<SyncResult>(`/sync/run/${provider}`).then((r) => r.data),
};

// ═══════════════════════════════════════════════════════
// Analytics API
// ═══════════════════════════════════════════════════════
export const analyticsApi = {
  overview: () =>
    apiClient.get<AnalyticsOverview>("/analytics/overview").then((r) => r.data),

  productivity: () =>
    apiClient.get<ProductivityData[]>("/analytics/productivity").then((r) => r.data),

  workload: () =>
    apiClient.get<WorkloadData[]>("/analytics/workload").then((r) => r.data),

  team: () =>
    apiClient.get<TeamAnalytics>("/analytics/team").then((r) => r.data),
};

// ═══════════════════════════════════════════════════════
// Brief API
// ═══════════════════════════════════════════════════════
export const briefApi = {
  daily: () =>
    apiClient.get<DailyBrief>("/brief/daily").then((r) => r.data),

  alerts: () =>
    apiClient.get<Alert[]>("/brief/alerts").then((r) => r.data),

  dismissAlert: (id: string) =>
    apiClient.post(`/brief/alerts/${id}/dismiss`).then((r) => r.data),
};
