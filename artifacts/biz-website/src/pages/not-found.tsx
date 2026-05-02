import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-black">
      <div className="flex flex-col items-center gap-6 text-center px-6">
        <h1 className="text-6xl font-extrabold text-white">404</h1>
        <p className="text-zinc-400 text-lg">Page not found.</p>
        <Link href="/" className="text-white underline underline-offset-4 hover:text-zinc-300 transition-colors">
          Go home
        </Link>
      </div>
    </div>
  );
}
