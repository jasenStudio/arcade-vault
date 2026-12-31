"use server";

import { Resend } from "resend";
import { CONTACT_LIMITS, type ContactInput, type ContactResult } from "@/lib/contact";

const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// La acción es un endpoint público: no fiarse de los tipos ni de la validación del cliente.
function clean(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text && text.length <= max ? text : null;
}

export async function sendContact(
  input: ContactInput & { website: string }, // website = honeypot
): Promise<ContactResult> {
  if (input?.website) return { ok: true };

  const name = clean(input?.name, CONTACT_LIMITS.name);
  const email = clean(input?.email, CONTACT_LIMITS.email);
  const msg = clean(input?.msg, CONTACT_LIMITS.msg);
  // El nombre va en el asunto: sin saltos de línea.
  if (!name || !email || !msg || /[\r\n]/.test(name) || !EMAIL_FORMAT.test(email)) {
    return { ok: false };
  }

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    console.error("[contacto] Faltan variables de entorno de Resend.");
    return { ok: false };
  }

  try {
    const { error } = await new Resend(RESEND_API_KEY).emails.send({
      from: CONTACT_FROM_EMAIL,
      to: CONTACT_TO_EMAIL,
      replyTo: email,
      subject: `[Arcade Vault] Mensaje de ${name}`,
      text: `Nombre: ${name}\nCorreo: ${email}\n\nMensaje:\n${msg}`,
    });
    if (error) {
      console.error("[contacto] Resend rechazó el envío:", error.name, error.message);
      return { ok: false };
    }
    return { ok: true };
  } catch (err) {
    console.error("[contacto] Fallo al enviar:", err);
    return { ok: false };
  }
}
