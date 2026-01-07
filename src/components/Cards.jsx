import { ShieldCheck, Send, BarChart3,Brain } from "lucide-react";

export default function Cards() {
  const cards = [
    {
      icon: ShieldCheck,
      title: "Stay Anonymous",
      desc: "Report campus issues without revealing your identity. Your privacy is always protected.",
    },
    {
      icon: Send,
      title: "Submit Easily",
      desc: "Fill a simple form and submit your issue in seconds — no complicated steps.",
    },
    {
    icon: Brain,
    title: "AI Understands the Issue",
    desc: "Our AI analyzes the report, identifies the problem, and detects urgency without user bias.",
    },
    {
      icon: BarChart3,
      title: "Real Impact",
      desc: "Admins view issues, analyze trends, and take action based on real data.",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 items-stretch">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={index}
            className="
              bg-white rounded-2xl
              p-10 h-full min-h-[340px]
              shadow-lg hover:shadow-2xl
              transition-shadow duration-300
            "
          >
            <div className="w-14 h-14 flex items-center justify-center rounded-xl bg-blue-100 mb-6">
              <Icon className="w-7 h-7 text-blue-500" />
            </div>

            <h3 className="text-2xl font-semibold mb-4">
              {card.title}
            </h3>

            <p className="text-gray-600 leading-relaxed text-lg">
              {card.desc}
            </p>
          </div>
        );
      })}
    </div>
  );
}
