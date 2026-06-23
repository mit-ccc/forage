/**
 * Gets the authentication token from localStorage.
 * Validates that the token is not null/undefined string literals.
 *
 * @returns {string|null} Valid token or null
 */
const getToken = (): string | null => {
  const token = localStorage.getItem("token");
  return token && token !== "null" && token !== "undefined" ? token : null;
};

/**
 * Sets the authentication token in localStorage.
 *
 * @param {string} token - Authentication token to store
 */
const setToken = (token: string) => {
  if (token) {
    localStorage.setItem("token", token);
  } else {
    console.warn("Attempted to set invalid token");
  }
};

/**
 * Removes the authentication token from localStorage.
 */
const clearToken = () => {
  localStorage.removeItem("token");
};

/**
 * Gets user-specific data from localStorage.
 * Automatically parses JSON and handles errors.
 *
 * @param {string} username - Username for namespacing
 * @param {string} key - Data key
 * @returns {any|null} Parsed data or null if not found/invalid
 */
const getUserData = (username: string, key: string): unknown => {
  try {
    const storageKey = `${key}_${username}`;
    const data = localStorage.getItem(storageKey);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error(`Failed to get user data for ${key}:`, error);
    return null;
  }
};

/**
 * Sets user-specific data in localStorage.
 * Automatically stringifies JSON.
 *
 * @param {string} username - Username for namespacing
 * @param {string} key - Data key
 * @param {any} value - Data to store
 * @returns {boolean} Success status
 */
const setUserData = (username: string, key: string, value: unknown): boolean => {
  try {
    const storageKey = `${key}_${username}`;
    localStorage.setItem(storageKey, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Failed to set user data for ${key}:`, error);
    return false;
  }
};

/**
 * Removes user-specific data from localStorage.
 *
 * @param {string} username - Username for namespacing
 * @param {string} key - Data key
 */
const clearUserData = (username: string, key: string) => {
  const storageKey = `${key}_${username}`;
  localStorage.removeItem(storageKey);
};

/**
 * Gets a generic item from localStorage with JSON parsing.
 *
 * @param {string} key - Storage key
 * @param {any} defaultValue - Default value if not found
 * @returns {any} Parsed value or default
 */
const getItem = (key: string, defaultValue: unknown = null): unknown => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Failed to get item ${key}:`, error);
    return defaultValue;
  }
};

/**
 * Sets a generic item in localStorage with JSON stringification.
 *
 * @param {string} key - Storage key
 * @param {any} value - Value to store
 * @returns {boolean} Success status
 */
const setItem = (key: string, value: unknown): boolean => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Failed to set item ${key}:`, error);
    return false;
  }
};

/**
 * Removes an item from localStorage.
 *
 * @param {string} key - Storage key
 */
const removeItem = (key: string) => {
  localStorage.removeItem(key);
};

/**
 * Clears all localStorage data (use with caution).
 */
const clearAll = () => {
  localStorage.clear();
};

const storage = {
  // Token management
  getToken,
  setToken,
  clearToken,

  // User-specific data management
  getUserData,
  setUserData,
  clearUserData,

  // Generic storage
  getItem,
  setItem,
  removeItem,
  clearAll,
};

export { storage };
