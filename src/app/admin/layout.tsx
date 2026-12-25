import type { Metadata } from "next";

// El panel no se indexa ni aparece en buscadores.
export const metadata: Metadata = {
  title: { default: "Panel administrativo", template: "%s · Panel · Scouts de El Salvador" },
  robots: { index: false, follow: false },
};

export default function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  return <div data-panel-admin className="min-h-full bg-scout-claro">{children}</div>;
}
