import KurkureExplosion from "@/components/KurkureExplosion";

export default function Home() {
  return (
    <main className="bg-[#050505] min-h-screen">
      <KurkureExplosion />
      {/* Additional sections could go here */}
      <section className="h-screen bg-[#050505] flex items-center justify-center text-white/90">
          <div className="text-center max-w-2xl px-6">
              <h3 className="text-4xl md:text-6xl font-black mb-6 uppercase tracking-tighter">The Journey Continues</h3>
              <p className="text-xl text-white/60 mb-8">
                  Experience the bold, chaotic, and unmatched flavor. This is true Kurkure energy.
              </p>
          </div>
      </section>
    </main>
  );
}
