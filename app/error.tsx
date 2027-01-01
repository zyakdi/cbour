"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="page max-w-xl">
      <h1 className="text-4xl font-extrabold">Ça n&apos;a pas marché</h1>
      <p className="mt-3 text-muted">
        Le site n&apos;a pas pu charger cette page. Vérifie ta connexion et
        réessaie.
      </p>
      <button onClick={reset} className="btn-primary mt-6">
        Réessayer
      </button>
    </main>
  );
}
