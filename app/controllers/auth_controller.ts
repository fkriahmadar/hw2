import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export default class AuthController {
  private users = [
    { username: 'user', email: 'user@example.com', password: '12345', role: 'user' },
    { username: 'seller', email: 'seller@example.com', password: '12345', role: 'seller' },
  ]

  public async showLogin({ view }: HttpContextContract) {
    return view.render('login')
  }

  public async login({ request, session, response }: HttpContextContract) {
    const { email, password, username } = request.only(['email', 'password', 'username'])
    const found = this.users.find(
      (u) => u.email === email && u.password === password
    )

    if (!found) {
      session.flash({ error: 'Email atau password salah' })
      return response.redirect('/login')
    }

    // prefer the username sent in the form; fall back to stored username
    const sessionUser = { ...found, username: (username && username.trim()) || found.username }

    session.put('user', sessionUser)

    // redirect to the route you defined in routes.ts
    if (sessionUser.role === 'seller') return response.redirect('/seller')
    return response.redirect('/home')
  }

  public async logout({ session, response }: HttpContextContract) {
    session.forget('user')
    return response.redirect('/login')
  }
}
