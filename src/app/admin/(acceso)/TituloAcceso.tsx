export default function TituloAcceso({ titulo, bajada }: { titulo: string; bajada?: string }) {
  return (
    <div className="mb-7">
      <p className="antetitulo">Panel administrativo</p>
      <h1 className="titulo-pagina mt-2 text-[2.25rem]! lg:text-[2.75rem]!">{titulo}</h1>
      {bajada && <p className="mt-3 text-gris">{bajada}</p>}
    </div>
  );
}
