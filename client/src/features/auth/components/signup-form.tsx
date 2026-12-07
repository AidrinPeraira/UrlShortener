import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { signupSchema, type SignupInput } from "@url-shortener/shared"
import { useMutation } from "@tanstack/react-query"
import { useNavigate, Link } from "react-router"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { signup } from "@/features/auth/api"

export function SignupForm() {
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
  })

  const mutation = useMutation({
    mutationFn: signup,
    onSuccess: () => {
      toast.success("Account created! Check your email for the OTP.")
      navigate("/verify-otp", { state: { email: getValues("email") } })
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message ?? "Signup failed")
    },
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create account</CardTitle>
        <CardDescription>Sign up to start shortening URLs</CardDescription>
      </CardHeader>
      <form className="contents" onSubmit={handleSubmit((d) => mutation.mutate(d))}>
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!errors.name || undefined}>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input
                id="name"
                placeholder="Your name"
                aria-invalid={!!errors.name}
                {...register("name")}
              />
              <FieldError>{errors.name?.message}</FieldError>
            </Field>
            <Field data-invalid={!!errors.email || undefined}>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                aria-invalid={!!errors.email}
                {...register("email")}
              />
              <FieldError>{errors.email?.message}</FieldError>
            </Field>
            <Field data-invalid={!!errors.password || undefined}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Input
                id="password"
                type="password"
                aria-invalid={!!errors.password}
                {...register("password")}
              />
              <FieldError>{errors.password?.message}</FieldError>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button
            type="submit"
            className="w-full"
            disabled={mutation.isPending}
          >
            {mutation.isPending && <Spinner data-icon="inline-start" />}
            {mutation.isPending ? "Creating account..." : "Sign up"}
          </Button>
          <Link
            to="/login"
            className="text-sm text-muted-foreground hover:underline"
          >
            Already have an account? Log in
          </Link>
        </CardFooter>
      </form>
    </Card>
  )
}
