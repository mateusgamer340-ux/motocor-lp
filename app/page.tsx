"use client";
import React, { useState } from "react";

// =============================
// Quick runtime checks ("tests")
// =============================
try {
  if (
    typeof window !== "undefined" &&
    (typeof process === "undefined" || (process && process.env && process.env.NODE_ENV !== "production"))
  ) {
    queueMicrotask(() => {
      console.assert(document.querySelector('[data-testid="lp-title"]'), "[LP Test] <h1> title should render");
      console.assert(document.querySelector('[data-testid="lp-form"]'), "[LP Test] Capture form should render");
      console.assert(document.querySelector('[data-testid="lp-footer"]'), "[LP Test] Footer should render");
    });
  }
} catch (_) {
  // swallow any env-related errors in dev checks
}

// ===== Helpers =====
const getKommoWebhook = (): string => {
  // Prefer Next.js public env when available, but avoid referencing `process` if it doesn't exist.
  const fromProcess =
    typeof process !== "undefined" && (process as any).env
      ? (process as any).env.NEXT_PUBLIC_KOMMO_WEBHOOK_URL
      : undefined;
  const fromWindow = typeof window !== "undefined" ? (window as any).__KOMMO_WEBHOOK__ : undefined;
  return (fromProcess as string) || (fromWindow as string) || "";
};

// Simple inline icons (SVG) — no libs
const IconEntrada = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path d="M12 2v20M5 9l7-7 7 7" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);
const IconJuros = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
    <circle cx="7" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="17" cy="17" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M9 15l6-6" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);
const IconTroca = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
    <path d="M7 7h10M7 7l3-3M7 7l3 3M17 17H7m10 0l-3 3m3-3l-3-3" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);
