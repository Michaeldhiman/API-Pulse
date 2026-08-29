import { create } from 'zustand';

export const useApiStore = create((set) => ({
  searchQuery: '',
  statusFilter: 'ALL',
  selectedApiId: null,
  cachedSummary: null,
  cachedApis: [],
  cachedApiDetails: {},
  lastFetchedAt: null,

  setSearchQuery: (query) => set({ searchQuery: query }),
  setStatusFilter: (status) => set({ statusFilter: status }),
  setSelectedApiId: (id) => set({ selectedApiId: id }),
  setCachedDashboard: (summary, apis) =>
    set({ cachedSummary: summary, cachedApis: apis, lastFetchedAt: Date.now() }),
  addCachedApi: (newApi) =>
    set((state) => {
      const exists = (state.cachedApis || []).some((a) => a.id === newApi.id);
      const updatedApis = exists
        ? state.cachedApis
        : [{ ...newApi, current_status: newApi.current_status || 'PENDING', uptime_24h: 100 }, ...(state.cachedApis || [])];
      let updatedSummary = state.cachedSummary;
      if (updatedSummary) {
        updatedSummary = {
          ...updatedSummary,
          total_apis: (updatedSummary.total_apis || 0) + (exists ? 0 : 1),
          pending_count: (updatedSummary.pending_count || 0) + (exists ? 0 : 1),
        };
      }
      return {
        cachedApis: updatedApis,
        cachedSummary: updatedSummary,
      };
    }),
  setCachedApiDetail: (apiId, data) =>
    set((state) => ({
      cachedApiDetails: {
        ...state.cachedApiDetails,
        [apiId]: {
          ...state.cachedApiDetails[apiId],
          ...data,
          lastFetchedAt: Date.now(),
        },
      },
    })),
  updateCachedApi: (apiId, updatedApi) =>
    set((state) => {
      const updatedApis = (state.cachedApis || []).map((a) =>
        a.id === apiId ? { ...a, ...updatedApi } : a
      );
      const existingDetail = state.cachedApiDetails[apiId];
      const updatedDetails = {
        ...state.cachedApiDetails,
        [apiId]: existingDetail
          ? { ...existingDetail, api: { ...existingDetail.api, ...updatedApi } }
          : undefined,
      };
      return {
        cachedApis: updatedApis,
        cachedApiDetails: updatedDetails,
      };
    }),
  removeCachedApi: (apiId) =>
    set((state) => {
      const updatedDetails = { ...state.cachedApiDetails };
      delete updatedDetails[apiId];
      const updatedApis = (state.cachedApis || []).filter((a) => a.id !== apiId);
      let updatedSummary = state.cachedSummary;
      if (updatedSummary) {
        updatedSummary = {
          ...updatedSummary,
          total_apis: Math.max(0, (updatedSummary.total_apis || 1) - 1),
        };
      }
      return {
        cachedApiDetails: updatedDetails,
        cachedApis: updatedApis,
        cachedSummary: updatedSummary,
      };
    }),
  invalidateApiCache: (apiId) =>
    set((state) => {
      const updatedDetails = { ...state.cachedApiDetails };
      if (apiId) delete updatedDetails[apiId];
      return {
        cachedApiDetails: apiId ? updatedDetails : {},
        cachedSummary: null,
        cachedApis: [],
        lastFetchedAt: null,
      };
    }),
  resetFilters: () => set({ searchQuery: '', statusFilter: 'ALL' }),
}));
