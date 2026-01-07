import React from "react";
import Cards from "../components/Cards";
import TrustBadges from "../components/TrustBadges";

const HowItWorksPage = () => {
  return (
    <div id="works" className="min-h-screen flex flex-col gap-20 items-center justify-center px-4">
        <div className=""></div>
        <h1 className="text-7xl font-bold">How it Works <span className="text-8xl">?</span></h1>
      <div className="w-full max-w-7xl">
        <Cards />
      </div>
    </div>
  );
};

export default HowItWorksPage;
