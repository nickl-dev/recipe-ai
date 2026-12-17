import { useRef, useState } from "react";
import { Camera } from "lucide-react";
import { useAppDispatch } from "@/store/hooks";
import { updateUser } from "@/features/auth.slice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DeleteAccount from "@/components/delete-account";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser } from "@/store/hooks";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";

export default function Profile() {
  const user = useUser();
  const dispatch = useAppDispatch();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(user?.name ?? "");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleAvatar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return setError("Image must be under 2MB");

    setError("");
    setUploading(true);
    const body = new FormData();
    body.append("avatar", file);

    const res = await fetch("/api/profile/avatar", {
      method: "POST",
      credentials: "include",
      body
    });
    setUploading(false);
    e.target.value = "";

    if (!res.ok) return setError("Upload failed");
    const { avatar_url } = await res.json();
    dispatch(updateUser({ avatar_url }));
  };

  const handleSave = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name })
    });
    setSaving(false);

    if (!res.ok) return setError("Couldn't save");
    dispatch(updateUser(await res.json()));
  };

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">
          Manage how you appear in the app.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your details</CardTitle>
          <CardDescription>{user.email}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-20 w-20 ring-2 ring-primary/20">
              <AvatarImage
                key={user.avatar_url}
                src={user.avatar_url ?? undefined}
                alt={user.email}
              />
              <AvatarFallback className="bg-primary/10 text-2xl text-primary">
                {(user.name || user.email)[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatar}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
              >
                <Camera size={16} />
                {uploading ? "Uploading..." : "Change photo"}
              </Button>
              <p className="mt-1 text-xs text-muted-foreground">
                JPG or PNG, up to 2MB.
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="Your name"
                maxLength={50}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button
              type="submit"
              className="w-full"
              disabled={saving || name === (user.name ?? "")}
            >
              {saving ? <Spinner /> : "Save changes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <DeleteAccount />
    </div>
  );
}
