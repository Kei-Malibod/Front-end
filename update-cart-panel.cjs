const fs = require('fs')
const file = 'src/pages/RoleDashboardPage.jsx'
let text = fs.readFileSync(file, 'utf8')
const before = '  async function checkout() {'
const after = `  async function reduceCartItem(item) {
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
  async function checkout() {`
if (!text.includes(before)) throw new Error('Checkout function not found')
text = text.replace(before, after)
text = text.replace('<Button size="small" color="error" onClick={() => removeCartItem(item.id)}>Remove</Button>', '<Button size="small" onClick={() => reduceCartItem(item)}>Remove some</Button><Button size="small" color="error" onClick={() => removeCartItem(item.id)}>Remove all</Button>')
text = text.replace('<Typography color="text.secondary">{order.status} · {money(order.grand_total)}</Typography></Box>', '<Typography color="text.secondary">{order.status} · {money(order.grand_total)}</Typography>{order.status === "pending" && <Button size="small" color="error" onClick={() => cancelOrder(order)}>Cancel order</Button>}</Box>')
fs.writeFileSync(file, text)
