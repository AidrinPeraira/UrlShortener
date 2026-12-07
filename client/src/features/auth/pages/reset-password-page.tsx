import { useSearchParams, Navigate } from "react-router"
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form"

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get("token")

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return <ResetPasswordForm token={token} />
}
