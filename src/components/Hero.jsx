import { ArrowUpRight } from "lucide-react";
import { Link,useNavigate } from "react-router-dom";
import { useTypewriter, Cursor } from "react-simple-typewriter";


export default function Hero() {
   const navigate = useNavigate()

    const [text] = useTypewriter({
    words: ["anonymously.", "safely.", "without fear."],
    loop: true,
    delaySpeed: 2000,
  });

  return (
   <div className="flex flex-col pt-48 flex-1 justify-center items-center mb-32">
      <h1 className="text-7xl font-bold text-center mb-6">Anonymous, but <span className="text-red-400 inline-block">not</span>  ignored</h1>
      <h2 className="text-2xl">Speak up about campus issues - 
         <span className="text-blue-600 font-medium">
          {text}
          <Cursor cursorStyle="|" />
         </span>
      </h2>
      <button onClick={() => navigate('/form')} className="border-blue-500 flex items-center hover:bg-blue-500 hover:text-white gap-2 text-xl border-2 px-8 py-3 mt-6 rounded-full">Report An Issue <ArrowUpRight /></button>
   </div>
  );
}
