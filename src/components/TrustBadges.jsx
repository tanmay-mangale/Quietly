import React from "react";
import { Shield } from 'lucide-react';

export default function TrustBadges() {
  return (
      <div className="h-16 px-12 border-2 border-blue-600 flex items-center justify-center rounded-full">
        <Shield />  
        <h1>100% Anonymous ,Built with safety and trust at the core. </h1> 
      </div>

  );
}
