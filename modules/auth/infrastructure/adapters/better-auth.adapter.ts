import {
  type IAuthPort,
  type SignUpInput,
} from "@/modules/auth/application/ports/auth.port"
import {
  CredencialesInvalidasError,
  UsuarioYaExisteError,
} from "@/modules/auth/domain/auth.errors"
import { auth } from "@/shared/infrastructure/auth/better-auth.config"

export class BetterAuthAdapter implements IAuthPort {
  async signIn(email: string, password: string) {
    try {
      const result = await auth.api.signInEmail({ body: { email, password } })
      return { usuarioId: result.user.id, token: result.token }
    } catch (_err) {
      throw new CredencialesInvalidasError()
    }
  }

  async signUp({ email, name, password }: SignUpInput) {
    try {
      const result = await auth.api.signUpEmail({
        body: { email, password, name },
      })
      return {
        usuarioId: result.user.id,
        token: result.token,
      }
    } catch (_err) {
      throw new UsuarioYaExisteError(email)
    }
  }

  async signOut(headers: Headers): Promise<void> {
    await auth.api.signOut({ headers })
  }

  async getSesion(headers: Headers) {
    const result = await auth.api.getSession({ headers })
    if (!result) return null
    return {
      usuarioId: result.user.id,
      expiraEn: new Date(result.session.expiresAt),
    }
  }

  async revocarSesiones(usuarioId: string): Promise<void> {
    const ctx = await auth.$context
    await ctx.internalAdapter.deleteUserSessions(usuarioId)
  }
}
