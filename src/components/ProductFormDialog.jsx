import { useEffect, useState } from 'react'
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from '@mui/material'

const blank = { name: '', slug: '', price: '', stock: '0', category_id: '', shop_id: '', image: '', description: '' }

export default function ProductFormDialog({ open, product, categories, shops, onClose, onSave, saving, serverError }) {
  const [form, setForm] = useState(blank)
  const [errors, setErrors] = useState({})
  useEffect(() => {
    if (!open) return
    setForm(product ? Object.fromEntries(Object.keys(blank).map((key) => [key, String(product[key] ?? blank[key])])) : blank)
    setErrors({})
  }, [open, product])
  const change = (event) => { const { name, value } = event.target; setForm((current) => ({ ...current, [name]: value })); setErrors((current) => ({ ...current, [name]: '' })) }
  function submit(event) {
    event.preventDefault()
    const next = {}
    if (!form.name.trim()) next.name = 'Product name is required.'
    if (!form.slug.trim()) next.slug = 'Slug is required.'
    if (form.price === '' || !Number.isFinite(Number(form.price)) || Number(form.price) < 0) next.price = 'Enter a valid price of zero or more.'
    if (form.stock === '' || !Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) next.stock = 'Stock must be a whole number of zero or more.'
    if (!form.category_id) next.category_id = 'Choose a category.'
    if (!form.shop_id) next.shop_id = 'Choose a shop.'
    setErrors(next)
    if (Object.keys(next).length) return
    onSave({ ...form, name: form.name.trim(), slug: form.slug.trim(), price: Number(form.price), stock: Number(form.stock), category_id: Number(form.category_id), shop_id: Number(form.shop_id), image: form.image.trim() || null, description: form.description.trim() || null })
  }
  return <Dialog open={open} onClose={saving ? undefined : onClose} fullWidth maxWidth="sm"><form onSubmit={submit} noValidate>
    <DialogTitle>{product ? 'Edit Product' : 'Add Product'}</DialogTitle><DialogContent>
      <TextField autoFocus margin="normal" fullWidth label="Product name" name="name" value={form.name} onChange={change} error={Boolean(errors.name)} helperText={errors.name} />
      <TextField margin="normal" fullWidth label="Slug" name="slug" value={form.slug} onChange={change} error={Boolean(errors.slug)} helperText={errors.slug || 'Unique URL name, such as wireless-mouse'} />
      <TextField margin="normal" fullWidth label="Price (PHP)" name="price" type="number" slotProps={{ htmlInput: { min: 0, step: '0.01' } }} value={form.price} onChange={change} error={Boolean(errors.price)} helperText={errors.price} />
      <TextField margin="normal" fullWidth label="Stock" name="stock" type="number" slotProps={{ htmlInput: { min: 0, step: '1' } }} value={form.stock} onChange={change} error={Boolean(errors.stock)} helperText={errors.stock} />
      <TextField select margin="normal" fullWidth label="Category" name="category_id" value={form.category_id} onChange={change} error={Boolean(errors.category_id)} helperText={errors.category_id || (!categories.length ? 'No categories are available.' : '')}>{categories.map((item) => <MenuItem key={item.id} value={String(item.id)}>{item.name}</MenuItem>)}</TextField>
      <TextField select margin="normal" fullWidth label="Shop" name="shop_id" value={form.shop_id} onChange={change} error={Boolean(errors.shop_id)} helperText={errors.shop_id || (!shops.length ? 'No shops are available.' : '')}>{shops.map((item) => <MenuItem key={item.id} value={String(item.id)}>{item.name}</MenuItem>)}</TextField>
      <TextField margin="normal" fullWidth label="Image URL" name="image" value={form.image} onChange={change} />
      <TextField margin="normal" fullWidth multiline minRows={3} label="Description" name="description" value={form.description} onChange={change} />
      {serverError && <Alert severity="error" sx={{ mt: 2 }}>{serverError}</Alert>}
    </DialogContent><DialogActions sx={{ p: 2 }}><Button onClick={onClose} disabled={saving}>Cancel</Button><Button type="submit" variant="contained" disabled={saving}>{saving ? 'Saving…' : product ? 'Update Product' : 'Add Product'}</Button></DialogActions>
  </form></Dialog>
}
