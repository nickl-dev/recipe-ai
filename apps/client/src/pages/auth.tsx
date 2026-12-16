import { useState } from "react";
import { Navigate } from "react-router-dom";
import { Utensils } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { login, register, clearError } from "@/features/auth.slice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import {
  PasswordRequirements,
  isValidPassword
} from "@/components/password-requirements";

function Background() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-background"
    >
      <div className="absolute -left-32 -top-32 size-96 rounded-full bg-primary/15 blur-3xl" />
      <div className="absolute -bottom-32 -right-32 size-96 rounded-full bg-accent blur-3xl" />

      <svg className="absolute inset-0 h-full w-full text-primary/20">
        <defs>
          <pattern
            id="food"
            width="160"
            height="160"
            patternUnits="userSpaceOnUse"
          >
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* tomato */}
              <g transform="rotate(-15 40 44)">
                <circle cx="40" cy="44" r="14" />
                <path d="M40 30q-6-6-12-2M40 30q6-6 12-2M40 30v-6" />
              </g>
              {/* basil leaf */}
              <g transform="rotate(20 120 38)">
                <path d="M120 56C104 46 104 26 120 20C136 26 136 46 120 56ZM120 56V28" />
              </g>
              {/* mushroom */}
              <g transform="rotate(10 40 124)">
                <path d="M26 124a14 12 0 0 1 28 0ZM36 124v10h8v-10" />
              </g>
              {/* lemon slice */}
              <g>
                <circle cx="120" cy="120" r="14" />
                <circle cx="120" cy="120" r="10" />
                <path d="M120 110v20M111.3 115l17.4 10M111.3 125l17.4-10" />
              </g>
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#food)" />
      </svg>

      {/* fade pattern behind the card */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--background)_0%,transparent_65%)]" />
    </div>
  );
}

export default function Auth() {
  const { loading, error, user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const isRegister = mode === "register";
  const canSubmit =
    email && password && (!isRegister || isValidPassword(password));

  if (user) return <Navigate to="/dashboard" replace />;

  function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();
    dispatch((isRegister ? register : login)({ email, password }));
  }

  function toggle() {
    setMode(isRegister ? "login" : "register");
    dispatch(clearError());
  }

  if (!user)
    return (
      <div className="isolate flex min-h-[calc(100vh-10rem)] items-center justify-center">
        <Background />
        <Card className="w-full max-w-sm bg-card/80 backdrop-blur">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Utensils size={20} />
            </div>
            <CardTitle className="text-2xl">
              {isRegister ? "Create your account" : "Welcome back"}
            </CardTitle>
            <CardDescription>
              {isRegister
                ? "Save your favorite recipes and find them again anytime."
                : "Log in to see your saved recipes."}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {isRegister && <PasswordRequirements password={password} />}
              {error && (
                <p className="text-sm text-destructive text-center">{error}</p>
              )}

              <Button
                type="submit"
                disabled={!canSubmit || loading}
                className="w-full"
              >
                {loading ? <Spinner /> : isRegister ? "Sign up" : "Log in"}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              {isRegister
                ? "Already have an account?"
                : "Don't have an account?"}{" "}
              <button
                type="button"
                onClick={toggle}
                className="font-medium text-primary hover:underline cursor-pointer"
              >
                {isRegister ? "Log in" : "Register"}
              </button>
            </p>
          </CardContent>
        </Card>
      </div>
    );

  if (user) return <Navigate to="/dashboard" replace />;
}
