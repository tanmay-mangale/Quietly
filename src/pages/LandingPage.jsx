import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import HowItWorksPage from "./HowItWorksPage";
import WhyTrustPage from "./WhyToTrustPage";
import Footer from "./Footer";


export default function LandingPage() {
  return (
    <div>
      <div className="relative w-full overflow-hidden">
         <div
        className="
          absolute inset-0 z-0 
          bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)]
          [background-size:20px_30px]
          [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_60%,transparent_100%)]
          [-webkit-mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_60%,transparent_100%)]
        "
        />
        <div className="relative z-10 flex min-h-full flex-col ">
          <Navbar />
          <Hero />
        </div>
      </div>
       <HowItWorksPage />
       <WhyTrustPage/>
       <Footer/>
    </div>
  );
}
