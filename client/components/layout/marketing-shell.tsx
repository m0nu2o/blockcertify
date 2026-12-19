
import { Footer } from '@/components/layout/footer';
import { Navbar } from '@/components/layout/navbar';
import { ParticleBackground } from '@/components/marketing/particle-background';

export function MarketingShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden">
      <ParticleBackground />
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
