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
// In-memory cache for product images: { [productId]: imagesArray }
const _cachedProductImages = {}

export async function fetchProductImages(productId, force = false) {
    if (!productId) return []
    if (!force && _cachedProductImages[productId]) return _cachedProductImages[productId]
    const path = `/producto-imagen/search/${productId}`
    const resp = await client.get(path)
    // Expect an array of image objects or urls
    const imgs = resp?.data || []
    _cachedProductImages[productId] = Array.isArray(imgs) ? imgs : []
    return _cachedProductImages[productId]
}

/**
 * Clear images cache. If `productId` is provided, clears only that entry,
 * otherwise clears all cached images.
 */
export function clearProductImagesCache(productId) {
    if (productId) {
        delete _cachedProductImages[productId]
    } else {
        Object.keys(_cachedProductImages).forEach((k) => delete _cachedProductImages[k])
    }
}

export default { fetchProductsByCategory, fetchAllProducts, clearProductsCache, fetchProductById, fetchProductImages }
