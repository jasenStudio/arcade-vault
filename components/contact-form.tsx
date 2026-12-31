"use client";

import { useState, useTransition, type FormEvent } from "react";
import { sendContact } from "@/app/acerca-de/actions";
import { CONTACT_LIMITS } from "@/lib/contact";

const EMPTY = { name: "", email: "", msg: "" };

export function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"form" | "ok" | "error">("form");
  const [sending, startSending] = useTransition();
  const [shake, setShake] = useState(false);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!form.name.trim() || !form.email.trim() || !form.msg.trim()) {
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }
    startSending(async () => {
      try {
        const { ok } = await sendContact({ ...form, website });
        setStatus(ok ? "ok" : "error");
      } catch {
        setStatus("error"); // sin red o fallo del servidor
      }
    });
  };

  const reset = () => {
    setStatus("form");
    setForm(EMPTY);
  };

  return (
    <div className="contact-grid">
      <div className="contact-intro">
        <div className="kicker pixel neon-cyan">▸ CONTACTO</div>
        <h2 className="contact-title">CONTÁCTANOS</h2>
        <p className="contact-sub">
          ¿Tienes alguna sugerencia, quieres proponer un juego, o simplemente quieres saludar?
          Escríbenos.
        </p>
        <div className="contact-tips">
          <div className="tip"><span className="tip-led"></span>RESPUESTA EN 24-48H</div>
          <div className="tip"><span className="tip-led y"></span>SUGERENCIAS BIENVENIDAS</div>
          <div className="tip"><span className="tip-led m"></span>SIN SPAM, JAMÁS</div>
        </div>
      </div>

      <form className={`contact-form${shake ? " shake" : ""}`} onSubmit={onSubmit}>
        {status === "form" ? (
          <>
            <div className="field">
              <label htmlFor="contact-name">NOMBRE</label>
              <input id="contact-name" maxLength={CONTACT_LIMITS.name} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="px_kai" />
            </div>
            <div className="field">
              <label htmlFor="contact-email">CORREO ELECTRÓNICO</label>
              <input id="contact-email" maxLength={CONTACT_LIMITS.email} type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jugador@vault.gg" />
            </div>
            <div className="field">
              <label htmlFor="contact-msg">MENSAJE</label>
              <textarea id="contact-msg" maxLength={CONTACT_LIMITS.msg} rows={5} value={form.msg} onChange={(e) => setForm({ ...form, msg: e.target.value })} placeholder="Cuéntanos qué tienes en mente…"></textarea>
            </div>
            {/* Honeypot: fuera de pantalla; solo los bots lo rellenan. */}
            <div className="hp-field" aria-hidden="true">
              <label htmlFor="contact-website">Sitio web</label>
              <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
            <button className="btn xl press" type="submit" style={{ width: "100%" }} disabled={sending}>
              {sending ? "ENVIANDO…" : "▶  ENVIAR MENSAJE"}
            </button>
          </>
        ) : (
          <div className={`terminal-success${status === "error" ? " terminal-error" : ""}`} role="status">
            <div className="term-bar">
              <span className="dot r"></span><span className="dot y"></span><span className="dot g"></span>
              <span className="term-title">VAULT-OS // TERMINAL</span>
            </div>
            <div className="term-body">
              <div className="line"><span className="prompt">vault@arcade:~$</span> ./send_message --to=team</div>
              {status === "ok" ? (
                <>
                  <div className="line dim">[OK] Conectando con servidor…</div>
                  <div className="line dim">[OK] Validando contenido…</div>
                  <div className="line dim">[OK] Transmitiendo paquete…</div>
                  <div className="line success">&gt; MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS, {form.name.trim().toUpperCase()}.<span className="caret">_</span></div>
                </>
              ) : (
                <div className="line error">[ERROR] No se pudo transmitir el mensaje.<span className="caret">_</span></div>
              )}
              <div style={{ marginTop: 18 }}>
                {status === "ok" ? (
                  <button key="reset" className="btn ghost" type="button" onClick={reset}>ENVIAR OTRO MENSAJE</button>
                ) : (
                  <button key="retry" className="btn ghost" type="button" onClick={() => setStatus("form")}>REINTENTAR</button>
                )}
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
