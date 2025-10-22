/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'
import AuthController from '#controllers/auth_controller'

// remove this duplicate dynamic import
// const AuthController = () => import('#controllers/auth_controller')

router.get('/login', [AuthController, 'showLogin'])
router.post('/login', [AuthController, 'login'])
router.post('/logout', [AuthController, 'logout'])

router.get('/', async ({ view }) => {
  return view.render('index', { title: 'Index' })
})

router.get('/home', async ({ view }) => {
  return view.render('home', { title: 'Home' })
})

router.get('/services', async ({ view }) => {
  return view.render('service&product', { title: 'Layanan & Produk' })
})

router.get('/masuk', async ({ view }) => {
  return view.render('login', { title: 'Login' })
})

// replace existing /whislist route with one that passes items with images
router.get('/whislist', async ({ view, session }) => {
  // get wishlist as string[] (safe typed access)
  const wishlist = (session.get('wishlist') ?? []) as string[]

  const imageFor = (name: string) => {
    const map: Record<string, string> = {
      Ruby: 'img/ruby.png',
      Diamond: 'img/diamond.png',
      Gold: 'img/gold.png',
      Silver: 'img/silver.png',
      'TryOut-Expert': 'img/tryout.png',
      'TryOut-Advance': 'img/tryout.png',
      'TryOut-Intermediate': 'img/tryout.png',
      'TryOut-Beginner': 'img/tryout.png',
    }
    return map[name] || 'img/default-product.png'
  }

  const items = wishlist.map((name: string, idx: number) => ({
    id: idx,
    name,
    image: imageFor(name),
  }))

  return view.render('whislist', { items })
})

// add item to wishlist (called by anchors like /add-to-wishlist?product=Ruby)
router.get('/add-to-wishlist', async ({ request, session, response }) => {
  const product = request.input('product') as string | undefined
  if (!product) return response.redirect('/services')

  const wishlist = (session.get('wishlist') ?? []) as string[]
  wishlist.push(product)
  session.put('wishlist', wishlist)

  return response.redirect('/whislist')
})

// remove item from wishlist by index
router.get('/remove-from-wishlist', async ({ request, session, response }) => {
  const id = Number(request.input('id'))
  const wishlist = (session.get('wishlist') ?? []) as string[]

  if (!Number.isNaN(id) && id >= 0 && id < wishlist.length) {
    wishlist.splice(id, 1)
    session.put('wishlist', wishlist)
  }

  return response.redirect('/whislist')
})

router.get('/home1', async ({ view, session, response }) => {
  const user = session.get('user')
  if (!user || user.role !== 'user') return response.redirect('/login')
  return view.render('home')
})

router.get('/seller', async ({ view, session, response }) => {
  // check the same session key where you store the user
  const user = session.get('user')
  if (!user || user.role !== 'seller') return response.redirect('/login')
  return view.render('seller_dashboard')
})

router.get('/profile', async ({ view, session, response }) => {
  const user = session.get('user')
  if (!user) return response.redirect('/login')
  return view.render('profile', { user })
})

router.get('/seller_profile', async ({ view, session, response }) => {
  const user = session.get('user')
  if (!user || user.role !== 'seller') return response.redirect('/login')
  return view.render('seller_profile', { seller: user })
})