const IconAvista = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
    <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M7 12h10" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export default function MotocorCapturaBF() {
  const [form, setForm] = useState({ nome: "", telefone: "", moto: "", motivo: "", website: "" }); // website = honeypot
  const [loading, setLoading] = useState(false);
  const [ok, setOk] = useState(false);

  // Safe access to env without crashing on client-only runtimes
  const KOMMO_WEBHOOK = getKommoWebhook();
  const sanitizePhone = (v: string) => v.replace(/\D/g, "");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (form.website) return; // bot trap
    if (!KOMMO_WEBHOOK) {
      alert(
        "Webhook do Kommo não configurado. Defina NEXT_PUBLIC_KOMMO_WEBHOOK_URL (ou window.__KOMMO_WEBHOOK__) nas variáveis de ambiente."
      );
      return;
    }
    try {
      setLoading(true);
      const payload = {
        name: form.nome,
        phone: sanitizePhone(form.telefone),
        desired_bike: form.moto,
        blocking_reason: form.motivo,
        source: "LP Black Motocor",
        utm: {
          source: new URLSearchParams(location.search).get("utm_source"),
          medium: new URLSearchParams(location.search).get("utm_medium"),
          campaign: new URLSearchParams(location.search).get("utm_campaign"),
        },
        page: location.href,
        ts: Date.now(),
      };
      const res = await fetch(KOMMO_WEBHOOK, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Kommo webhook HTTP ${res.status}`);
      setOk(true);
      setForm({ nome: "", telefone: "", moto: "", motivo: "", website: "" });
    } catch (err) {
      console.error(err);
      alert("Não foi possível enviar. Tente novamente em instantes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen bg-neutral-950 text-white flex items-center justify-center px-4 py-16 overflow-hidden">
      {/* ======= GLOBAL STYLES (Black Edition / Racing) ======= */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Antonio:wght@400;700;900&family=Bebas+Neue&display=swap');
        :root {
          --motocor-red: #ef4444;
          --motocor-rose: #f43f5e;
        }
        .font-racing { font-family: 'Antonio', system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; }
        .font-display { font-family: 'Bebas Neue', 'Antonio', system-ui, sans-serif; letter-spacing: .02em; }
        .carbon { background: radial-gradient(ellipse at 30% 10%, rgba(239,68,68,.08), transparent 55%),
                              radial-gradient(ellipse at 80% 120%, rgba(244,63,94,.06), transparent 60%),
                              repeating-linear-gradient(45deg, rgba(255,255,255,.03) 0 2px, rgba(0,0,0,.05) 2px 4px); }
        .vignette:after { content: ""; position: absolute; inset: -20%; box-shadow: 0 0 0 100vmax rgba(0,0,0,.45) inset; pointer-events:none; }
        .diagonal { background-image: repeating-linear-gradient(135deg, rgba(255,255,255,.04) 0 8px, transparent 8px 16px); }
        .glow { box-shadow: 0 10px 40px -12px rgba(239,68,68,.35); }
      `}</style>

      {/* Background premium */}
      <div className="pointer-events-none absolute inset-0 carbon vignette" />
      <div className="pointer-events-none absolute inset-0 opacity-70 [background:radial-gradient(1200px_600px_at_50%_-10%,rgba(239,68,68,0.10),transparent_60%),radial-gradient(900px_500px_at_80%_110%,rgba(244,63,94,0.08),transparent_65%)]" />
      <div className="pointer-events-none absolute -skew-y-3 inset-x-0 top-[-10%] h-48 diagonal opacity-30" />

      {/* Card principal */}
      <div className="relative w-full max-w-2xl bg-gradient-to-b from-neutral-900/95 to-neutral-900/70 border border-white/10 rounded-3xl p-8 sm:p-10 shadow-xl backdrop-blur-sm glow">
        <div className="absolute -inset-[1px] rounded-3xl bg-gradient-to-r from-red-600/25 via-rose-500/20 to-red-600/25 -z-10" />

        {/* Header com logo + selo Black Edition */}
        <header className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3"></div>
          <div className="px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-red-600/20 to-rose-600/20 border border-red-500/30 text-red-200 uppercase tracking-wider font-racing">Black Edition</div>
        </header>

        {/* Hero */}
        <section className="text-center mb-6">
          <h1 data-testid="lp-title" className="font-display text-4xl sm:text-5xl font-black leading-tight">
            <span className="bg-gradient-to-r from-red-400 via-rose-400 to-red-500 bg-clip-text text-transparent drop-shadow-[0_1px_6px_rgba(244,63,94,0.25)]">
              A Black Friday que resolve o que te impede de sair de moto nova.
            </span>
          </h1>
          <p className="mt-3 text-white/80 text-sm sm:text-base font-racing">Condição sob medida • Sem pegadinha • Experiência Motocor</p>
        </section>

        <div className="mx-auto h-px w-24 bg-gradient-to-r from-transparent via-red-500/50 to-transparent mb-6" />

        {/* Blocos de explicação (com ícones) */}
        <section aria-label="Como funciona" className="bg-neutral-900/80 border border-white/10 rounded-2xl p-6 mb-8 text-white/80 space-y-5 shadow-[inset_0_0_1px_rgba(255,255,255,0.06)]">
          <h2 className="text-2xl font-display text-white text-center">Como funciona a Black Motocor</h2>
          <p className="text-sm sm:text-base text-center leading-relaxed font-racing">Sem teatro de desconto. Nós atuamos onde dói pra você conseguir fechar – de verdade.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 bg-gradient-to-br from-neutral-800/70 to-neutral-800/40 rounded-xl p-4 border border-white/10 hover:border-red-500/30 transition-colors">
              <div className="text-red-400 mt-0.5"><IconEntrada /></div>
              <div>
                <p className="font-semibold text-white">Sem entrada?</p>
                <p className="text-sm">Soluções reais para viabilizar.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-gradient-to-br from-neutral-800/70 to-neutral-800/40 rounded-xl p-4 border border-white/10 hover:border-red-500/30 transition-colors">
              <div className="text-red-400 mt-0.5"><IconJuros /></div>
              <div>
                <p className="font-semibold text-white">Juros muito altos?</p>
                <p className="text-sm">Feirão de bancos e taxas especiais.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-gradient-to-br from-neutral-800/70 to-neutral-800/40 rounded-xl p-4 border border-white/10 hover:border-red-500/30 transition-colors">
              <div className="text-red-400 mt-0.5"><IconTroca /></div>
              <div>
                <p className="font-semibold text-white">Desvalorização na troca?</p>
                <p className="text-sm">Avaliação diferenciada de verdade.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 bg-gradient-to-br from-neutral-800/70 to-neutral-800/40 rounded-xl p-4 border border-white/10 hover:border-red-500/30 transition-colors">
              <div className="text-red-400 mt-0.5"><IconAvista /></div>
              <div>
                <p className="font-semibold text-white">À vista?</p>
                <p className="text-sm">Desconto real, moto 100% revisada.</p>
              </div>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-center text-white/60 mt-2 leading-relaxed font-racing">Preencha abaixo e receba sua condição personalizada hoje.</p>
        </section>

        {/* Formulário */}
        <form data-testid="lp-form" onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wide text-white/70 mb-1 font-racing">Seu nome completo</label>
              <input
                name="nome"
                value={form.nome}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-xl bg-neutral-800/80 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500/50 transition-shadow"
                placeholder="Ex: João Silva"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wide text-white/70 mb-1 font-racing">Telefone (WhatsApp)</label>
              <input
                name="telefone"
                value={form.telefone}
                onChange={handleChange}
                required
                inputMode="tel"
                pattern="^[0-9()\s+-]{8,}$"
                className="w-full px-4 py-3 rounded-xl bg-neutral-800/80 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500/50 transition-shadow"
                placeholder="(41) 9 8833-4795"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wide text-white/70 mb-1 font-racing">Qual moto você quer?</label>
              <input
                name="moto"
                value={form.moto}
                onChange={handleChange}
                placeholder="Ex: MT-07, CB 650R..."
                required
                className="w-full px-4 py-3 rounded-xl bg-neutral-800/80 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500/50 transition-shadow"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wide text-white/70 mb-1 font-racing">Por que ainda não fechou?</label>
              <select
                name="motivo"
                value={form.motivo}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-xl bg-neutral-800/80 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500/50 transition-shadow"
              >
                <option value="">Selecione</option>
                <option value="entrada">Não tenho entrada</option>
                <option value="juros">Juros muito altos</option>
                <option value="avaliacao">Avaliação baixa na troca</option>
                <option value="avista">Quero desconto à vista</option>
                <option value="credito">Aprovação de crédito</option>
                <option value="indeciso">Ainda estou indeciso</option>
              </select>
            </div>
          </div>

          {/* Honeypot anti-bot */}
          <input type="text" name="website" value={form.website} onChange={handleChange} className="hidden" tabIndex={-1} autoComplete="off" />

          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-gradient-to-r from-red-600 via-rose-500 to-red-600 hover:from-red-600 hover:via-red-500 hover:to-rose-600 transition-all text-white font-bold py-3 rounded-xl text-lg shadow-lg shadow-red-900/30 ring-1 ring-white/10 ${
              loading ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {loading ? "Enviando…" : ok ? "Recebido! Em breve falamos" : "Receber minha condição"}
          </button>
        </form>

        {/* Rodapé com localização */}
        <footer data-testid="lp-footer" className="mt-8 text-center text-xs text-white/70 font-racing">
          <div className="mx-auto h-px w-24 bg-gradient-to-r from-transparent via-red-500/40 to-transparent mb-4" />
          <p className="uppercase tracking-wide">Motocor Motos Premium • Black Edition</p>
          <p>Av. Doutor Victor do Amaral, nº 1690 – Centro, Araucária, PR • (41) 98833-4795</p>
        </footer>
      </div>
    </main>
  );
}
