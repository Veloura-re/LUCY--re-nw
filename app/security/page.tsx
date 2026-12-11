"use client";

import { ThemeToggle } from "@/components/ui/theme-toggle";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Shield, ArrowLeft, Lock, Eye, Server, AlertTriangle, Mail } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ScanLines, CustomCursor, AnimatedGrid, TiltCard, ParticleField, InteractiveParticleSimulation, Reveal, PageFooter, GlitchText } from "@/components/public/animations";
import { Logo } from "@/components/ui/logo";
import { useState, useEffect } from "react";

const securityLayers = [
    { id: "SEC_01", name: "Protected connections", desc: "LUCY uses encrypted connections when you access your account.", icon: Lock },
    { id: "SEC_02", name: "Account sessions", desc: "Sessions expire after inactivity and can be ended by signing out.", icon: Eye },
    { id: "SEC_03", name: "Access by role", desc: "Account roles control which school tools and records people can use.", icon: Shield },
    { id: "SEC_04", name: "School data separation", desc: "School records are linked to the school account that owns them.", icon: Server },
    { id: "SEC_05", name: "Admin verification", desc: "Admin sign-in requires a second verification step.", icon: Lock },
    { id: "SEC_06", name: "Activity records", desc: "Administrators can review recorded changes and security events.", icon: Eye },
];

