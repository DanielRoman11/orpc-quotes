import { ref } from "vue";

const STORAGE_KEY = "quote-items-recent-searches";
const MAX_RECENT = 5;

export type RecentSearch = {
  query: string;
  type: "category" | "items";
  timestamp: number;
};

function loadFromStorage(): RecentSearch[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveToStorage(searches: RecentSearch[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(searches));
}

export function useRecentSearches() {
  const recentSearches = ref<RecentSearch[]>(loadFromStorage());

  function addRecentSearch(query: string, type: "category" | "items") {
    const newSearch: RecentSearch = {
      query,
      type,
      timestamp: Date.now(),
    };

    const filtered = recentSearches.value.filter(
      (s) => !(s.query === query && s.type === type),
    );
    recentSearches.value = [newSearch, ...filtered].slice(0, MAX_RECENT);
    saveToStorage(recentSearches.value);
  }

  function clearRecentSearches() {
    recentSearches.value = [];
    localStorage.removeItem(STORAGE_KEY);
  }

  function removeRecentSearch(index: number) {
    recentSearches.value = recentSearches.value.filter((_, i) => i !== index);
    saveToStorage(recentSearches.value);
  }

  return {
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
    removeRecentSearch,
  };
}