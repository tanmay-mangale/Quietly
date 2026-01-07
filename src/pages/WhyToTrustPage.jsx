import { Lock, EyeOff, ShieldCheck } from "lucide-react";

export default function WhyTrustPage() {
  return (
    <div id="trust" className="min-h-screen px-6 py-28">

      {/* Hero Statement */}
      <section className="max-w-5xl mx-auto text-center mb-32">
        <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-8">
          Trust is not a feature.
          <br />
          <span className="text-blue-600">It’s the foundation.</span>
        </h1>
        <p className="text-xl  max-w-3xl mx-auto">
          We designed this platform assuming the worst-case scenario —
          and protected you from it.
        </p>
      </section>

      {/* Split Section */}
      <section className="max-w-6xl mx-auto flex justify-center gap-20 items-center mb-40">
        
        <div className="space-y-10">
          <div className="flex items-start gap-6">
            <EyeOff className="w-7 h-7 text-blue-600 mt-1" />
            <p className="text-lg ">
              No personal data collected
            </p>
          </div>

          <div className="flex items-start gap-6">
            <Lock className="w-7 h-7 text-blue-600 mt-1" />
            <p className="text-lg ">
              Secure storage with restricted admin access.
            </p>
          </div>

          <div className="flex items-start gap-6">
            <ShieldCheck className="w-7 h-7 text-blue-600 mt-1" />
            <p className="text-lg ">
              Reports are reviewed, not exposed.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
