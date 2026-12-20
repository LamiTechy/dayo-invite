import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-xl border border-stone-200 bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-bold tracking-[0.3em] text-stone-500 uppercase">
          Invitation sender
        </p>
        <h1 className="mt-3 text-xl font-semibold tracking-tight">
          Brevo transactional invites
        </h1>
        <p className="mt-2 text-sm text-stone-500">
          Open the admin console to compose, preview and send invitations.
        </p>
        <Link
          href="/admin"
          className="mt-6 inline-block w-full rounded-full bg-black px-6 py-3 text-xs font-bold tracking-[0.2em] text-white uppercase"
        >
          Open admin
        </Link>
      </div>
    </main>
  );
}
