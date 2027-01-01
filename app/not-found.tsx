import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page max-w-xl">
      <h1 className="text-4xl font-extrabold">Cette page n&apos;existe pas</h1>
      <p className="mt-3 text-muted">
        Elle a peut-être été supprimée par quelqu&apos;un.
      </p>
      <Link href="/" className="btn-primary mt-6">
        Retour à l&apos;accueil
      </Link>
    </main>
  );
}
