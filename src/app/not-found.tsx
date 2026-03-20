import Link from 'next/link';

export default function NotFound() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: 'radial-gradient(ellipse at center top, rgba(201,168,76,0.06) 0%, #0A0A0A 60%)' }}
    >
      <div className="text-center">
        <p className="font-cinzel text-8xl font-bold text-[rgba(201,168,76,0.2)] mb-4">404</p>
        <h1 className="font-cinzel text-xl font-bold tracking-widest uppercase text-[#F8F6F0] mb-3">
          Page Not Found
        </h1>
        <p className="text-sm text-[#C8C4B8] mb-8">
          The knowledge you seek is not here.
        </p>
        <Link
          href="/"
          className="inline-block bg-[#C9A84C] text-[#0A0A0A] font-cinzel font-semibold text-sm tracking-wider uppercase px-6 py-3 hover:bg-[#E8C96A] transition-colors"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
