import axios from "axios"

function getBaseURL(): string {
  const baseURL = process.env.NEXT_PUBLIC_API_URL
  if (!baseURL) {
    throw new Error(
      "Variable de entorno requerida: NEXT_PUBLIC_API_URL (debe ser una URL absoluta, ej. http://localhost:3000/api)"
    )
  }
  return baseURL
}

export const httpClient = axios.create({
  timeout: 10_000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
})

httpClient.interceptors.request.use((config) => {
  if (!config.baseURL) config.baseURL = getBaseURL()
  return config
})

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status

    // En el propio login un 401 es «credenciales inválidas»: recargar borraría el aviso.
    const isLogin = error.config?.url === "/auth/login"

    if (status === 401 && !isLogin && typeof window !== "undefined") {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- recarga completa a /login a propósito: limpia el estado del cliente al expirar la sesión
      window.location.href = "/login"
    }

    if (status === 500) {
      console.error("[API Error 500]", error.response?.data)
    }

    return Promise.reject(error)
  }
)
