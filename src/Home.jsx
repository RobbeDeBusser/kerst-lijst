import { Link } from "react-router-dom";

// Pas hier je gezinsleden aan!
const FAMILY = [
  { name: "Papa", color: "bg-blue-600" },
  { name: "Mama", color: "bg-pink-600" },
  { name: "Robbe", color: "bg-green-600" },
  { name: "Brent", color: "bg-purple-600" },
  { name: "Janina", color: "bg-yellow-600" },
];

function Home() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden text-white"
      // HIER IS DE MAGIE: Dezelfde achtergrond als de andere pagina's
      style={{
        backgroundImage:
          "linear-gradient(to bottom right, #EF4444, #b53535), url(/src/assets/christmas-bg-pattern.svg)",
        backgroundBlendMode: "overlay",
        backgroundSize: "cover, 100px 100px",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="relative z-10 max-w-5xl w-full flex flex-col items-center">
        {/* Titel */}
        <h1
          className="text-6xl md:text-9xl text-yellow-300 font-bold mb-4 drop-shadow-lg text-center leading-tight"
          style={{ fontFamily: '"Mountains of Christmas", serif' }}
        >
          Kerstmis 2025
        </h1>

        <p
          className="text-white text-xl md:text-2xl mb-12 font-bold tracking-wider text-center max-w-lg drop-shadow-md"
          style={{ fontFamily: '"Mountains of Christmas", serif' }}
        >
          Voor welk lijstje kom je kijken?
        </p>

        {/* HET GRID: Kaarten */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 w-full px-4">
          {FAMILY.map((member) => (
            <Link
              key={member.name}
              to={`/list/${member.name}`}
              className={`group relative overflow-hidden rounded-3xl shadow-2xl transition-all duration-300 hover:-translate-y-2 hover:shadow-yellow-300/40 border-4 border-white/20 hover:border-yellow-300`}
            >
              {/* De gekleurde achtergrond kaart */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${member.color} opacity-90 group-hover:opacity-100 transition-opacity`}
              ></div>

              {/* Inhoud van de kaart */}
              <div className="relative p-8 flex flex-col items-center justify-center h-full min-h-[220px]">
                <div className="text-6xl mb-4 transform group-hover:scale-125 transition-transform duration-300 drop-shadow-md">
                  🎁
                </div>
                <span
                  className="text-4xl text-white font-bold drop-shadow-md"
                  style={{ fontFamily: '"Mountains of Christmas", serif' }}
                >
                  {member.name}
                </span>

                {/* Shine effect */}
                <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-20 group-hover:animate-shine" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Home;
