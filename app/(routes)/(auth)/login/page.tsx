import { LoginView } from "@/app/(routes)/(auth)/login/_components/Login-View"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: { absolute: "Iniciar sesión | CMS Automotores Inka" },
  robots: { index: false, follow: false },
}

export default function LoginPage() {
  return <LoginView />
}
