import { Link } from "react-router-dom";
import { FAMILY } from "./family";
import { useAuth } from "./AuthContext";

function Home() {
  const { user, ready, login, logout } = useAuth();

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center text-yellow-300 text-2xl font-kerst">
        Even laden…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 sm:p-6 text-white relative z-10">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <p className="text-yellow-200/90 text-base sm:text-lg mb-2 tracking-wide">
              Kerstlijst 2026
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold text-yellow-300 font-kerst">
              Wie ben jij?
            </h1>
            <p className="mt-3 text-white/80 text-sm sm:text-base">
              Kies eerlijk je eigen naam
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:gap-4">
            {FAMILY.map((member) => (
              <button
                key={member.name}
                type="button"
                onClick={() => login(member.name)}
                className="login-btn bg-white text-red-800 font-bold text-xl sm:text-2xl py-3.5 sm:py-4 rounded-xl shadow-md border-b-4 border-red-900 font-kerst"
              >
                Ik ben {member.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 sm:p-6 relative text-white">
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20">
        <button
          type="button"
          onClick={logout}
          className="bg-black/30 hover:bg-black/50 text-white text-xs sm:text-sm px-3 py-1.5 rounded-full backdrop-blur-sm border border-white/20"
        >
          Niet {user}? Uitloggen
        </button>
      </div>

      <div className="relative z-10 max-w-6xl w-full flex flex-col items-center">
        <div className="text-center mb-8 sm:mb-10">
          <div className="text-4xl sm:text-5xl mb-3" aria-hidden="true">
            🎄
          </div>
          <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl text-yellow-300 font-bold leading-tight font-kerst">
            Kerstmis 2026
          </h1>
          <p className="text-white text-lg sm:text-xl md:text-2xl mt-3 sm:mt-4 font-bold tracking-wide font-kerst">
            Hoi {user}! Voor wie zoeken we cadeautjes?
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 sm:gap-6 lg:gap-8 w-full">
          {FAMILY.map((member) => (
            <Link
              key={member.name}
              to={`/list/${member.name}`}
              className="person-tile group relative overflow-hidden rounded-2xl sm:rounded-3xl shadow-xl border-4 border-white/20 hover:border-yellow-300 w-full max-w-[280px] sm:max-w-[260px] md:w-[220px] lg:w-[240px]"
            >
              <div
                className={`absolute inset-0 bg-gradient-to-br ${member.color} opacity-90 group-hover:opacity-100 transition-opacity`}
              />
              <div className="relative px-6 py-8 sm:p-8 flex flex-col items-center justify-center min-h-[180px] sm:min-h-[220px]">
                <div className="text-5xl sm:text-6xl mb-3 sm:mb-4 transition-transform duration-300 group-hover:scale-110">
                  {member.name === user ? "📝" : "🎁"}
                </div>
                <span className="text-3xl sm:text-4xl text-white font-bold font-kerst">
                  {member.name}
                </span>
                {member.name === user && (
                  <span className="mt-2 text-xs sm:text-sm text-white/90 bg-black/20 px-2 py-0.5 rounded-full">
                    Jouw lijstje
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Home;
