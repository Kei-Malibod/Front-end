import { useEffect, useState } from 'react'
import { Alert, Box, Button, Card, CardMedia, Chip, CircularProgress, Stack, Typography } from '@mui/material'
import { Link as RouterLink, useParams } from 'react-router-dom'
import api from '../api/axios'
import { categoryName, productImage, readableError } from '../api/products'

const money = (price) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(Number(price))

export default function ProductDetailsPage() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    api.get(`/products/${id}`).then(({ data }) => {
      const item = data.data ?? data
      if (active) setProduct({ ...item, category: categoryName(item), image: productImage(item) })
    }).catch((err) => { if (active) setError(readableError(err)) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  if (loading) return <main className="page-container"><CircularProgress /></main>
  if (error || !product) return <main className="page-container"><Alert severity="warning">{error || 'Product not found.'}</Alert><Button component={RouterLink} to="/" sx={{ mt: 2 }}>Back to products</Button></main>
  return <main className="page-container">
    <Button component={RouterLink} to="/" sx={{ mb: 2.5 }}>← Back to products</Button>
    <Card sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, overflow: 'hidden', borderRadius: 4 }}>
      <CardMedia component="img" image={product.image} alt={product.name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/products/fallback.svg' }} sx={{ width: '100%', height: { xs: 300, md: 490 }, objectFit: 'cover', bgcolor: '#ebe9f2' }} />
      <Stack spacing={2.4} sx={{ p: { xs: 3, md: 6 }, alignItems: 'flex-start', justifyContent: 'center' }}>
        <Chip label={product.category} variant="outlined" color="primary" />
        <Typography variant="h4" component="h1">{product.name}</Typography>
        <Typography variant="h5" color="primary">{money(product.price)}</Typography>
        <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>{product.description || 'A great find for your everyday needs.'}</Typography>
        {product.stock != null && <Typography variant="body2" sx={{ color: product.stock > 0 ? '#367258' : '#b35050', fontWeight: 700 }}>{product.stock > 0 ? `${product.stock} available` : 'Out of stock'}</Typography>}
        <Box sx={{ pt: 1 }}><Button component={RouterLink} to="/" variant="contained">Continue browsing</Button></Box>
      </Stack>
    </Card>
  </main>
}
