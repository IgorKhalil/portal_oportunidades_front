import { Link } from "react-router";

export function ComingSoon({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-xl px-6 py-20 text-center">
      <h1 className="text-2xl font-bold text-foreground">{title}</h1>
      <p className="mt-2 text-muted-foreground">Esta tela ainda está em construção.</p>
      <Link to="/" className="mt-6 inline-flex text-sm font-semibold text-primary underline">
        Voltar para as oportunidades
      </Link>
    </div>
  );
}
