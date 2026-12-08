import { useCallback, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroVideo } from './components/HeroVideo';
import { TransitionIntro } from './components/TransitionIntro';
import { AboutSection } from './components/AboutSection';
import { GoldBuyingSection } from './components/GoldBuyingSection';
import { SilverBuyingSection } from './components/SilverBuyingSection';
import { WhyChooseSection } from './components/WhyChooseSection';
import { ProcessSection } from './components/ProcessSection';
import { DoorstepSection } from './components/DoorstepSection';
import { EnquirySection } from './components/EnquirySection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import type { BuyingCategory, ServiceType } from './data/arasanData';

export default function App() {
  const [isFinalRevealActive, setIsFinalRevealActive] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const [prefillServiceType, setPrefillServiceType] = useState<ServiceType>('Gold Buying');
  const [prefillMessage, setPrefillMessage] = useState('');
  const [prefillVersion, setPrefillVersion] = useState(0);

  const scrollToElement = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const navigateToEnquiry = useCallback(
    (serviceType: ServiceType = 'General Enquiry', message = '') => {
      setPrefillServiceType(serviceType);
      setPrefillMessage(message);
      setPrefillVersion((v) => v + 1);
      scrollToElement('enquiry');
    },
    [scrollToElement]
  );

  const handleSelectCategory = useCallback((category: BuyingCategory) => {
    setSelectedCategoryId((prev) => (prev === category.id ? null : category.id));
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] text-[#1D1D1F]">
      <Navbar
        isFinalRevealActive={isFinalRevealActive}
        onEnquireClick={() => navigateToEnquiry('General Enquiry')}
      />

      <main>
        <HeroVideo onFinalRevealChange={setIsFinalRevealActive} />

        <TransitionIntro
          onExploreServices={() => scrollToElement('gold-buying')}
          onEnquireClick={() => navigateToEnquiry('Gold Buying')}
        />

        <AboutSection />

        <GoldBuyingSection
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={handleSelectCategory}
          onEnquireGold={(type, msg) => navigateToEnquiry(type, msg || '')}
        />

        <SilverBuyingSection
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={handleSelectCategory}
          onEnquireSilver={(type, msg) => navigateToEnquiry(type, msg || '')}
        />

        <WhyChooseSection />

        <ProcessSection />

        <DoorstepSection
          onEnquireDoorstep={() =>
            navigateToEnquiry(
              'Doorstep Enquiry',
              'I would like to enquire about doorstep service for gold and silver buying.'
            )
          }
        />

        <EnquirySection
          prefillServiceType={prefillServiceType}
          prefillMessage={prefillMessage}
          prefillVersion={prefillVersion}
        />

        <ContactSection onEnquireClick={() => navigateToEnquiry('General Enquiry')} />
      </main>

      <Footer />
    </div>
  );
}
