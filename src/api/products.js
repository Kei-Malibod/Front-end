export const productFromResponse = (body) => body?.data ?? body
export const categoryName = (product) => product.category?.name || 'Uncategorized'
export const productImage = (product) => product.image || product.images?.[0]?.image_url || '/products/fallback.svg'

export function readableError(error) {
  const fields = error.response?.data?.errors
  if (fields) return Object.values(fields).flat().join(' ')
  if (error.response?.status === 401) return 'Your session has expired. Please sign in again.'
  if (error.response?.status === 403) return 'Only administrators can manage products.'
  if (error.response?.status === 404) return 'Product not found.'
  return error.response?.data?.message || 'Could not reach the API. Start Laravel and MySQL, then try again.'
}