export default function Security() {
    const [email, setEmail] = useState("");
    const [vulnerabilityType, setVulnerabilityType] = useState("RCE");
    const [severity, setSeverity] = useState("LOW");
    const [description, setDescription] = useState("");
    
    const [status, setStatus] = useState<'IDLE' | 'SUBMITTING' | 'SUCCESS' | 'ERROR'>('IDLE');
    const [resultHash, setResultHash] = useState("");
    const [resultTime, setResultTime] = useState("");
    const [errorMsg, setErrorMsg] = useState("");

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus('SUBMITTING');
        try {
            const res = await fetch('/api/public/security-report', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, vulnerabilityType, severity, description })
            });

            const data: any = await res.json();
            if (res.ok) {
                setStatus('SUCCESS');
                setResultHash(data.hash || "");
                setResultTime(data.timestamp ? new Date(data.timestamp).toLocaleString() : "");
            } else {
                setStatus('ERROR');
                setErrorMsg(data.error || "Could not send your report.");
            }
        } catch (err: any) {
            setStatus('ERROR');
            setErrorMsg(err.message || "Could not send your report. Please try again.");
        }
    };

    const resetForm = () => {
        setEmail("");
        setVulnerabilityType("RCE");
        setSeverity("LOW");
        setDescription("");
        setStatus('IDLE');
    };

    return (
        <div className="min-h-screen bg-white dark:bg-black text-slate-900 dark:text-white selection:bg-orange-500 selection:text-zinc-900 dark:text-white font-mono lowercase tracking-tight transition-colors duration-300">
            <ScanLines />
            <CustomCursor />
            <AnimatedGrid />
            <InteractiveParticleSimulation count={120} interactive={true} burstOnLoad={true} fullScreen={true} connectionDistance={140} />

            <nav className="fixed top-0 left-0 right-0 z-50 border-b border-slate-200 dark:border-white/10 bg-white/85 dark:bg-black/85 backdrop-blur-md px-6 py-4 transition-colors">
                <div className="max-w-[1400px] mx-auto flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 group">
                        <Logo className="w-8 h-8" />
                        <span className="font-bold text-lg tracking-tighter text-slate-900 dark:text-white">lucy_os</span>
                    </Link>
                    <div className="flex items-center gap-4">
                        <ThemeToggle className="scale-90" />
                        <Link href="/"><Button variant="ghost" className="text-[11px] uppercase tracking-widest hover:text-slate-900 dark:hover:text-white group"><ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />back_to_home</Button></Link>
                    </div>
                </div>
            </nav>

            <main className="relative z-10 pt-24 sm:pt-32 pb-20 sm:pb-40 px-4 sm:px-6">
                <div className="max-w-5xl mx-auto space-y-16 sm:space-y-24">

                    {/* Hero */}
                    <section className="space-y-6 sm:space-y-8 relative overflow-hidden">
                        <Reveal className="flex items-center gap-3 sm:gap-4 text-orange-500">
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <motion.div animate={{ width: ["32px", "80px", "32px"] }} transition={{ duration: 2.8, repeat: Infinity }} className="h-px bg-orange-500/40" />
                            <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.4em] font-bold">Security and reporting</span>
                        </Reveal>
                        <Reveal delay={0.1}>
                            <h1 className="text-3xl sm:text-6xl md:text-8xl font-bold uppercase tracking-tighter leading-none text-slate-900 dark:text-white">
                                security<br />
                                <GlitchText className="text-slate-400 dark:text-zinc-800">reports.</GlitchText>
                            </h1>
                        </Reveal>
                        <Reveal delay={0.2} className="max-w-2xl">
                            <p className="text-slate-500 dark:text-zinc-500 text-base sm:text-xl leading-relaxed">
                                Learn how LUCY protects school accounts and report a security issue.
                            </p>
                        </Reveal>

                    </section>

                    {/* Security Layers */}
                    <section className="space-y-8">
                        <Reveal className="flex items-center gap-4 text-slate-400 dark:text-zinc-500">
                            <div className="h-px w-12 bg-slate-300 dark:bg-zinc-800" />
                            <span className="text-[10px] uppercase tracking-[0.4em]">Account protection</span>
                        </Reveal>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-[1px] bg-slate-200 dark:bg-white/10 border border-slate-200 dark:border-white/10 overflow-hidden rounded-xl dark:rounded-none">
                            {securityLayers.map((layer, i) => (
                                <TiltCard key={i}>
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: i * 0.07 }}
                                        className="bg-white dark:bg-black p-10 space-y-5 group cursor-default h-full relative overflow-hidden"
                                    >
                                        <motion.div initial={{ opacity: 0 }} whileHover={{ opacity: 1 }} className="absolute inset-0 pointer-events-none hidden dark:block" style={{ background: "radial-gradient(circle at 20% 20%, rgba(249,115,22,0.05) 0%, transparent 70%)" }} />
                                        <motion.div initial={{ opacity: 0 }} whileHover={{ opacity: 1 }} className="absolute inset-0 pointer-events-none dark:hidden" style={{ background: "radial-gradient(circle at 20% 20%, rgba(249,115,22,0.03) 0%, transparent 70%)" }} />
                                        
                                        <div className="flex items-start justify-between relative z-10">
                                            <motion.div whileHover={{ rotate: 10, scale: 1.2 }} transition={{ type: "spring", stiffness: 400 }}>
                                                <layer.icon className="w-6 h-6 text-slate-400 dark:text-zinc-600 group-hover:text-orange-500 dark:group-hover:text-orange-400/70 transition-colors" />
                                            </motion.div>
                                            <motion.div animate={{ opacity: [0.2, 0.8, 0.2] }} transition={{ duration: 2.3, repeat: Infinity, delay: i * 0.4 }} className="text-[8px] text-slate-300 dark:text-zinc-800 font-bold">{layer.id}</motion.div>
                                        </div>
                                        <div className="space-y-2 relative z-10">
                                            <h3 className="text-lg font-bold uppercase tracking-tight group-hover:text-orange-600 dark:group-hover:text-white transition-colors text-slate-900 dark:text-white">{layer.name}</h3>
                                            <p className="text-slate-500 dark:text-zinc-500 text-xs leading-relaxed">{layer.desc}</p>
                                        </div>
                                        <div className="h-px bg-slate-200 dark:bg-zinc-900 overflow-hidden relative z-10">
                                            <motion.div initial={{ width: 0 }} whileInView={{ width: "100%" }} viewport={{ once: true }} transition={{ duration: 1.3, delay: i * 0.1 }} className="h-full bg-slate-400 dark:bg-white/10" />
                                        </div>
                                    </motion.div>
                                </TiltCard>
                            ))}
                        </div>
                    </section>

                    {/* Vulnerability Disclosure Contact Form */}
                    <section className="space-y-6">
                        <Reveal className="flex items-center gap-4 text-slate-400 dark:text-zinc-500">
                            <div className="h-px w-12 bg-slate-300 dark:bg-zinc-800" />
                            <span className="text-[10px] uppercase tracking-[0.4em]">vulnerability_disclosure // pgp_contact</span>
                        </Reveal>

                        <AnimatePresence mode="wait">
                            {status === 'SUCCESS' ? (
                                <motion.div
                                    key="success-card"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="p-8 border border-emerald-500/20 bg-emerald-50 dark:bg-emerald-950/5 space-y-6 rounded-xl dark:rounded-none relative overflow-hidden"
                                >
                                    <div className="absolute top-0 right-0 p-4 text-emerald-500/10">
                                        <Shield className="w-24 h-24 stroke-[1]" />
                                    </div>
                                    <div className="space-y-2 relative z-10">
                                        <div className="text-[10px] text-emerald-600 dark:text-emerald-500 uppercase tracking-widest font-bold">Report received</div>
                                        <h3 className="font-bold text-emerald-900 dark:text-white uppercase tracking-tight text-xl">Thank you for your report</h3>
                                        <p className="text-emerald-700 dark:text-zinc-400 text-xs leading-relaxed max-w-2xl">
                                            We received your report and will review it.
                                        </p>
                                    </div>
                                    <div className="p-6 bg-white/80 dark:bg-zinc-950/80 border border-emerald-100 dark:border-zinc-900 font-mono text-xs space-y-3 rounded-xl max-w-2xl relative z-10">
                                        <div className="flex justify-between border-b border-emerald-100 dark:border-zinc-900 pb-2 text-emerald-600 dark:text-zinc-500 text-[10px]">
                                            <span>METADATA</span>
                                            <span>VALUES</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-emerald-600 dark:text-zinc-500">Report reference:</span>
                                            <span className="text-emerald-600 dark:text-emerald-400 font-bold select-all break-all ml-4 text-right">{resultHash}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-emerald-600 dark:text-zinc-500">Received:</span>
                                            <span className="text-emerald-800 dark:text-zinc-300 ml-4 text-right">{resultTime}</span>
                                        </div>
                                    </div>
                                    <Button 
                                        onClick={resetForm}
                                        className="bg-emerald-900 hover:bg-emerald-800 text-zinc-900 dark:text-white dark:bg-zinc-900 dark:hover:bg-zinc-800 font-black uppercase text-[10px] tracking-widest border border-emerald-800 dark:border-zinc-800 rounded-xl px-6 h-11 relative z-10"
                                    >
                                        Transmit New Report
                                    </Button>
                                </motion.div>
                            ) : status === 'SUBMITTING' ? (
                                <motion.div
                                    key="submitting-card"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="p-8 border border-orange-200 dark:border-orange-500/20 bg-orange-50/50 dark:bg-zinc-950/40 backdrop-blur-sm space-y-6 rounded-xl dark:rounded-none"
                                >
                                    <div className="flex items-center justify-between text-orange-500">
                                        <div className="flex items-center gap-3">
                                            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }} className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full" />
                                            <span className="text-[10px] uppercase tracking-widest font-bold">Sending your report…</span>
                                        </div>
                                    </div>
                                </motion.div>
                            ) : (
                                <Reveal delay={0.1} key="idle-card">
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                        {/* Left advisory card */}
                                        <div className="p-8 border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-zinc-900/5 space-y-4 lg:col-span-1 rounded-xl dark:rounded-none">
                                            <h3 className="font-bold text-slate-900 dark:text-white uppercase tracking-tight text-lg">responsible_disclosure</h3>
                                            <p className="text-slate-500 dark:text-zinc-500 text-xs leading-relaxed">
                                                if you believe you have discovered a vulnerability or data leakage event within the lucy ecosystem, please transmit a detailed report immediately.
                                            </p>
                                            <p className="text-slate-600 dark:text-zinc-600 text-[10px] leading-relaxed uppercase tracking-wider font-semibold">
                                                do not disclose vulnerabilities publicly before synchronization. all reports are reviewed and referenced.
                                            </p>
                                        </div>

                                        {/* Form Card */}
                                        <form onSubmit={handleFormSubmit} className="p-8 border border-slate-200 dark:border-white/10 bg-zinc-200 dark:bg-white/50 dark:bg-zinc-950/60 backdrop-blur-sm space-y-6 lg:col-span-2 rounded-xl dark:rounded-none relative shadow-sm dark:shadow-none">
                                            {status === 'ERROR' && (
                                                <div className="p-4 border border-red-200 dark:border-red-500/20 bg-red-50 dark:bg-red-950/10 text-red-600 dark:text-red-500 text-xs font-bold rounded-xl flex items-center gap-2">
                                                    <AlertTriangle className="w-4 h-4 shrink-0" />
                                                    <span>{errorMsg}</span>
                                                </div>
                                            )}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-2">
                                                    <label className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-zinc-500 font-bold">researcher_email</label>
                                                    <input 
                                                        type="email"
                                                        required
                                                        value={email}
                                                        onChange={e => setEmail(e.target.value)}
                                                        placeholder="your_email@domain.com"
                                                        className="w-full h-11 px-4 bg-slate-50 dark:bg-zinc-900/50 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white text-xs font-mono rounded-xl focus:border-orange-500 focus:outline-none transition-colors"
                                                    />
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-zinc-500 font-bold">severity_classification</label>
                                                    <select 
                                                        value={severity}
                                                        onChange={e => setSeverity(e.target.value)}
                                                        className="w-full h-11 px-4 bg-slate-50 dark:bg-zinc-900/50 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white text-xs font-mono rounded-xl focus:border-orange-500 focus:outline-none transition-colors cursor-pointer"
                                                    >
                                                        <option value="LOW">LOW</option>
                                                        <option value="MEDIUM">MEDIUM</option>
                                                        <option value="HIGH">HIGH</option>
                                                        <option value="CRITICAL">CRITICAL</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-2 md:col-span-2">
                                                    <label className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-zinc-500 font-bold">vulnerability_category</label>
                                                    <select 
                                                        value={vulnerabilityType}
                                                        onChange={e => setVulnerabilityType(e.target.value)}
                                                        className="w-full h-11 px-4 bg-slate-50 dark:bg-zinc-900/50 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white text-xs font-mono rounded-xl focus:border-orange-500 focus:outline-none transition-colors cursor-pointer"
                                                    >
                                                        <option value="RCE">RCE (Remote Code Execution)</option>
                                                        <option value="AUTH_BYPASS">Authentication Bypass</option>
                                                        <option value="SQL_INJECTION">SQL Injection</option>
                                                        <option value="DATA_LEAK">Sensitive Data Leakage</option>
                                                        <option value="XSS_CSRF">XSS / CSRF</option>
                                                        <option value="OTHER">Other Vulnerability</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label className="text-[10px] uppercase tracking-widest text-slate-500 dark:text-zinc-500 font-bold">technical_description_and_poc</label>
                                                <textarea 
                                                    required
                                                    rows={5}
                                                    value={description}
                                                    onChange={e => setDescription(e.target.value)}
                                                    placeholder="provide clear replication steps, impact details, and proof of concept code..."
                                                    className="w-full p-4 bg-slate-50 dark:bg-zinc-900/50 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white text-xs font-mono rounded-xl focus:border-orange-500 focus:outline-none transition-colors resize-none"
                                                />
                                            </div>

                                            <Button 
                                                type="submit"
                                                className="bg-orange-500 hover:bg-orange-600 text-zinc-900 dark:text-white font-black uppercase text-[10px] tracking-widest rounded-xl px-8 h-12 w-full sm:w-auto"
                                            >
                                                Transmit Disclosure Payload
                                            </Button>
                                        </form>
                                    </div>
                                </Reveal>
                            )}
                        </AnimatePresence>
                    </section>

                    {/* Warning panel */}
                    <Reveal className="p-8 border border-orange-200 dark:border-orange-500/20 bg-orange-50 dark:bg-orange-950/5 space-y-4 rounded-xl dark:rounded-none">
                        <div className="flex items-center gap-3 text-orange-600 dark:text-orange-500">
                            <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 1.3 }}>
                                <AlertTriangle className="w-4 h-4" />
                            </motion.div>
                            <span className="text-[9px] uppercase tracking-widest font-bold">Report responsibly</span>
                        </div>
                        <p className="text-orange-900 dark:text-zinc-600 text-xs leading-relaxed uppercase tracking-wide font-medium">
                            If you find a security issue, share the details through this form so we can investigate.
                        </p>
                    </Reveal>
                </div>
            </main>

            <PageFooter id="VAULT_PROTOCOL" links={[{ href: "/terms", label: "terms" }, { href: "/privacy", label: "privacy" }, { href: "/contact", label: "contact" }]} />
        </div>
    );
}
