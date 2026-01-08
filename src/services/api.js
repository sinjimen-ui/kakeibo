import { supabase } from '../lib/supabase';

// Toggle this to false to use real Supabase
const USE_MOCK = true;

// Mock Data Initial State
const INITIAL_WORKERS = [
  { id: 'w1', name: '田中' },
  { id: 'w2', name: '鈴木' }
];

const INITIAL_COMPONENTS = [
  { id: 'c1', name: '金型A-101', current_shots: 1200, max_shots: 10000, status: 'active' },
  { id: 'c2', name: '金型B-205', current_shots: 9200, max_shots: 10000, status: 'active' } // >90% warning
];

const INITIAL_HISTORY = [
  { id: 'h1', date: '2023-10-01', component_id: 'c1', component_name: '金型A-101', content: '成形 100shot', worker: '田中', machine: 'マシニング', time: '10:00' }
];

// Helper for Mock LocalStorage
const getMockData = (key, defaultVal) => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultVal;
};

const setMockData = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Initialize Mock Data if empty
if (USE_MOCK && typeof window !== 'undefined') {
  if (!localStorage.getItem('mock_workers')) setMockData('mock_workers', INITIAL_WORKERS);
  if (!localStorage.getItem('mock_components')) setMockData('mock_components', INITIAL_COMPONENTS);
  if (!localStorage.getItem('mock_history')) setMockData('mock_history', INITIAL_HISTORY);
}

export const api = {
  // --- Workers ---
  getWorkers: async () => {
    if (USE_MOCK) return { data: getMockData('mock_workers', INITIAL_WORKERS), error: null };
    return await supabase.from('workers').select('*');
  },
  addWorker: async (name) => {
    if (USE_MOCK) {
      const workers = getMockData('mock_workers', INITIAL_WORKERS);
      const newWorker = { id: crypto.randomUUID(), name };
      workers.push(newWorker);
      setMockData('mock_workers', workers);
      return { data: newWorker, error: null };
    }
    return await supabase.from('workers').insert([{ name }]).select();
  },
  deleteWorker: async (id) => {
    if (USE_MOCK) {
      let workers = getMockData('mock_workers', INITIAL_WORKERS);
      workers = workers.filter(w => w.id !== id);
      setMockData('mock_workers', workers);
      return { error: null };
    }
    return await supabase.from('workers').delete().eq('id', id);
  },

  // --- Components ---
  getComponents: async () => {
    if (USE_MOCK) return { data: getMockData('mock_components', INITIAL_COMPONENTS), error: null };
    return await supabase.from('components').select('*');
  },
  getComponent: async (id) => {
    if (USE_MOCK) {
      const components = getMockData('mock_components', INITIAL_COMPONENTS);
      const comp = components.find(c => c.id === id);
      return { data: comp, error: comp ? null : 'Not found' };
    }
    return await supabase.from('components').select('*').eq('id', id).single();
  },
  addComponent: async (component) => {
    if (USE_MOCK) {
      const components = getMockData('mock_components', INITIAL_COMPONENTS);
      const newComp = { id: crypto.randomUUID(), ...component, current_shots: 0, status: 'active' };
      components.push(newComp);
      setMockData('mock_components', components);
      return { data: newComp, error: null };
    }
    return await supabase.from('components').insert([component]).select();
  },
  updateComponentShots: async (id, shotsToAdd) => {
    if (USE_MOCK) {
      const components = getMockData('mock_components', INITIAL_COMPONENTS);
      const idx = components.findIndex(c => c.id === id);
      if (idx === -1) return { error: 'Not found' };
      components[idx].current_shots += Number(shotsToAdd);
      setMockData('mock_components', components);
      return { data: components[idx], error: null };
    }
    // RPC call or two-step update in real Supabase
    // For simplicity, we assume we fetch-update in real app or use an rpc
    const { data: comp } = await supabase.from('components').select('current_shots').eq('id', id).single();
    if (comp) {
        return await supabase.from('components').update({ current_shots: comp.current_shots + shotsToAdd }).eq('id', id).select();
    }
    return { error: 'Component not found' };
  },

  // --- History ---
  getHistory: async () => {
    if (USE_MOCK) return { data: getMockData('mock_history', INITIAL_HISTORY), error: null };
    return await supabase.from('history').select('*').order('date', { ascending: false });
  },
  getComponentHistory: async (componentId) => {
    if (USE_MOCK) {
      const history = getMockData('mock_history', INITIAL_HISTORY);
      return { data: history.filter(h => h.component_id === componentId), error: null };
    }
    return await supabase.from('history').select('*').eq('component_id', componentId).order('date', { ascending: false });
  },
  addHistory: async (record) => {
    if (USE_MOCK) {
      const history = getMockData('mock_history', INITIAL_HISTORY);
      const newRecord = { id: crypto.randomUUID(), ...record };
      history.unshift(newRecord); // Add to top
      setMockData('mock_history', history);
      return { data: newRecord, error: null };
    }
    return await supabase.from('history').insert([record]).select();
  }
};
