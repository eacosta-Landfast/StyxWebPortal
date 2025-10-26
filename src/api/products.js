import client from './client'

// Assumption: API exposes an endpoint to get products for a category.
// If your backend uses a different path, change the URL accordingly.
export async function fetchProductsByCategory(categoryId) {
    if (!categoryId) return []
    // Try a common pattern: /producto/categoria/{id}
    const path = `/producto/categoria/${categoryId}`
    const resp = await client.get(path)
    return resp?.data || []
}

// Fetch all products endpoint
const ALL_PRODUCTS_PATH = '/producto/all'

// Simple in-memory cache for products during the app session
let _cachedProducts = null

export async function fetchAllProducts(force = false) {
    if (!force && _cachedProducts) return _cachedProducts
    const resp = await client.get(ALL_PRODUCTS_PATH)
    const data = resp?.data || []
    _cachedProducts = Array.isArray(data) ? data : []
    return _cachedProducts
}

export function clearProductsCache() {
    _cachedProducts = null
}

// Fetch single product by id
export async function fetchProductById(id) {
    if (!id) return null
    const path = `/producto/search/${id}`
    const resp = await client.get(path)
    return resp?.data ?? null
}

// Fetch product images for a given product id
// In-memory cache for product images: { [productId]: { ts: number, images: [...] } }
const _cachedProductImages = {}

// Persisted cache key in localStorage
const LS_IMAGES_CACHE_KEY = 'product_images_cache_v1'
// TTL in milliseconds (default 5 minutes)
const IMAGE_CACHE_TTL_MS = 5 * 60 * 1000

// Try to hydrate in-memory cache from localStorage on module load
try {
    const raw = localStorage.getItem(LS_IMAGES_CACHE_KEY)
    if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed && typeof parsed === 'object') {
            Object.keys(parsed).forEach((k) => {
                const entry = parsed[k]
                if (entry && Array.isArray(entry.images) && typeof entry.ts === 'number') {
                    _cachedProductImages[k] = { ts: entry.ts, images: entry.images }
                }
            })
        }
    }
} catch {
    // ignore localStorage parse errors
}

function persistImagesCacheToLS() {
    try {
        const toStore = {}
        Object.keys(_cachedProductImages).forEach((k) => {
            toStore[k] = { ts: _cachedProductImages[k].ts, images: _cachedProductImages[k].images }
        })
        localStorage.setItem(LS_IMAGES_CACHE_KEY, JSON.stringify(toStore))
    } catch {
        // ignore storage errors
        console.debug && console.debug('persistImagesCacheToLS: localStorage write failed')
    }
}

export async function fetchProductImages(productId, force = false) {
    if (!productId) return []

    const now = Date.now()

    // Check in-memory cache
    const mem = _cachedProductImages[productId]
    if (!force && mem && (now - mem.ts) < IMAGE_CACHE_TTL_MS) {
        return mem.images
    }

    // Check localStorage cache as fallback
    try {
        const raw = localStorage.getItem(LS_IMAGES_CACHE_KEY)
        if (!force && raw) {
            const parsed = JSON.parse(raw)
            const entry = parsed && parsed[productId]
            if (entry && Array.isArray(entry.images) && (now - entry.ts) < IMAGE_CACHE_TTL_MS) {
                // hydrate memory and return
                _cachedProductImages[productId] = { ts: entry.ts, images: entry.images }
                return entry.images
            }
        }
    } catch {
        // ignore
        console.debug && console.debug('fetchProductImages: localStorage read/parse failed')
    }

    // Fetch from API
    const path = `/producto-imagen/search/${productId}`
    const resp = await client.get(path)
    const imgs = resp?.data || []
    const imagesArray = Array.isArray(imgs) ? imgs : []
    _cachedProductImages[productId] = { ts: now, images: imagesArray }
    // persist
    persistImagesCacheToLS()
    return imagesArray
}

/**
 * Clear images cache. If `productId` is provided, clears only that entry,
 * otherwise clears all cached images (including localStorage).
 */
export function clearProductImagesCache(productId) {
    if (productId) {
        delete _cachedProductImages[productId]
        try {
            const raw = localStorage.getItem(LS_IMAGES_CACHE_KEY)
            if (raw) {
                const parsed = JSON.parse(raw) || {}
                delete parsed[productId]
                localStorage.setItem(LS_IMAGES_CACHE_KEY, JSON.stringify(parsed))
            }
        } catch {
            console.debug && console.debug('clearProductImagesCache: failed to update localStorage for product', productId)
        }
    } else {
        Object.keys(_cachedProductImages).forEach((k) => delete _cachedProductImages[k])
        try { localStorage.removeItem(LS_IMAGES_CACHE_KEY) } catch { console.debug && console.debug('clearProductImagesCache: failed to remove localStorage key') }
    }
}

export default { fetchProductsByCategory, fetchAllProducts, clearProductsCache, fetchProductById, fetchProductImages }
