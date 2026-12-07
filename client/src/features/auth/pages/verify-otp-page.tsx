import { useLocation, Navigate } from "react-router"
import { OtpForm } from "@/features/auth/components/otp-form"

export function VerifyOtpPage() {
  const location = useLocation()
  const email = (location.state as { email?: string })?.email

  if (!email) {
    return <Navigate to="/signup" replace />
  }

  return <OtpForm email={email} />
}
