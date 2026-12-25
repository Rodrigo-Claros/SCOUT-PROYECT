import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  destinoSeguro, espacioCorrespondeARol, gestionaEspacio, puedeCambiarCuenta, puedePublicar, puedeVerModulo,
} from "../../src/lib/admin/permisos.ts";

const admin = { id: "a", rol: "admin_nacional" as const, espacio_id: "nacional", activo: true };
const caminantes = { id: "c", rol: "coordinador_rama" as const, espacio_id: "caminantes", activo: true };
const rndj = { id: "o", rol: "organizacion" as const, espacio_id: "red-nacional-de-jovenes", activo: true };
const inactivo = { ...caminantes, id: "i", activo: false };

describe("módulos del panel", () => {
  test("solo el admin nacional entra a Usuarios", () => {
    assert.equal(puedeVerModulo("admin_nacional", "usuarios"), true);
    assert.equal(puedeVerModulo("coordinador_rama", "usuarios"), false);
    assert.equal(puedeVerModulo("organizacion", "usuarios"), false);
  });
  test("todos ven el dashboard y su cuenta", () => {
    for (const rol of ["admin_nacional", "coordinador_rama", "organizacion"] as const) {
      assert.equal(puedeVerModulo(rol, "dashboard"), true);
      assert.equal(puedeVerModulo(rol, "cuenta"), true);
    }
  });
});

describe("espacios", () => {
  test("cada rol va con su tipo de espacio", () => {
    assert.equal(espacioCorrespondeARol("admin_nacional", "nacional"), true);
    assert.equal(espacioCorrespondeARol("coordinador_rama", "rama"), true);
    assert.equal(espacioCorrespondeARol("organizacion", "organizacion"), true);
    assert.equal(espacioCorrespondeARol("coordinador_rama", "organizacion"), false);
    assert.equal(espacioCorrespondeARol("organizacion", "rama"), false);
    assert.equal(espacioCorrespondeARol("admin_nacional", "rama"), false);
  });
  test("Caminantes gestiona Caminantes, no Rovers", () => {
    assert.equal(gestionaEspacio(caminantes, "caminantes"), true);
    assert.equal(gestionaEspacio(caminantes, "rovers"), false);
    assert.equal(gestionaEspacio(caminantes, "nacional"), false);
  });
  test("la RNDJ solo gestiona su apartado", () => {
    assert.equal(gestionaEspacio(rndj, "red-nacional-de-jovenes"), true);
    assert.equal(gestionaEspacio(rndj, "manada"), false);
  });
  test("el admin gestiona todos; una cuenta inactiva, ninguno", () => {
    assert.equal(gestionaEspacio(admin, "rovers"), true);
    assert.equal(gestionaEspacio(inactivo, "caminantes"), false);
  });
  test("solo el admin publica", () => {
    assert.equal(puedePublicar(admin), true);
    assert.equal(puedePublicar(caminantes), false);
    assert.equal(puedePublicar(rndj), false);
  });
});

describe("cambios sobre cuentas", () => {
  test("el admin cambia otras cuentas", () => {
    for (const cambio of ["editar", "rol", "estado", "acceso"] as const) assert.equal(puedeCambiarCuenta(admin, "c", cambio), true);
  });
  test("el admin no se quita el rol ni se desactiva a sí mismo", () => {
    assert.equal(puedeCambiarCuenta(admin, "a", "rol"), false);
    assert.equal(puedeCambiarCuenta(admin, "a", "estado"), false);
    assert.equal(puedeCambiarCuenta(admin, "a", "editar"), true);
  });
  test("un coordinador no cambia ninguna cuenta", () => {
    for (const cambio of ["editar", "rol", "estado", "acceso"] as const) assert.equal(puedeCambiarCuenta(caminantes, "b", cambio), false);
  });
});

describe("destino tras iniciar sesión", () => {
  test("acepta rutas internas del panel", () => {
    assert.equal(destinoSeguro("/admin/usuarios"), "/admin/usuarios");
    assert.equal(destinoSeguro("/admin/usuarios/2b6f3c1e-1111-4a4a-9999-000000000000"), "/admin/usuarios/2b6f3c1e-1111-4a4a-9999-000000000000");
    assert.equal(destinoSeguro("/admin/usuarios?estado=activas"), "/admin/usuarios?estado=activas");
  });
  test("rechaza otros sitios y trucos de redirección", () => {
    for (const malo of ["https://malicioso.com", "//malicioso.com", "/\\malicioso.com", "/admin//malicioso.com",
      "/admin@malicioso.com", "/adminx", "/", "/admin/ingresar", "/admin/salir?motivo=x", "javascript:alert(1)", null, undefined, 42]) {
      assert.equal(destinoSeguro(malo), "/admin", String(malo));
    }
  });
});
