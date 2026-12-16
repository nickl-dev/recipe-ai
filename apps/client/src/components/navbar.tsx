import { Link } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/features/auth.slice";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ModeToggle } from "./mode-toggle";
import { Skeleton } from "@/components/ui/skeleton";

export default function Navbar() {
  const { user, ready } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  const handleLogout = async () => {
    dispatch(logout());
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <Link
          to="/dashboard"
          className="flex items-center gap-2 text-lg font-semibold tracking-tight"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Scale size={18} />
          </span>
          Weighty
        </Link>

        <div className="flex">
          {!ready && (
            <div className="flex items-center gap-3">
              <Skeleton className="hidden h-4 w-32 sm:block" />
              <Skeleton className="h-9 w-9 rounded-full" />
            </div>
          )}
          {user && (
            <div className="flex items-center gap-3">
              <Link to="/profile" className="flex items-center gap-3">
                <span className="hidden text-sm text-muted-foreground sm:block">
                  Hi, {user.name || user.email}!
                </span>
                <Avatar className="h-9 w-9 ring-2">
                  <AvatarImage
                    key={user.avatar_url}
                    src={user.avatar_url ?? undefined}
                    alt={user.email}
                  />
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {user.email[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut size={16} />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          )}

          <ModeToggle />
        </div>
      </nav>
    </header>
  );
}
