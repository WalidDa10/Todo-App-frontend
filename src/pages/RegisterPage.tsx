import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Target } from "@phosphor-icons/react";
import { useAuth } from "../hooks/useAuth";
import { ApiError } from "../lib/api";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { Input } from "../components/ui/Input";
import { ErrorBanner } from "../components/ui/ErrorBanner";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    setFormError(null);

    const next = { ...errors };
    if (password.length < 8) {
      next.password = "Password must be at least 8 characters.";
    }
    if (password !== confirmPassword) {
      next.confirmPassword = "Passwords do not match.";
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      await register({
        email: email.trim().toLowerCase(),
        password,
        displayName: displayName.trim() || undefined,
      });
      navigate("/", { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldErrors: Record<string, string> = {};
        for (const fe of err.errors ?? []) {
          fieldErrors[fe.path] = fe.message;
        }
        if (Object.keys(fieldErrors).length) {
          setErrors(fieldErrors);
        } else {
          setFormError(err.message);
        }
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Target weight="fill" className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Daily Focus</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Your daily planning and focus companion.
            </p>
          </div>
        </div>

        <form
          onSubmit={submit}
          className="space-y-4 rounded-xl border border-border bg-card p-6 text-card-foreground"
          noValidate
        >
          <h2 className="text-lg font-semibold tracking-tight">Create account</h2>

          {formError && <ErrorBanner message={formError} />}

          <Field label="Name" htmlFor="reg-name" error={errors.displayName} hint="Optional — shown in the sidebar.">
            <Input
              id="reg-name"
              autoComplete="name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Jane Doe"
              invalid={Boolean(errors.displayName)}
            />
          </Field>

          <Field label="Email" htmlFor="reg-email" error={errors.email}>
            <Input
              id="reg-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              invalid={Boolean(errors.email)}
            />
          </Field>

          <Field label="Password" htmlFor="reg-password" error={errors.password} hint="At least 8 characters.">
            <Input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              invalid={Boolean(errors.password)}
            />
          </Field>

          <Field label="Confirm password" htmlFor="reg-confirm" error={errors.confirmPassword}>
            <Input
              id="reg-confirm"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              invalid={Boolean(errors.confirmPassword)}
            />
          </Field>

          <Button type="submit" className="w-full" loading={submitting}>
            Create account
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}