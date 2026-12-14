import { FindNumber } from "@/components/landing/FindNumber";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { ResultKey } from "@/components/landing/ResultKey";
import { Footer } from "@/components/shared/Footer";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)]">
      <main className="flex-1">
        <Hero />
        <FindNumber />
        <HowItWorks />
        <ResultKey />
      </main>
      <Footer />
    </div>
  );
}
