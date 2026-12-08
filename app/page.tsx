import Image from "next/image";

export default function Home() {
  return (
    <main className="flex flex-1 w-full max-w-3xl mx-auto flex-col items-center justify-center gap-8 py-16 px-6 font-sans">
      <h1 className="text-2xl font-semibold text-center">
        Salut la famille, bienvenue sur le site de Cbour 🌞
      </h1>
      <Image
        src="/reunis.jpeg"
        alt="Réunis à Boursay"
        width={4032}
        height={3024}
        sizes="(max-width: 768px) 100vw, 768px"
        loading="eager"
        className="w-full h-auto rounded-lg"
      />
    </main>
  );
}
