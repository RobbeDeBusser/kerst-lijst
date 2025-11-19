import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "./supabaseClient";

function PersonPage() {
  const { name } = useParams();
  const [gifts, setGifts] = useState([]);
  const [newItem, setNewItem] = useState({ title: "", link: "" });
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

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
      },
    ]);

    setNewItem({ title: "", link: "" });
    setImageFile(null);
    fetchGifts();
    setLoading(false);
  };

  const toggleClaim = async (id, currentStatus) => {
    await supabase
      .from("gifts")
      .update({ claimed: !currentStatus })
      .eq("id", id);
    fetchGifts();
  };

  const deleteGift = async (id) => {
    if (confirm("Weggooien?")) {
      await supabase.from("gifts").delete().eq("id", id);
      fetchGifts();
    }
  };

  return (
    // FULL KERST ACHTERGROND!
    <div
      className="min-h-screen p-4 pb-32 relative text-gray-800"
      style={{
        backgroundImage:
          "linear-gradient(to bottom right, #EF4444, #b53535), url(/src/assets/christmas-bg-pattern.svg)", // Je hebt een kerstpatroon nodig!
        backgroundBlendMode: "overlay",
        backgroundSize: "cover, 100px 100px", // Patroon grootte
        backgroundAttachment: "fixed",
      }}
    >
      {/* Fallback voor het patroon als je die niet hebt */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
          backgroundSize: "30px 30px",
          zIndex: -1,
        }}
      ></div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header met navigatie */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pt-4 gap-4">
          <Link
            to="/"
            className="self-start bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold py-3 px-6 rounded-full shadow-xl transform hover:scale-105 transition-all duration-300 border-2 border-yellow-300 flex items-center gap-3 text-lg"
            style={{ fontFamily: '"Mountains of Christmas", serif' }} // Kerstlettertype
          >
            <span className="text-yellow-300 text-3xl drop-shadow-md">🎄</span>
            Terug naar Overzicht
            <span className="text-yellow-300 text-3xl drop-shadow-md">🎁</span>
          </Link>
          <h1
            className="text-5xl md:text-7xl text-yellow-300 font-bold drop-shadow-lg text-center md:text-right"
            style={{ fontFamily: '"Mountains of Christmas", serif' }}
          >
            {name}'s Lijstje
          </h1>
        </div>

        {/* FORMULIER: Meer kerst! */}
        <div className="bg-white/95 backdrop-blur-lg p-6 rounded-3xl border-4 border-red-300 shadow-2xl mb-12 transform transition hover:scale-[1.01]">
          <h2
            className="text-3xl font-bold text-red-700 mb-5 flex items-center gap-3"
            style={{ fontFamily: '"Mountains of Christmas", serif' }}
          >
            ✨ Wens toevoegen
          </h2>

          <form onSubmit={addGift} className="flex flex-col gap-4">
            {/* Input velden */}
            <div className="flex flex-col md:flex-row gap-4">
              <input
                type="text"
                placeholder="Wat wil je hebben?"
                className="flex-1 bg-red-50 text-red-900 placeholder-red-400 p-4 rounded-xl border border-red-200 focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none transition text-lg"
                value={newItem.title}
                onChange={(e) =>
                  setNewItem({ ...newItem, title: e.target.value })
                }
              />
              <input
                type="url"
                placeholder="Link (https://...)"
                className="flex-1 md:flex-none md:w-1/3 bg-red-50 text-red-900 placeholder-red-400 p-4 rounded-xl border border-red-200 focus:border-green-500 outline-none transition text-lg"
                value={newItem.link}
                onChange={(e) =>
                  setNewItem({ ...newItem, link: e.target.value })
                }
              />
            </div>

            {/* Upload en knop */}
            <div className="flex flex-col md:flex-row gap-4 items-center">
              <label className="w-full md:w-auto flex-1 cursor-pointer bg-red-100 hover:bg-red-200 text-red-700 py-3 px-4 rounded-xl border-2 border-red-300 transition text-center md:text-left text-lg font-semibold flex items-center justify-center gap-2">
                🎄{" "}
                {imageFile ? "Foto gekozen!" : "Voeg een foto toe (optioneel)"}
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => setImageFile(e.target.files[0])}
                />
              </label>

              <button
                disabled={loading}
                className="w-full md:w-auto bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-4 px-8 rounded-xl shadow-xl transform hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100 border-b-4 border-green-800"
              >
                {loading ? "🎅 Wens toevoegen..." : "✨ Op de lijst!"}
              </button>
            </div>
          </form>
        </div>

        {/* HET LIJSTJE */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {gifts.map((gift) => (
            <div
              key={gift.id}
              className={`bg-white rounded-2xl overflow-hidden shadow-xl flex flex-col relative group transition-all duration-500 border-4 ${
                gift.claimed
                  ? "opacity-60 scale-95 border-green-400"
                  : "hover:-translate-y-2 border-yellow-400"
              }`}
            >
              {/* Delete knop (blijft op mobiel altijd zichtbaar, op desktop bij hover) */}
              <button
                onClick={() => deleteGift(gift.id)}
                className="absolute top-3 right-3 bg-white/90 p-2 rounded-full shadow-lg text-red-500 hover:text-red-700 z-20 transition md:opacity-0 md:group-hover:opacity-100"
              >
                🗑️
              </button>

              {/* Foto Container */}
              <div className="aspect-square bg-red-50 relative overflow-hidden">
                {gift.image_url ? (
                  <img
                    src={gift.image_url}
                    className={`w-full h-full object-cover transition duration-700 ${
                      gift.claimed ? "grayscale" : "group-hover:scale-110"
                    }`}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-6xl text-red-300">
                    🎁
                  </div>
                )}

                {/* Claim Overlay */}
                {gift.claimed && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm z-10">
                    <span className="text-green-300 font-bold border-4 border-green-300 px-6 py-2 rounded-lg -rotate-12 text-2xl tracking-wider shadow-xl bg-black/40">
                      GEKOCHT!
                    </span>
                  </div>
                )}
              </div>

              {/* Tekst Gedeelte */}
              <div className="p-5 flex flex-col flex-grow">
                <h3
                  className={`font-bold text-xl text-red-800 mb-1 leading-tight ${
                    gift.claimed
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

                  <button
                    onClick={() => toggleClaim(gift.id, gift.claimed)}
                    className={`w-full py-3 rounded-xl font-bold text-sm shadow-md transition-all transform active:scale-95 border-b-4 ${
                      gift.claimed
                        ? "bg-gray-200 text-gray-600 border-gray-400 hover:bg-gray-300"
                        : "bg-yellow-400 text-yellow-900 border-yellow-600 hover:bg-yellow-300"
                    }`}
                  >
                    {gift.claimed ? "↩️ Oeps, terugzetten" : "🛒 Ik koop dit!"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {gifts.length === 0 && (
          <div className="text-center py-20 bg-white/10 rounded-xl mt-10 backdrop-blur-sm border border-white/20">
            <div className="text-6xl mb-4 animate-bounce text-yellow-300">
              🎄
            </div>
            <p className="text-white text-xl font-serif">
              Nog geen wensen op de lijst van {name}...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default PersonPage;
