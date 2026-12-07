import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { verifyOtpSchema, type VerifyOtpInput } from "@url-shortener/shared"
import { useMutation } from "@tanstack/react-query"
import { useNavigate } from "react-router"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { verifyOtp, resendOtp } from "@/features/auth/api"

export function OtpForm({ email }: { email: string }) {
  const navigate = useNavigate()

  const { control, handleSubmit, formState: { errors } } = useForm<VerifyOtpInput>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: { email, otp: "" },
  })

  const verifyMutation = useMutation({
    mutationFn: verifyOtp,
    onSuccess: () => {
      toast.success("Email verified! You can now log in.")
      navigate("/login")
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Verification failed")
    },
  })

  const resendMutation = useMutation({
    mutationFn: () => resendOtp({ email }),
    onSuccess: (msg) => toast.success(msg),
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Could not resend OTP")
    },
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Verify your email</CardTitle>
        <CardDescription>
          Enter the 6-digit code sent to {email}
        </CardDescription>
      </CardHeader>
      <form className="contents" onSubmit={handleSubmit((d) => verifyMutation.mutate(d))}>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!errors.otp || undefined}>
              <FieldLabel>Verification code</FieldLabel>
              <Controller
                control={control}
                name="otp"
                render={({ field }) => (
                  <InputOTP
                    maxLength={6}
                    value={field.value}
                    onChange={field.onChange}
                    aria-invalid={!!errors.otp}
                  >
                    <InputOTPGroup>
                      {Array.from({ length: 6 }, (_, i) => (
                        <InputOTPSlot key={i} index={i} />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                )}
              />
              <FieldError>{errors.otp?.message}</FieldError>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button
            type="submit"
            className="w-full"
            disabled={verifyMutation.isPending}
          >
            {verifyMutation.isPending && <Spinner data-icon="inline-start" />}
            {verifyMutation.isPending ? "Verifying..." : "Verify"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="w-full"
            disabled={resendMutation.isPending}
            onClick={() => resendMutation.mutate()}
          >
            {resendMutation.isPending ? "Sending..." : "Resend code"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
