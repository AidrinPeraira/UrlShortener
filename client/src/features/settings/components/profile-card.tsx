import type { ProfileOutput } from "@url-shortener/shared"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export function ProfileCard({ profile }: { profile: ProfileOutput }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>Your account information</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Name</span>
          <span className="font-medium">{profile.name}</span>
        </div>
        <Separator />
        <div className="flex justify-between">
          <span className="text-muted-foreground">Email</span>
          <span className="font-medium">{profile.email}</span>
        </div>
        <Separator />
        <div className="flex justify-between">
          <span className="text-muted-foreground">Auth provider</span>
          <Badge variant="secondary">{profile.authProvider}</Badge>
        </div>
        <Separator />
        <div className="flex justify-between">
          <span className="text-muted-foreground">Account status</span>
          <Badge
            variant={
              profile.accountStatus === "active" ? "default" : "secondary"
            }
          >
            {profile.accountStatus}
          </Badge>
        </div>
        <Separator />
        <div className="flex justify-between">
          <span className="text-muted-foreground">Member since</span>
          <span className="font-medium">
            {new Date(profile.createdAt).toLocaleDateString()}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
