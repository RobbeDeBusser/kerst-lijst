import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

// 👨‍👩‍👧‍👦 PAS HIER JE GEZINSLEDEN AAN!
const FAMILY = [
  { name: "Papa", color: "from-blue-500 to-blue-700" },
  { name: "Mama", color: "from-pink-500 to-pink-700" },
  { name: "Robbe", color: "from-green-500 to-green-700" },
  { name: "Brent", color: "from-purple-500 to-purple-700" },
  { name: "Janina", color: "from-yellow-600 to-yellow-800" },
];

function Home() {
  const [currentUser, setCurrentUser] = useState(
    localStorage.getItem("kerst_user") || null
  );

  const handleLogin = (name) => {
    localStorage.setItem("kerst_user", name);
    setCurrentUser(name);
  };

  const logout = () => {
    localStorage.removeItem("kerst_user");
    setCurrentUser(null);
  };

  // 🛑 DE LOGIN PAGINA (Als we nog niet weten wie je bent)
  if (!currentUser) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center p-6 text-white"
        style={{
          backgroundColor: "#8B0000",
          backgroundImage:
            "linear-gradient(to bottom right, #B22222, #8B0000), url('/src/assets/christmas-bg-pattern.svg')",
          backgroundBlendMode: "overlay",
          backgroundSize: "cover, 100px 100px",
        }}
      >
        <h1
          className="text-5xl font-bold mb-8 text-yellow-300 drop-shadow-lg"
          style={{ fontFamily: '"Mountains of Christmas", serif' }}
        >
          Wie ben jij?
        </h1>
        <div className="grid grid-cols-1 gap-4 w-full max-w-md">
          {FAMILY.map((member) => (
            <button
              key={member.name}
              onClick={() => handleLogin(member.name)}
              className="bg-white text-red-800 font-bold text-2xl py-4 rounded-xl shadow-lg hover:scale-105 transition transform border-b-4 border-red-900"
              style={{ fontFamily: '"Mountains of Christmas", serif' }}
            >
              🎅 Ik ben {member.name}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ✅ DE NORMALE HOME PAGINA (Als we weten wie je bent)
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden text-white"
      // OPMERKING: De globale background in index.css regelt de kleur, maar we laten dit staan voor zekerheid
    >
      <div className="absolute top-4 right-4 z-20">
        <button
          onClick={logout}
          className="bg-black/30 hover:bg-black/50 text-white text-sm px-3 py-1 rounded-full backdrop-blur-sm border border-white/20"
        >
          Niet {currentUser}? Uitloggen
        </button>
      </div>

      <div className="relative z-10 max-w-5xl w-full flex flex-col items-center">
        <h1
          className="text-6xl md:text-9xl text-yellow-300 font-bold mb-4 drop-shadow-lg text-center leading-tight"
          style={{ fontFamily: '"Mountains of Christmas", serif' }}
        >
          Kerstmis 2025
        </h1>

        <p
          className="text-white text-xl md:text-2xl mb-8 font-bold tracking-wider text-center drop-shadow-md"
          style={{ fontFamily: '"Mountains of Christmas", serif' }}
        >
          Hoi {currentUser}! Voor wie zoeken we cadeautjes?
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 w-full px-4">
          {FAMILY.map((member) => (
            <Link
              key={member.name}
              to={`/list/${member.name}`}
              className={`group relative overflow-hidden rounded-3xl shadow-2xl transition-all duration-300 hover:-translate-y-2 hover:shadow-yellow-300/40 border-4 border-white/20 hover:border-yellow-300`}
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${member.color} opacity-90 group-hover:opacity-100 transition-opacity`}
              ></div>
              <div className="relative p-8 flex flex-col items-center justify-center h-full min-h-[220px]">
                <div className="text-6xl mb-4 transform group-hover:scale-125 transition-transform duration-300 drop-shadow-md">
                  {member.name === currentUser ? "📝" : "🎁"}
                </div>
                <span
                  className="text-4xl text-white font-bold drop-shadow-md"
                  style={{ fontFamily: '"Mountains of Christmas", serif' }}
                >
                  {member.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Home;
