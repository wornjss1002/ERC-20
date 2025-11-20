import Image from "next/image";
import TokenDapp from "../components/TokenDapp";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-start py-16 px-6 bg-white dark:bg-black sm:items-start">
        <header className="w-full mb-8">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-semibold">ERC-20 Token DApp - 92113889 천재권</h1>
          </div>
        </header>

        <section className="w-full">
          <TokenDapp />
        </section>
      </main>
    </div>
  );
}
