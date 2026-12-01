import { useCallback, useEffect, useMemo, useState } from 'react'
import { Alert, Box, Button, CircularProgress, FormControl, InputLabel, MenuItem, Select, Snackbar, Stack, TextField, Typography } from '@mui/material'
import ProductCard from '../components/ProductCard'
import ProductFormDialog from '../components/ProductFormDialog'
import DeleteProductDialog from '../components/DeleteProductDialog'
import api from '../api/axios'
import { categoryName, productFromResponse, productImage, readableError } from '../api/products'
import { useAuth } from '../context/AuthContext'

const normalize = (product) => ({ ...product, category: categoryName(product), image: productImage(product) })

export default function ProductListPage() {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('featured')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const canManage = user?.role === 'admin'

  const loadProducts = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const { data } = await api.get('/products')
      const rows = data.data ?? data
      setProducts(Array.isArray(rows) ? rows.map(normalize) : [])
    } catch (err) { setError(readableError(err)) }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { loadProducts() }, [loadProducts])
  useEffect(() => {
    if (!canManage) return
    let active = true
    Promise.all([api.get('/categories'), api.get('/shops')]).then(([a, b]) => {
      if (active) { setCategories(a.data.data ?? a.data ?? []); setShops((b.data.data ?? b.data ?? []).filter((shop) => user?.role === 'admin' || shop.owner_id === user?.id)) }
    }).catch((err) => { if (active) setFormError(readableError(err)) })
    return () => { active = false }
  }, [canManage, user?.role, user?.id])

  const categoryOptions = ['All', ...new Set(products.map((item) => item.category))]
  const visible = useMemo(() => products.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase()) && (category === 'All' || item.category === category)
  ).sort((a, b) => sort === 'price-low' ? Number(a.price) - Number(b.price) : sort === 'price-high' ? Number(b.price) - Number(a.price) : sort === 'name' ? a.name.localeCompare(b.name) : 0), [products, search, category, sort])

  async function save(values) {
    setSaving(true); setFormError('')
    try {
      const isEditing = editing !== 'new'
      const response = isEditing ? await api.patch(`/products/${editing.id}`, values) : await api.post('/products', values)
      const product = normalize(productFromResponse(response.data))
      setProducts((current) => isEditing ? current.map((item) => item.id === editing.id ? product : item) : [product, ...current])
      setNotice(isEditing ? 'Product updated successfully.' : 'Product created successfully.')
      setEditing(null)
    } catch (err) { setFormError(readableError(err)) }
    finally { setSaving(false) }
  }
  async function addToCart(product) { try { const variant = product.variants?.[0]; if (!variant) { setError('This product has no available variant.'); return } const input=window.prompt(`How many ${product.name} would you like to add?`, '1'); if(input===null)return; const quantity=Number(input); if(!Number.isInteger(quantity)||quantity<1){setError('Enter a whole number greater than zero.');return} await api.post('/cart-items', { product_variant_id: variant.id, quantity }); setNotice(`${quantity} item(s) added to cart.`) } catch (err) { setError(readableError(err)) } }
  async function remove() {
    setError('')
    try {
      await api.delete(`/products/${deleting.id}`)
      setProducts((current) => current.filter((item) => item.id !== deleting.id))
      setNotice('Product deleted successfully.')
      setDeleting(null)
    } catch (err) { setError(readableError(err)); setDeleting(null) }
  }

  return <main className="page-container">
    <section className="catalog-hero" aria-label="A4 Express introduction">
      <Box sx={{ maxWidth: 650 }}>
        <Typography sx={{ textTransform: 'uppercase', letterSpacing: '.2em', fontWeight: 800, fontSize: '.78rem', color: '#f6bb9c', mb: 1.5 }}>Welcome to A4 Express</Typography>
        <Typography component="h1" sx={{ fontSize: { xs: '2.25rem', sm: '3.5rem' }, lineHeight: 1.12, fontWeight: 850, letterSpacing: '-.045em', mb: 1.5 }}>Everyday finds, a universe of choices.</Typography>
        <Typography sx={{ color: '#dedaf3', maxWidth: 480, lineHeight: 1.7 }}>Explore handy essentials, fresh favorites, and things worth bringing home. Find what fits your day.</Typography>
      </Box>
    </section>
    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'start', sm: 'center' }} gap={2} sx={{ mt: 4, mb: 2 }}>
      <Box><Typography variant="h4" component="h2">Shop the collection</Typography><Typography color="text.secondary">{loading ? 'Loading products…' : `${products.length} products to explore`}</Typography></Box>
      {canManage && <Button variant="contained" disabled={!categories.length || !shops.length} onClick={() => { setEditing('new'); setFormError('') }}>Add product</Button>}
    </Stack>
    <Stack className="catalog-toolbar" direction={{ xs: 'column', md: 'row' }} spacing={2}>
      <TextField fullWidth size="small" label="Search products" value={search} onChange={(event) => setSearch(event.target.value)} />
      <FormControl size="small" sx={{ minWidth: 175 }}><InputLabel>Category</InputLabel><Select value={category} label="Category" onChange={(event) => setCategory(event.target.value)}>{categoryOptions.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}</Select></FormControl>
      <FormControl size="small" sx={{ minWidth: 175 }}><InputLabel>Sort by</InputLabel><Select value={sort} label="Sort by" onChange={(event) => setSort(event.target.value)}><MenuItem value="featured">Featured</MenuItem><MenuItem value="name">Name</MenuItem><MenuItem value="price-low">Price: low to high</MenuItem><MenuItem value="price-high">Price: high to low</MenuItem></Select></FormControl>
      <Button variant="outlined" onClick={loadProducts} disabled={loading}>Refresh</Button>
    </Stack>
    {loading && <Stack alignItems="center" sx={{ py: 6 }}><CircularProgress /></Stack>}
    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
    {!loading && !error && visible.length === 0 && <Alert severity="info">No products found. Try another search or category.</Alert>}
    {!loading && <div className="product-grid">{visible.map((product) => <ProductCard key={product.id} product={product} onAddToCart={user?.role !== 'admin' ? addToCart : undefined} canManage={canManage && (user?.role === 'admin' || shops.some((shop) => shop.id === product.shop_id))} onEdit={(item) => { setEditing(item); setFormError('') }} onDelete={setDeleting} />)}</div>}
    <ProductFormDialog open={Boolean(editing)} product={editing === 'new' ? null : editing} categories={categories} shops={shops} onClose={() => setEditing(null)} onSave={save} saving={saving} serverError={formError} />
    <DeleteProductDialog product={deleting} onClose={() => setDeleting(null)} onConfirm={remove} />
    <Snackbar open={Boolean(notice)} autoHideDuration={2500} onClose={() => setNotice('')} message={notice} />
  </main>
}
