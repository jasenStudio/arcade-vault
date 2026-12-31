// Contrato del formulario de contacto, compartido entre cliente y servidor.
export type ContactInput = { name: string; email: string; msg: string };

export type ContactResult = { ok: true } | { ok: false };

export const CONTACT_LIMITS = { name: 80, email: 254, msg: 2000 };
