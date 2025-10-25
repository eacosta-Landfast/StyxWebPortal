import client from './client'

const CATEGORIES_PATH = '/categoria/all'

// Simple in-memory cache to avoid repeated network calls during a single app session.
let _cachedCategories = null

export async function fetchCategories(force = false) {
    if (!force && _cachedCategories) return _cachedCategories

    const resp = await client.get(CATEGORIES_PATH)
    // assume resp.data is an array of categories
    const data = resp?.data || []
    _cachedCategories = Array.isArray(data) ? data : []
    return _cachedCategories
}

export function clearCategoriesCache() {
    _cachedCategories = null
}

export default { fetchCategories, clearCategoriesCache }
