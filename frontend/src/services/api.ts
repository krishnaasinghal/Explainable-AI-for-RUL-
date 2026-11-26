const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, options);
  if (!response.ok) {
    throw new Error(`API Error: ${response.statusText}`);
  }
  return response.json();
}

export const checkHealth = () => fetchAPI('/api/health');
export const getDatasets = () => fetchAPI('/api/datasets');
export const getDatasetInfo = (id: string) => fetchAPI(`/api/datasets/${id}`);
export const getEngines = (id: string) => fetchAPI(`/api/datasets/${id}/engines`);
export const getEngineOverview = (id: string, eid: string) => fetchAPI(`/api/datasets/${id}/engines/${eid}`);
export const getRULPrediction = (id: string, eid: string) => fetchAPI(`/api/datasets/${id}/engines/${eid}/rul`);
export const getRULHistory = (id: string, eid: string) => fetchAPI(`/api/datasets/${id}/engines/${eid}/rul/history`);
export const getSensorData = (id: string, eid: string) => fetchAPI(`/api/datasets/${id}/engines/${eid}/sensors`);
export const getSensorDetail = (id: string, eid: string, sid: string) => fetchAPI(`/api/datasets/${id}/engines/${eid}/sensors/${sid}`);
export const getSHAPExplanation = (id: string, eid: string) => fetchAPI(`/api/datasets/${id}/engines/${eid}/shap`);
export const getModelMetrics = () => fetchAPI('/api/model/metrics');
export const getExperimentResults = (kind: string) => fetchAPI(`/api/experiments/${kind}`);
export const getEvalData = (id: string) => fetchAPI(`/api/model/metrics/${id}/eval_data`);
export const getDatasetData = (id: string, page = 1, pageSize = 50, engineId?: string) => {
  let url = `/api/datasets/${id}/data?page=${page}&page_size=${pageSize}`;
  if (engineId) url += `&engine_id=${engineId}`;
  return fetchAPI(url);
};
