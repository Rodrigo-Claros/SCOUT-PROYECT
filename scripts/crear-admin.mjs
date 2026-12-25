// Crea la primera cuenta de administrador nacional (las demás se crean desde /admin/usuarios).
// Uso: npm run admin:crear -- correo@outlook.com "Nombre Apellido"
// Lee NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SECRET_KEY de .env.local o del entorno.
// Imprime un enlace de un solo uso para elegir la contraseña: ábrelo tú, no lo compartas.
import { createClient } from "@supabase/supabase-js";

const [correoBruto, ...partesNombre] = process.argv.slice(2).filter((a) => a !== "--forzar");
const forzar = process.argv.includes("--forzar");
const correo = correoBruto?.trim().toLowerCase();
const nombre = partesNombre.join(" ").trim();

if (!correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || nombre.length < 2) {
  console.error('Uso: npm run admin:crear -- correo@dominio.com "Nombre Apellido"');
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secreta = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !secreta) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SECRET_KEY (ver .env.example).");
  process.exit(1);
}
const sitio = (process.env.SITIO_URL ?? "http://localhost:3000").replace(/\/$/, "");
const supabase = createClient(url, secreta, { auth: { persistSession: false, autoRefreshToken: false } });

const { count, error: errorConteo } = await supabase.from("perfiles")
  .select("id", { count: "exact", head: true }).eq("rol", "admin_nacional").eq("activo", true);
if (errorConteo) {
  console.error("No se pudo consultar la base. ¿Aplicaste las migraciones?", errorConteo.message);
  process.exit(1);
}
if (count && !forzar) {
  console.error(`Ya hay ${count} administrador(es) nacional(es). Crea las demás cuentas desde /admin/usuarios.`);
  console.error("Si de verdad necesitas otro desde aquí (p. ej. se perdió el acceso), agrega --forzar.");
  process.exit(1);
}

const { data: creada, error } = await supabase.auth.admin.createUser({
  email: correo, email_confirm: true, user_metadata: { nombre },
});
if (error || !creada.user) {
  console.error("No se pudo crear la cuenta:", error?.message);
  process.exit(1);
}
const { error: errorPerfil } = await supabase.from("perfiles").insert({
  id: creada.user.id, correo, nombre, rol: "admin_nacional", espacio_id: "nacional",
});
if (errorPerfil) {
  await supabase.auth.admin.deleteUser(creada.user.id);
  console.error("No se pudo crear el perfil:", errorPerfil.message);
  process.exit(1);
}
const { data: enlace, error: errorEnlace } = await supabase.auth.admin.generateLink({ type: "recovery", email: correo });
if (errorEnlace || !enlace.properties?.hashed_token) {
  console.error("Cuenta creada, pero no se pudo generar el enlace. Usa «¿Olvidaste tu contraseña?».");
  process.exit(1);
}
const acceso = new URL("/admin/confirmar", sitio);
acceso.searchParams.set("token_hash", enlace.properties.hashed_token);
acceso.searchParams.set("type", "recovery");
console.log(`Cuenta de administrador nacional creada para ${nombre} <${correo}>.`);
console.log("Abre este enlace (sirve una vez y vence en una hora) para elegir tu contraseña:");
console.log(acceso.toString());
