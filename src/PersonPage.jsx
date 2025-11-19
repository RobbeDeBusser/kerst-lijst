import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "./supabaseClient";

function PersonPage() {
  const { name } = useParams();
  const [gifts, setGifts] = useState([]);
  const [newItem, setNewItem] = useState({
    title: "",
    link: "",
    is_surprise: false,
  });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const currentUser = localStorage.getItem("kerst_user");
  const isMyList =
    currentUser && name && currentUser.toLowerCase() === name.toLowerCase();

  useEffect(() => {
    fetchGifts();
  }, [name]);

  const fetchGifts = async () => {
    const { data } = await supabase
      .from("gifts")
      .select("*")
      .eq("person", name)
      .order("created_at", { ascending: false });

    setGifts(data || []);
  };

  const addGift = async (e) => {
    e.preventDefault();
    if (!newItem.title) return;

    // EXTRA CHECK: Is het wel een foto?
    if (imageFile && !imageFile.type.startsWith("image/")) {
      alert("Ho ho ho! 🎅 Je mag alleen foto's uploaden (jpg, png, etc).");
      return;
    }

    setLoading(true);

    let imageUrl = null;
    if (imageFile) {
      const fileName = `${Date.now()}_${imageFile.name}`;
      await supabase.storage.from("gift-images").upload(fileName, imageFile);
      const { data } = supabase.storage
        .from("gift-images")
        .getPublicUrl(fileName);
      imageUrl = data.publicUrl;
    }

    await supabase.from("gifts").insert([
      {
        title: newItem.title,
        link: newItem.link,
        person: name,
        image_url: imageUrl,
        is_surprise: newItem.is_surprise,
      },
    ]);

    setNewItem({ title: "", link: "", is_surprise: false });
    setImageFile(null);
    fetchGifts();
    setLoading(false);
  };

  const toggleClaim = async (id, currentStatus) => {
    const buyerName = !currentStatus ? currentUser : null;

    await supabase
      .from("gifts")
      .update({
        claimed: !currentStatus,
        bought_by: buyerName,
      })
      .eq("id", id);

    fetchGifts();
  };

  const deleteGift = async (id) => {
    if (confirm("Weggooien?")) {
      await supabase.from("gifts").delete().eq("id", id);
      fetchGifts();
    }
  };

  const visibleGifts = gifts.filter((gift) => {
    if (isMyList && gift.is_surprise) return false;
    return true;
  });

  return (
    <div className="min-h-screen p-4 pb-32 relative text-gray-800">
      <div className="max-w-6xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pt-4 gap-4">
          <Link
            to="/"
            className="self-start bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold py-3 px-6 rounded-full shadow-xl transform hover:scale-105 transition-all duration-300 border-2 border-yellow-300 flex items-center gap-3 text-lg"
            style={{ fontFamily: '"Mountains of Christmas", serif' }}
          >
            <span className="text-yellow-300 text-2xl drop-shadow-md">🎄</span>{" "}
            Terug naar Overzicht{" "}
            <span className="text-yellow-300 text-2xl drop-shadow-md">🎁</span>
          </Link>
          <h1
            className="text-5xl md:text-7xl text-yellow-300 font-bold drop-shadow-lg text-center md:text-right"
            style={{ fontFamily: '"Mountains of Christmas", serif' }}
          >
            {isMyList ? "Mijn Lijstje" : `Lijstje van ${name}`}
          </h1>
        </div>

        <div className="bg-white/95 backdrop-blur-lg p-6 rounded-3xl border-4 border-red-300 shadow-2xl mb-12 transform transition hover:scale-[1.01]">
          <h2
            className="text-3xl font-bold text-red-700 mb-5 flex items-center gap-3"
            style={{ fontFamily: '"Mountains of Christmas", serif' }}
          >
            {isMyList
              ? "✨ Zet iets op je lijstje"
              : `🤫 Voeg een idee toe voor ${name}`}
          </h2>

          <form onSubmit={addGift} className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row gap-4">
              <input
                type="text"
                placeholder="Wat wil je hebben?"
                className="flex-1 bg-red-50 text-red-900 placeholder-red-400 p-4 rounded-xl border border-red-200 focus:border-green-500 outline-none transition text-lg"
                value={newItem.title}
                onChange={(e) =>
                  setNewItem({ ...newItem, title: e.target.value })
                }
              />
              <input
                type="url"
                placeholder="Link (optioneel)"
                className="flex-1 md:flex-none md:w-1/3 bg-red-50 text-red-900 placeholder-red-400 p-4 rounded-xl border border-red-200 focus:border-green-500 outline-none transition text-lg"
                value={newItem.link}
                onChange={(e) =>
                  setNewItem({ ...newItem, link: e.target.value })
                }
              />
            </div>
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <label className="w-full md:w-auto flex-1 cursor-pointer bg-red-100 hover:bg-red-200 text-red-700 py-3 px-4 rounded-xl border-2 border-red-300 transition text-center md:text-left text-lg font-semibold flex items-center justify-center gap-2">
                📷 {imageFile ? "Foto gekozen!" : "Foto toevoegen"}
                {/* HIER IS DE UPDATE: accept="image/*" toegevoegd! */}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setImageFile(e.target.files[0])}
                />
              </label>

              {!isMyList && (
                <label className="flex items-center gap-2 bg-yellow-100 px-4 py-3 rounded-xl border-2 border-yellow-300 cursor-pointer text-yellow-800 font-bold select-none">
                  <input
                    type="checkbox"
                    className="w-6 h-6 accent-green-600"
                    checked={newItem.is_surprise}
                    onChange={(e) =>
                      setNewItem({ ...newItem, is_surprise: e.target.checked })
                    }
                  />
                  🤫 Geheim?
                </label>
              )}
              <button
                disabled={loading}
                className="w-full md:w-auto bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-4 px-8 rounded-xl shadow-xl transform hover:scale-105 transition-all disabled:opacity-50 border-b-4 border-green-800"
              >
                {loading ? "Bezig..." : "✨ Toevoegen"}
              </button>
            </div>
          </form>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {visibleGifts.map((gift) => (
            <div
              key={gift.id}
              className={`bg-white rounded-2xl overflow-hidden shadow-xl flex flex-col relative group transition-all duration-500 border-4 ${
                gift.claimed ? "border-green-400" : "border-yellow-400"
              } ${
                gift.claimed && !isMyList
                  ? "opacity-90 scale-95"
                  : "hover:-translate-y-2"
              }`}
            >
              <button
                onClick={() => deleteGift(gift.id)}
                className="absolute top-3 right-3 bg-white/90 p-2 rounded-full shadow-lg text-red-500 hover:text-red-700 z-20 transition md:opacity-0 md:group-hover:opacity-100"
              >
                🗑️
              </button>

              {gift.is_surprise && (
                <div className="absolute top-3 left-3 bg-purple-600 text-white text-xs font-bold px-2 py-1 rounded shadow z-20 border border-white">
                  🤫 VERRASSING
                </div>
              )}

              <div className="aspect-square bg-red-50 relative overflow-hidden">
                {gift.image_url ? (
                  <img
                    src={gift.image_url}
                    className={`w-full h-full object-cover transition duration-700 ${
                      gift.claimed && !isMyList
                        ? "grayscale"
                        : "group-hover:scale-110"
                    }`}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-6xl text-red-300">
                    🎁
                  </div>
                )}

                {gift.claimed && !isMyList && (
                  <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center backdrop-blur-[2px] z-10 p-4 text-center">
                    <span className="text-green-300 font-bold border-4 border-green-300 px-4 py-1 rounded-lg -rotate-12 text-xl tracking-wider shadow-xl bg-black/40 mb-2">
                      GEKOCHT!
                    </span>
                    <span className="text-white font-bold text-lg drop-shadow-md font-serif">
                      door{" "}
                      {gift.bought_by === currentUser ? "jou" : gift.bought_by}
                    </span>
                  </div>
                )}
              </div>

              <div className="p-5 flex flex-col flex-grow">
                <h3
                  className={`font-bold text-xl text-red-800 mb-1 leading-tight ${
                    gift.claimed && !isMyList
                      ? "line-through decoration-2 decoration-green-500"
                      : ""
                  }`}
                  style={{ fontFamily: '"Mountains of Christmas", serif' }}
                >
                  {gift.title}
                </h3>

                <div className="flex-grow"></div>

                <div className="mt-4 space-y-3">
                  {gift.link && (
                    <a
                      href={gift.link}
                      target="_blank"
                      className="block w-full text-center text-blue-700 bg-blue-100 py-3 rounded-lg text-sm font-bold hover:bg-blue-200 transition shadow-sm"
                    >
                      Bekijk Website 🔗
                    </a>
                  )}

                  {!isMyList && (
                    <button
                      onClick={() => toggleClaim(gift.id, gift.claimed)}
                      className={`w-full py-3 rounded-xl font-bold text-sm shadow-md transition-all transform active:scale-95 border-b-4 ${
                        gift.claimed
                          ? "bg-gray-200 text-gray-600 border-gray-400 hover:bg-gray-300"
                          : "bg-yellow-400 text-yellow-900 border-yellow-600 hover:bg-yellow-300"
                      }`}
                    >
                      {gift.claimed
                        ? "↩️ Oeps, terugzetten"
                        : "🛒 Ik koop dit!"}
                    </button>
                  )}

                  {isMyList && (
                    <div className="text-center text-gray-400 text-sm italic py-2">
                      Jij ziet niet wat er al gekocht is 🤫
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {visibleGifts.length === 0 && (
          <div className="text-center py-20 bg-white/10 rounded-xl mt-10 backdrop-blur-sm border border-white/20">
            <p className="text-white text-xl font-serif">
              Nog niets op deze lijst...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default PersonPage;
