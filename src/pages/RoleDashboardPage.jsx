import { useCallback, useEffect, useState } from 'react'
import { Alert, Box, Button, Card, CardContent, CircularProgress, Grid, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import api from '../api/axios'
import { readableError } from '../api/products'
import { useAuth } from '../context/AuthContext'

const money = (value) => `â‚±${Number(value || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`

function Stat({ label, value }) { return <Card><CardContent><Typography color="text.secondary" variant="body2">{label}</Typography><Typography variant="h5" sx={{ mt: 1 }}>{value}</Typography></CardContent></Card> }

function AdminPanel() {
  const [data, setData] = useState(null); const [accounts, setAccounts] = useState([]); const [error, setError] = useState(''); const [notice, setNotice] = useState('')
  const load = useCallback(async () => { try { const [dashboard, users] = await Promise.all([api.get('/dashboard/admin'), api.get('/admin/accounts')]); setData(dashboard.data); setAccounts(users.data.data ?? users.data ?? []) } catch (err) { setError(readableError(err)) } }, [])
  useEffect(() => { load() }, [load])
  async function updateAccount(user) { try { const name=window.prompt('Name:',user.name); if(name===null)return; const email=window.prompt('Email:',user.email); if(email===null)return; const role=window.prompt('Role (buyer or admin):',user.role); if(!['buyer','admin'].includes(role)){setError('Choose buyer or admin.');return} const password=window.prompt('New password (leave blank to keep current):',''); if(password===null)return; const payload={name,email,role}; if(password)payload.password=password; await api.patch(`/admin/accounts/${user.id}`,payload); setNotice('Account updated.'); load() } catch(err){setError(readableError(err))} }
  async function removeAccount(user) { if (!window.confirm(`Remove ${user.name}'s account?`)) return; try { await api.delete(`/admin/accounts/${user.id}`); setNotice('Account removed.'); load() } catch (err) { setError(readableError(err)) } }
  if (!data) return <Stack alignItems="center" sx={{ py: 8 }}><CircularProgress /></Stack>
  return <><Typography variant="h4" component="h1">Admin control center</Typography><Typography color="text.secondary" sx={{ mb: 3 }}>Manage the marketplace, accounts, products, and platform health.</Typography><Grid container spacing={2} sx={{ mb: 3 }}>{[['Users',data.users],['Products',data.products],['Orders',data.orders],['Sales',money(data.sales)],['Average rating',data.average_rating ? `${data.average_rating}/5` : 'No ratings']].map(([label,value]) => <Grid key={label} size={{ xs: 12, sm: 6, md: 2.4 }}><Stat label={label} value={value} /></Grid>)}</Grid><Card><CardContent><Typography variant="h6" sx={{ mb: 2 }}>Account management</Typography><Table size="small"><TableHead><TableRow><TableCell>Name</TableCell><TableCell>Email</TableCell><TableCell>Role</TableCell><TableCell>Actions</TableCell></TableRow></TableHead><TableBody>{accounts.map((user) => <TableRow key={user.id}><TableCell>{user.name}</TableCell><TableCell>{user.email}</TableCell><TableCell>{user.role}</TableCell><TableCell><Button size="small" onClick={() => updateAccount(user)}>Edit account</Button><Button size="small" color="error" onClick={() => removeAccount(user)}>Remove</Button></TableCell></TableRow>)}</TableBody></Table></CardContent></Card><Card sx={{mt:2}}><CardContent><Typography variant="h6" sx={{mb:2}}>Order management</Typography><Table size="small"><TableHead><TableRow><TableCell>Order</TableCell><TableCell>Customer</TableCell><TableCell>Total</TableCell><TableCell>Status</TableCell><TableCell>Action</TableCell></TableRow></TableHead><TableBody>{(data.recent_orders || []).map((order)=><TableRow key={order.id}><TableCell>{order.order_number}</TableCell><TableCell>{order.user?.name}</TableCell><TableCell>{money(order.grand_total)}</TableCell><TableCell>{order.status}</TableCell><TableCell><Button size="small" color="error" disabled={order.status!=='pending'} onClick={async()=>{if(!window.confirm('Cancel this order?'))return;try{await api.patch(`/orders/${order.id}`,{status:'cancelled'});setNotice('Order cancelled.');load()}catch(err){setError(readableError(err))}}}>Cancel</Button></TableCell></TableRow>)}</TableBody></Table></CardContent></Card><Stack direction="row" spacing={1} sx={{ mt: 2 }}><Button component={RouterLink} to="/products/manage" variant="contained">Manage products</Button><Button onClick={load}>Refresh dashboard</Button></Stack>{notice && <Alert sx={{ mt: 2 }} severity="success">{notice}</Alert>}{error && <Alert sx={{ mt: 2 }} severity="error">{error}</Alert>}</>
}

function CustomerPanel() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [address, setAddress] = useState({ recipient_name: '', phone: '', address_line: '', barangay: '', city: '', province: '', postal_code: '', label: 'Home' })
  const [review, setReview] = useState({ product_id: '', order_item_id: '', rating: 5, comment: '' })
  const load = useCallback(() => api.get('/dashboard/customer').then((r) => setData(r.data)).catch((e) => setError(readableError(e))), [])
  useEffect(() => { load() }, [load])
  if (!data) return <Stack alignItems="center" sx={{ py: 8 }}>{error ? <Alert severity="error">{error}</Alert> : <CircularProgress />}</Stack>
  async function removeCartItem(id) { try { await api.delete(`/cart-items/${id}`); setNotice('Item removed from cart.'); load() } catch (e) { setError(readableError(e)) } }
  async function reduceCartItem(item) {
    const raw = window.prompt('How many items should be removed?', '1')
    if (raw === null) return
    const amount = Number(raw)
    if (!Number.isInteger(amount) || amount < 1 || amount > item.quantity) { setError('Enter a whole number up to the quantity in your cart.'); return }
    try {
      const remaining = item.quantity - amount
      if (remaining === 0) await api.delete('/cart-items/' + item.id)
      else await api.patch('/cart-items/' + item.id, { quantity: remaining })
      setNotice(amount + ' item(s) removed.')
      load()
    } catch (e) { setError(readableError(e)) }
  }
  async function cancelOrder(order) {
    if (!window.confirm('Cancel order ' + order.order_number + '?')) return
    try { await api.patch('/orders/' + order.id, { status: 'cancelled' }); setNotice('Order cancelled.'); load() }
    catch (e) { setError(readableError(e)) }
  }
  async function checkout() {
    try {
      if (!address.recipient_name || !address.phone || !address.address_line || !address.city || !address.province || !address.postal_code) { setError('Complete the delivery address before checkout.'); return }
      const saved = await api.post('/addresses', address)
      await api.post('/checkout', { address_id: saved.data.data?.id ?? saved.data.id, payment_method: 'cod' })
      setNotice('Address saved and order placed successfully.'); setAddress({ recipient_name: '', phone: '', address_line: '', barangay: '', city: '', province: '', postal_code: '', label: 'Home' }); load()
    } catch (e) { setError(readableError(e)) }
  }
  async function submitReview(event) { event.preventDefault(); try { await api.post('/reviews', review); setNotice('Review added.'); setReview({ product_id: '', order_item_id: '', rating: 5, comment: '' }); load() } catch (e) { setError(readableError(e)) } }
  return <>
    <Typography variant="h4" component="h1">Your shopping space</Typography><Typography color="text.secondary" sx={{ mb: 3 }}>Manage your cart, delivery details, orders, and product feedback.</Typography>
    <Grid container spacing={2} sx={{ mb: 3 }}><Grid size={{ xs: 12, sm: 4 }}><Stat label="Cart items" value={data.cart.length} /></Grid><Grid size={{ xs: 12, sm: 4 }}><Stat label="Orders" value={data.orders.length} /></Grid><Grid size={{ xs: 12, sm: 4 }}><Stat label="Your reviews" value={data.reviews.length} /></Grid></Grid>
    <Card sx={{ mb: 2 }}><CardContent><Typography variant="h6">My cart</Typography>{data.cart.length ? data.cart.map((item) => <Stack key={item.id} direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" sx={{ py: 1.2, gap: 1, borderBottom: '1px solid #eee' }}><Typography>{item.product?.name || 'Product'} × {item.quantity}</Typography><Stack direction="row" alignItems="center" spacing={1}><Typography>{item.variant ? money(item.variant.price) : ''}</Typography><Button size="small" onClick={() => reduceCartItem(item)}>Remove some</Button><Button size="small" color="error" onClick={() => removeCartItem(item.id)}>Remove all</Button></Stack></Stack>) : <Typography color="text.secondary" sx={{ mt: 1 }}>Your cart is empty.</Typography>}<Button component={RouterLink} to="/" variant="outlined" sx={{ mt: 2 }}>Continue shopping</Button></CardContent></Card>
    <Card sx={{ mb: 2 }}><CardContent><Typography variant="h6">Delivery address</Typography><Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>Enter your address below. It will be saved to your account and used for checkout.</Typography><Stack spacing={1.5}><TextField label="Recipient name" value={address.recipient_name} onChange={(e) => setAddress({ ...address, recipient_name: e.target.value })} required /><TextField label="Phone number" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} required /><TextField label="Address line" value={address.address_line} onChange={(e) => setAddress({ ...address, address_line: e.target.value })} required /><Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}><TextField fullWidth label="Barangay" value={address.barangay} onChange={(e) => setAddress({ ...address, barangay: e.target.value })} /><TextField fullWidth label="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} required /></Stack><Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}><TextField fullWidth label="Province" value={address.province} onChange={(e) => setAddress({ ...address, province: e.target.value })} required /><TextField fullWidth label="Postal code" value={address.postal_code} onChange={(e) => setAddress({ ...address, postal_code: e.target.value })} required /></Stack><Button variant="contained" onClick={checkout} disabled={!data.cart.length}>Save address and checkout with COD</Button></Stack></CardContent></Card>
    <Card sx={{ mb: 2 }}><CardContent><Typography variant="h6">Rate a purchased product</Typography><Stack component="form" onSubmit={submitReview} spacing={1.5} sx={{ mt: 2 }}><TextField label="Product ID" required value={review.product_id} onChange={(e) => setReview({ ...review, product_id: e.target.value })} /><TextField label="Order item ID" required value={review.order_item_id} onChange={(e) => setReview({ ...review, order_item_id: e.target.value })} /><TextField label="Rating (1â€“5)" type="number" required value={review.rating} onChange={(e) => setReview({ ...review, rating: e.target.value })} /><TextField label="Comment" multiline value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} /><Button type="submit" variant="contained">Submit rating</Button></Stack></CardContent></Card>
    <Card><CardContent><Typography variant="h6">Recent orders</Typography>{data.orders.length ? data.orders.map((order) => <Box key={order.id} sx={{ py: 1 }}><Typography fontWeight={700}>{order.order_number}</Typography><Typography color="text.secondary">{order.status} · {money(order.grand_total)}</Typography>{order.status === "pending" && <Button size="small" color="error" onClick={() => cancelOrder(order)}>Cancel order</Button>}</Box>) : <Typography color="text.secondary" sx={{ mt: 1 }}>No orders yet.</Typography>}</CardContent></Card>
    {notice && <Alert sx={{ mt: 2 }} severity="success">{notice}</Alert>}{error && <Alert sx={{ mt: 2 }} severity="error">{error}</Alert>}
  </>
}

export default function RoleDashboardPage() { const { user } = useAuth(); return <main className="page-container">{user?.role === 'admin' ? <AdminPanel /> : <CustomerPanel />}</main> }

