import { Box, Button, Card, CardActions, CardContent, CardMedia, Chip, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'

const money = (price) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(Number(price))

export default function ProductCard({ product, onEdit, onDelete, onAddToCart, canManage = false }) {
  return <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden', transition: 'transform .2s, box-shadow .2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 18px 42px rgba(40,32,93,.12)' } }}>
    <Box sx={{ position: 'relative', overflow: 'hidden' }}><CardMedia component="img" className="product-photo" image={product.image} alt={product.name} onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/products/fallback.svg' }} /><Chip label={product.category || 'Uncategorized'} size="small" sx={{ position: 'absolute', left: 14, top: 14, bgcolor: 'rgba(255,255,255,.96)', color: '#34305e', fontWeight: 700 }} /></Box>
    <CardContent sx={{ flexGrow: 1, px: 2.3, pt: 2.2, pb: 1 }}><Typography variant="h6" component="h2" sx={{ fontSize: '1.07rem', mb: .7 }}>{product.name}</Typography><Typography variant="body2" color="text.secondary" sx={{ minHeight: 42, lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{product.description || 'Discover a new everyday favorite.'}</Typography><Typography variant="h6" sx={{ mt: 1.8, fontWeight: 850, color: '#403286' }}>{money(product.price)}</Typography></CardContent>
    <CardActions sx={{ px: 2.3, pb: 2.2, pt: 0, gap: .5, flexWrap: 'wrap' }}><Button component={RouterLink} to={`/products/${product.id}`} size="small" variant="outlined" sx={{ flexGrow: 1 }}>View details</Button>{onAddToCart && <Button size="small" onClick={() => onAddToCart(product)}>Add to cart</Button>}{canManage && <Stack direction="row" spacing={.4}><Button size="small" onClick={() => onEdit(product)}>Edit</Button><Button size="small" color="error" onClick={() => onDelete(product)}>Delete</Button></Stack>}</CardActions>
  </Card>
}
