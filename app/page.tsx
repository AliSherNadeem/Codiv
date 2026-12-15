import { ComingSoon } from "@/components/coming-soon"

// Temporary "Coming Soon" page. The full landing page is preserved below:
// to restore it, delete this component usage and uncomment the original.
export default function HomePage() {
  return <ComingSoon />
}

/* ---------------------------------------------------------------------------
   ORIGINAL LANDING PAGE (commented out until launch)

import { Navbar } from "@/components/navbar"
import { HeroSection } from "@/components/hero-section"
import { FeaturesSection } from "@/components/features-section"
import { HowItWorksSection } from "@/components/how-it-works-section"
import { PricingSection } from "@/components/pricing-section"
import { TestimonialsSection } from "@/components/testimonials-section"
import { Footer } from "@/components/footer"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <PricingSection />
      <TestimonialsSection />
      <Footer />
    </main>
  )
}
--------------------------------------------------------------------------- */
