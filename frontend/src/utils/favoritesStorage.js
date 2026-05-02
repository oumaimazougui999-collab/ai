const FAVORITES_KEY_PREFIX = 'revezl.ai.favorite.documents';

const getFavoritesKey = (userId) => `${FAVORITES_KEY_PREFIX}.${userId || 'guest'}`;

const readFavorites = (userId) => {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(getFavoritesKey(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeFavorites = (userId, favoriteIds) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(getFavoritesKey(userId), JSON.stringify(favoriteIds));
};

export const getFavoriteDocumentIds = (userId) => readFavorites(userId);

export const isFavoriteDocument = (userId, documentId) =>
  readFavorites(userId).includes(documentId);

export const toggleFavoriteDocument = (userId, documentId) => {
  const currentFavorites = readFavorites(userId);
  const nextFavorites = currentFavorites.includes(documentId)
    ? currentFavorites.filter((id) => id !== documentId)
    : [...currentFavorites, documentId];

  writeFavorites(userId, nextFavorites);
  return nextFavorites;
};
