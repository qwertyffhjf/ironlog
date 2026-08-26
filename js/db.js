// IronLog — слой хранения (localStorage)

const db = {
  get: async k => {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : null;
    } catch (e) {
      return null;
    }
  },
  set: async (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  },
  del: async k => {
    try {
      localStorage.removeItem(k);
    } catch (e) {}
  }
};
