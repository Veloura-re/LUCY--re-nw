'use client';

import { useEffect, useState } from 'react';

export function TotpSetup() {
    const [secret, setSecret] = useState('');
    const [setupUri, setSetupUri] = useState('');
    const [code, setCode] = useState('');
    const [enabled, setEnabled] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetch('/api/auth/totp-setup', { cache: 'no-store' })
            .then(async (response) => {
                const data = await response.json();
                if (!response.ok) throw new Error(data.error || 'Unable to start setup.');
                setEnabled(data.enabled);
                if (data.enabled) return;
                const start = await fetch('/api/auth/totp-setup', { method: 'PUT' });
                const enrollment = await start.json();
                if (!start.ok) throw new Error(enrollment.error || 'Unable to start setup.');
                setSecret(enrollment.secret);
                setSetupUri(enrollment.setupUri);
            })
            .catch((cause) => setError(cause.message))
            .finally(() => setLoading(false));
    }, []);

    async function confirm(event: React.FormEvent) {
        event.preventDefault();
        setError('');
        setLoading(true);
        try {
            const response = await fetch('/api/auth/totp-setup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code }),
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Verification failed.');
            setEnabled(true);
            setSecret('');
            setSetupUri('');
            setCode('');
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : 'Verification failed.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="max-w-xl rounded-xl border border-zinc-800 bg-zinc-950 p-6 space-y-5">
            <div>
                <h1 className="text-xl font-semibold text-white">Authenticator setup</h1>
                <p className="mt-2 text-sm text-zinc-400">Use an authenticator app for sign-in. Email codes remain available as a backup.</p>
            </div>
            {enabled ? <p className="rounded-lg border border-emerald-700 bg-emerald-950/30 p-4 text-emerald-300">Authenticator is enabled for your account.</p> : (
                <>
                    <ol className="list-decimal space-y-2 pl-5 text-sm text-zinc-300">
                        <li>Open your authenticator app and choose to add an account manually.</li>
                        <li>Enter the key shown below. Select time-based codes.</li>
                        <li>Enter the current 6-digit code to finish setup.</li>
                    </ol>
                    {secret && <div className="rounded-lg border border-zinc-700 bg-zinc-900 p-4">
                        <p className="text-xs text-zinc-400 mb-2">Manual setup key</p>
                        <code className="break-all select-all text-sm tracking-wider text-white">{secret}</code>
                        <a href={setupUri} className="mt-3 block text-xs text-emerald-400 underline">Open in authenticator app</a>
                    </div>}
                    <form onSubmit={confirm} className="space-y-3">
                        <label htmlFor="totp-code" className="block text-sm text-zinc-300">Authenticator code</label>
                        <input id="totp-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))} className="w-full rounded-lg border border-zinc-700 bg-zinc-900 p-3 text-white" />
                        <button type="submit" disabled={loading || !secret || code.length !== 6} className="rounded-lg bg-emerald-600 px-4 py-2 text-white disabled:opacity-50">Enable authenticator</button>
                    </form>
                </>
            )}
            {loading && <p className="text-sm text-zinc-400">Loading...</p>}
            {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
        </div>
    );
}
