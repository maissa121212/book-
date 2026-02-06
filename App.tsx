
import React, { useState, useEffect } from 'react';
import { 
  User, 
  Settings, 
  Menu, 
  X, 
  ChevronRight, 
  BookOpen, 
  Target,
  Book,
  Sparkles,
  Loader2
} from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

// --- Types ---
interface LandingContent {
  heroTitle: string;
  heroDescription: string;
  accentColor: string;
  genreBubbles: string[];
  isbns: string[];
}

const DEFAULT_CONTENT: LandingContent = {
  heroTitle: "A place to find your next favorite book.",
  heroDescription: "Explore a curated collection of literary wonders. From gripping thrillers to inspiring biographies, find the stories that move you and connect with authors worldwide.",
  accentColor: "#6366f1",
  genreBubbles: ["Classics", "Self-Help"],
  isbns: [
    "9780743273565", // Gatsby
    "9780451524935", // 1984
    "9780547928226", // Hobbit
    "9780061120084", // Mockingbird
    "9781847941831", // Atomic Habits
    "9780141439518"  // Pride and Prejudice
  ]
};

// --- Components ---

const Navbar = ({ onNavigate, currentAccent }: { onNavigate: (cat: string) => void, currentAccent: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  const categories = [
    "Browse Library", "Reading Lists", "Membership", "Bestsellers", "Authors", "New Releases"
  ];

  return (
    <nav className="fixed top-0 left-0 w-full z-40 bg-white/70 backdrop-blur-md px-6 md:px-12 py-4 flex items-center justify-between border-b border-gray-100">
      <div 
        className="flex items-center gap-2 cursor-pointer group"
        onClick={() => onNavigate("Home")}
      >
        <div 
          className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors duration-500"
          style={{ backgroundColor: currentAccent }}
        >
          <BookOpen className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-bold tracking-tight">Book Pallet</span>
      </div>

      <div className="hidden lg:flex items-center gap-6 text-sm font-medium text-gray-500">
        {categories.map((cat) => (
          <button 
            key={cat}
            onClick={() => onNavigate(cat)}
            className="hover:text-black transition-colors px-2 py-1 relative group"
          >
            {cat}
            <span 
              className="absolute bottom-0 left-0 w-0 h-0.5 transition-all group-hover:w-full"
              style={{ backgroundColor: currentAccent }}
            ></span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button className="p-2 rounded-full hover:bg-gray-100 transition-colors">
          <User className="w-5 h-5 text-gray-600" />
        </button>
        <button className="p-2 rounded-full hover:bg-gray-100 transition-colors">
          <Settings className="w-5 h-5 text-gray-600" />
        </button>
        <button 
          className="lg:hidden p-2 rounded-full hover:bg-gray-100"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 w-full bg-white shadow-xl lg:hidden flex flex-col p-6 gap-4 border-t border-gray-100">
          {categories.map(cat => (
            <button key={cat} onClick={() => { onNavigate(cat); setIsOpen(false); }} className="text-left text-lg font-medium py-2">
              {cat}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
};

const SpeechBubble = ({ text, bgColor, position }: { text: string, bgColor: string, position: string }) => {
  return (
    <div className={`absolute ${position} z-30 transition-all duration-700 animate-bounce`}>
      <div 
        className="text-white px-5 py-2 rounded-full text-sm font-semibold shadow-lg relative whitespace-nowrap transition-colors duration-500"
        style={{ backgroundColor: bgColor }}
      >
        {text}
        <div 
          className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px]"
          style={{ borderTopColor: bgColor }}
        ></div>
      </div>
    </div>
  );
};

// Fix: Defining an interface for ArtCardProps to avoid the 'key' property error in JSX mapping.
interface ArtCardProps {
  isbn: string;
  rotate: string;
  zIndex: number;
  className?: string;
}

// Fix: Explicitly using React.FC to handle React-specific props like 'key' correctly.
const ArtCard: React.FC<ArtCardProps> = ({ isbn, rotate, zIndex, className }) => {
  const imageUrl = `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`;
  
  return (
    <div 
      className={`relative w-40 h-56 md:w-48 md:h-64 lg:w-56 lg:h-80 rounded-lg overflow-hidden shadow-2xl transition-transform duration-500 hover:scale-105 hover:z-50 cursor-pointer bg-gray-200 ${rotate} ${className}`}
      style={{ zIndex }}
    >
      <img 
        src={imageUrl} 
        alt="Book Cover" 
        className="w-full h-full object-cover"
        loading="lazy"
        onError={(e) => {
          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1543004471-cc3ad77f985a?auto=format&fit=crop&q=80&w=600&h=800';
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"></div>
    </div>
  );
};

const Showcase = ({ content }: { content: LandingContent }) => {
  return (
    <div className="relative mt-12 md:mt-24 w-full max-w-6xl mx-auto flex flex-wrap justify-center items-center gap-0 h-[400px] md:h-[500px]">
      <SpeechBubble text={content.genreBubbles[0]} bgColor={content.accentColor} position="top-[10%] left-[15%] md:left-[20%]" />
      <SpeechBubble text={content.genreBubbles[1]} bgColor="#f43f5e" position="top-[15%] right-[10%] md:right-[15%]" />

      {content.isbns.map((isbn, idx) => {
        const rotations = ["-rotate-12", "-rotate-6", "rotate-0", "rotate-3", "rotate-6", "rotate-12"];
        const zIndices = [10, 20, 30, 40, 30, 20];
        const extraClasses = idx === 3 ? "translate-y-4" : "";
        return (
          <ArtCard 
            key={`${isbn}-${idx}`} 
            isbn={isbn} 
            rotate={rotations[idx]} 
            zIndex={zIndices[idx]} 
            className={`-mr-12 md:-mr-16 lg:-mr-20 ${extraClasses}`} 
          />
        );
      })}
    </div>
  );
};

const GeneratingOverlay = () => (
  <div className="fixed inset-0 z-50 bg-white/80 backdrop-blur-xl flex flex-col items-center justify-center animate-in fade-in duration-500">
    <div className="relative">
      <div className="w-24 h-24 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin"></div>
      <div className="absolute inset-0 flex items-center justify-center">
        <Sparkles className="w-8 h-8 text-indigo-600 animate-pulse" />
      </div>
    </div>
    <h2 className="mt-8 text-2xl font-bold tracking-tight text-gray-900">Scanning the Library...</h2>
    <p className="mt-2 text-gray-500 font-medium">Gemini is curating your custom landing page.</p>
  </div>
);

const App: React.FC = () => {
  const [content, setContent] = useState<LandingContent>(DEFAULT_CONTENT);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateNewLanding = async (category: string) => {
    if (category === "Home") {
      setContent(DEFAULT_CONTENT);
      return;
    }

    setIsGenerating(true);
    try {
      // Fix: Following the @google/genai guideline to use process.env.API_KEY directly.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Generate a landing page configuration for a premium book discovery site for the category: "${category}". 
        Return strictly JSON with the following structure:
        {
          "heroTitle": "Catchy short title (max 8 words)",
          "heroDescription": "Compelling description (max 25 words)",
          "accentColor": "A premium CSS hex color (e.g. #4f46e5)",
          "genreBubbles": ["Two", "Genres"],
          "isbns": ["6 valid real ISBN-13 strings for famous books in this category"]
        }`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              heroTitle: { type: Type.STRING },
              heroDescription: { type: Type.STRING },
              accentColor: { type: Type.STRING },
              genreBubbles: { type: Type.ARRAY, items: { type: Type.STRING } },
              isbns: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["heroTitle", "heroDescription", "accentColor", "genreBubbles", "isbns"]
          }
        }
      });

      // Fix: Access response.text as a property, not a method, as per guidelines.
      const data = JSON.parse(response.text || "{}");
      if (data.heroTitle) {
        setContent(data);
      }
    } catch (error) {
      console.error("Generation failed", error);
      // Fallback behavior if API fails
      setContent({
        ...DEFAULT_CONTENT,
        heroTitle: `Discover the best in ${category}`,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 overflow-x-hidden transition-colors duration-1000">
      {isGenerating && <GeneratingOverlay />}
      
      <Navbar onNavigate={generateNewLanding} currentAccent={content.accentColor} />

      <main className="container mx-auto px-6 text-center">
        <section className="max-w-5xl mx-auto mb-8 animate-in slide-in-from-bottom-4 duration-700">
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight text-gray-900 leading-[1.1] mb-8 transition-all">
            {content.heroTitle}
          </h1>
          <p className="text-gray-600 text-lg md:text-xl font-medium max-w-2xl mx-auto">
            {content.heroDescription}
          </p>
        </section>

        <section className="relative overflow-visible pb-12">
          <Showcase content={content} />
        </section>

        <section className="flex flex-col md:flex-row items-center justify-center gap-4 mt-12">
          <button 
            className="text-white px-10 py-4 rounded-full font-semibold text-lg transition-all shadow-xl hover:shadow-2xl flex items-center gap-2 group"
            style={{ backgroundColor: content.accentColor }}
          >
            Start Reading Now
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <button className="bg-white border border-gray-200 text-gray-900 px-10 py-4 rounded-full font-semibold text-lg hover:bg-gray-50 transition-all shadow-sm flex items-center gap-2">
            <Book className="w-5 h-5" />
            Join Book Club
          </button>
        </section>
      </main>

      <footer className="mt-24 text-center text-gray-400 text-sm">
        <div className="flex justify-center gap-6 mb-4">
          <a href="#" className="hover:text-gray-600 transition-colors">Twitter</a>
          <a href="#" className="hover:text-gray-600 transition-colors">Goodreads</a>
          <a href="#" className="hover:text-gray-600 transition-colors">Instagram</a>
        </div>
        <p>© 2025 Book Pallet Studio. Powered by Gemini.</p>
      </footer>
    </div>
  );
};

export default App;
