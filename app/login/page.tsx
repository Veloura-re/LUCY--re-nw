"use client";

import { useState, Suspense } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Loader2, AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Turnstile } from '@marsidev/react-turnstile';
import posthog from 'posthog-js';

function GoogleLogo() {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z" />
            <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
        </svg>
    );
}

function LoginContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const errorParam = searchParams.get('error');
    const resetParam = searchParams.get('reset');
    const registeredParam = searchParams.get('registered');
    const supabase = createClient();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [error, setError] = useState<string | null>(errorParam);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!turnstileToken) {
            setError("Security check in progress. Please wait a moment and try again.");
            return;
        }

        setIsLoading(true);
        setError(null);

        let destination = "/dashboard";
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, turnstileToken, acceptedTerms: agreedToTerms })
            });

            const data = (await res.json()) as { error?: string; userId?: string; otpRequired?: boolean; redirectUrl?: string };
            if (data.redirectUrl) destination = data.redirectUrl;

            if (res.ok && data.otpRequired) {
                // Password accepted; the emailed code is the second step.
                router.push('/login/verify');
                return;
            }

            if (!res.ok || !data.userId) {
                setError(data.error || "Could not sign in. Check your details and try again.");
                setIsLoading(false);
                return;
            }

            if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
                posthog.identify(data.userId);
                posthog.capture('user_logged_in');
            }
        } catch (e: any) {
            setError("Could not sign in right now. Please try again.");
            setIsLoading(false);
            return;
        }

        // The login API has just set HttpOnly auth/device cookies. A full navigation waits for
        // the response to commit those cookies before the protected dashboard request begins.
        window.location.assign(destination);
    };

    const handleGoogle = async () => {
        setError(null);
        // Always use the configured production origin for the OAuth allow-list. The apex domain
        // redirects to www.5-cn.net, so window.location.origin can otherwise produce a callback
        // Supabase has not allow-listed and cause it to fall back to the application's root page.
        const appOrigin = (process.env.NEXT_PUBLIC_APP_URL || window.location.origin).replace(/\/$/, '');
        const { error: oauthError } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: `${appOrigin}/auth/callback?next=/dashboard&flow=google` },
        });
        if (oauthError) setError(oauthError.message);
    };

    return (
        <div className="min-h-dvh bg-white text-zinc-950 dark:bg-[#09090b] dark:text-white font-sans flex flex-col">
            <header className="w-full max-w-md mx-auto flex items-center justify-between px-5 pt-6 sm:pt-10">
                <Link href="/" className="flex items-center gap-2.5 font-bold text-lg tracking-tight" aria-label="LUCY home">
                    <Logo className="h-9 w-9" />
                    <span>LUCY</span>
                </Link>
                <div className="flex items-center gap-3">
                    <Link href="/register" className="text-xs font-semibold text-zinc-600 hover:text-emerald-700 dark:text-zinc-300 dark:hover:text-emerald-400 transition-colors">Create account</Link>
                    <ThemeToggle />
                </div>
            </header>

            <main className="w-full max-w-md mx-auto flex-1 px-5 pt-20 pb-12 sm:pt-28">
                <div className="mb-9">
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Welcome back</h1>
                    <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">Sign in to access your workspace.</p>
                </div>

                {resetParam === 'success' && (
                    <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4 shrink-0" /> Password updated. Sign in with your new credentials.
                    </div>
                )}
                {registeredParam && (
                    <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4 shrink-0" /> Account created. Sign in to continue.
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-5">
                    <div>
                        <label htmlFor="login-email" className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">Email address</label>
                        <input id="login-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@school.edu" className="h-14 w-full rounded-2xl border border-zinc-200 bg-zinc-100 px-4 text-sm text-zinc-950 placeholder:text-zinc-400 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white" />
                    </div>
                    <div>
                        <div className="mb-2 flex items-center justify-between">
                            <label htmlFor="login-password" className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">Password</label>
                            <Link href="/forgot-password" className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400">Forgot?</Link>
                        </div>
                        <div className="relative">
                            <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" className="h-14 w-full rounded-2xl border border-zinc-200 bg-zinc-100 px-4 pr-12 text-sm text-zinc-950 placeholder:text-zinc-400 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white" />
                            <button type="button" onClick={() => setShowPassword((shown) => !shown)} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-2xl text-zinc-500 hover:text-zinc-900 dark:hover:text-white" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><span>{error}</span>
                        </div>
                    )}

                    <Turnstile siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '1x00000000000000000000AA'} onSuccess={setTurnstileToken} options={{ theme: 'auto', size: 'invisible' }} />

                    <label className="flex items-start gap-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                        <input type="checkbox" checked={agreedToTerms} onChange={(event) => setAgreedToTerms(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-600" />
                        <span>I agree to the <Link href="/terms" target="_blank" className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400">Terms of Service</Link> and <Link href="/privacy" target="_blank" className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400">Privacy Policy</Link>.</span>
                    </label>

                    <button type="submit" disabled={isLoading || !agreedToTerms} className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-zinc-950 text-sm font-semibold text-white shadow-sm transition-all hover:bg-zinc-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200">
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Sign in with email <ArrowRight className="h-4 w-4" /></>}
                    </button>
                </form>

                <div className="my-6 flex items-center gap-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" /><span>OR</span><div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
                </div>
                <button type="button" onClick={handleGoogle} className="flex h-14 w-full items-center justify-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-100 text-sm font-semibold text-zinc-950 shadow-sm transition-all hover:bg-zinc-200 active:scale-[0.98] dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:hover:bg-zinc-800">
                    <GoogleLogo /> Continue with Google
                </button>
                <p className="mt-3 text-center text-xs text-zinc-500 dark:text-zinc-400">Google sign-in is available for existing accounts.</p>
                <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">New to LUCY? <Link href="/register" className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400">Create an account</Link></p>
            </main>

            <footer className="py-7 text-center text-xs text-zinc-500 dark:text-zinc-500">
                <Link href="/terms" className="hover:underline">Terms of use</Link><span className="mx-4">·</span><Link href="/privacy" className="hover:underline">Privacy Policy</Link>
            </footer>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-white dark:bg-zinc-950 font-sans text-zinc-900 dark:text-white">
                <Loader2 className="w-8 h-8 animate-spin text-eduGreen-500" />
            </div>
        }>
            <LoginContent />
        </Suspense>
    );
}

