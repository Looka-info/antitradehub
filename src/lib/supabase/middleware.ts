import { decryptSession } from '../session'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  const isAdminRoute = request.nextUrl.pathname.startsWith('/admin');

  if (isAdminRoute) {
    const sessionCookie = request.cookies.get('anti_session');
    const session = sessionCookie ? await decryptSession(sessionCookie.value) : null;

    if (!session) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }
  }

  return NextResponse.next({ request })
}
