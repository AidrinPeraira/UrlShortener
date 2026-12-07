import { useQuery } from "@tanstack/react-query"
import { AuthProvider } from "@url-shortener/shared"
import { Spinner } from "@/components/ui/spinner"
import { getProfile } from "@/features/settings/api"
import { ProfileCard } from "@/features/settings/components/profile-card"
import { ChangePasswordForm } from "@/features/settings/components/change-password-form"

export function SettingsPage() {
  const { data: profile, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: getProfile,
  })

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="size-8" />
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="py-24 text-center text-muted-foreground">
        Failed to load profile
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <ProfileCard profile={profile} />
      {profile.authProvider === AuthProvider.LOCAL && <ChangePasswordForm />}
    </div>
  )
}
