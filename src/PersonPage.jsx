import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "./supabaseClient";
import { useAuth } from "./AuthContext";

function PersonPage() {
  const { name } = useParams();
  const { user: currentUser } = useAuth();
  const [gifts, setGifts] = useState([]);
  const [newItem, setNewItem] = useState({
    title: "",
    link: "",
    is_surprise: false,
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [formError, setFormError] = useState("");
  const [dbError, setDbError] = useState("");

  const isMyList =
    currentUser && name && currentUser.toLowerCase() === name.toLowerCase();

  useEffect(() => {
    fetchGifts();
  }, [name]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return undefined;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const fetchGifts = async () => {
    setFetching(true);
    setDbError("");
    const { data, error } = await supabase
      .from("gifts")
      .select("*")
      .eq("person", name)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      setGifts([]);
      const offline =
        error.message?.includes("Failed to fetch") ||
        error.message?.includes("fetch");
      setDbError(
        offline
          ? "Database is offline. Je Supabase-project staat waarschijnlijk gepauzeerd — open het dashboard en klik op Resume."
          : "Kon de lijst niet laden. Probeer later opnieuw."
      );
    } else {
      setGifts(data || []);
    }
    setFetching(false);
  };

  const addGift = async (e) => {
    e.preventDefault();
    if (!newItem.title) return;
    setFormError("");

    if (imageFile && !imageFile.type.startsWith("image/")) {
      setFormError("Je mag alleen foto's uploaden (jpg, png, …).");
      return;
    }

    setLoading(true);

    let imageUrl = null;
    if (imageFile) {
      const fileName = `${Date.now()}_${imageFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from("gift-images")
        .upload(fileName, imageFile);
      if (uploadError) {
        setFormError("Foto uploaden mislukt. Probeer opnieuw.");
        setLoading(false);
        return;
      }
      const { data } = supabase.storage
        .from("gift-images")
        .getPublicUrl(fileName);
      imageUrl = data.publicUrl;
    }

    const { error } = await supabase.from("gifts").insert([
      {
        title: newItem.title,
        link: newItem.link,
        person: name,
        image_url: imageUrl,
        is_surprise: newItem.is_surprise,
        added_by: currentUser,
      },
    ]);

    if (error) {
      if (error.message?.includes("added_by")) {
        const { error: retryError } = await supabase.from("gifts").insert([
          {
            title: newItem.title,
            link: newItem.link,
            person: name,
            image_url: imageUrl,
            is_surprise: newItem.is_surprise,
          },
        ]);
        if (retryError) {
          setFormError("Toevoegen mislukt. Probeer opnieuw.");
          setLoading(false);
          return;
        }
      } else {
        setFormError("Toevoegen mislukt. Probeer opnieuw.");
        setLoading(false);
        return;
      }
    }

    setNewItem({ title: "", link: "", is_surprise: false });
    setImageFile(null);
    await fetchGifts();
    setLoading(false);
  };

  const toggleClaim = async (gift) => {
    if (gift.claimed) {
      if (gift.bought_by !== currentUser) return;
      await supabase
        .from("gifts")
        .update({ claimed: false, bought_by: null })
        .eq("id", gift.id);
    } else {
      await supabase
        .from("gifts")
        .update({ claimed: true, bought_by: currentUser })
        .eq("id", gift.id);
    }
    fetchGifts();
  };

  const canDelete = (gift) => {
    if (isMyList && !gift.is_surprise) return true;
    if (gift.added_by && gift.added_by === currentUser) return true;
    if (!gift.added_by && !isMyList) return true;
    return false;
  };

  const canUnclaim = (gift) => gift.bought_by === currentUser;

  const deleteGift = async (gift) => {
    if (!canDelete(gift)) return;
    if (confirm("Weggooien?")) {
      await supabase.from("gifts").delete().eq("id", gift.id);
      fetchGifts();
    }
  };

  const visibleGifts = gifts.filter((gift) => {
    if (isMyList && gift.is_surprise) return false;
    return true;
  });

  return (
    <div className="min-h-screen px-4 sm:px-6 py-5 sm:py-8 pb-24 relative text-gray-800">
      <div className="max-w-5xl mx-auto relative z-10">
        {/* Topbar */}
        <div className="flex items-center justify-between gap-3 mb-6 sm:mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-white/95 hover:text-yellow-200 font-kerst text-base sm:text-lg transition"
          >
            <span aria-hidden="true">←</span>
            <span>Overzicht</span>
          </Link>
          <span className="text-white/70 text-xs sm:text-sm">
            {currentUser}
          </span>
        </div>

        {/* Title */}
        <header className="text-center mb-8 sm:mb-10">
          <h1 className="text-4xl sm:text-5xl md:text-6xl text-yellow-300 font-bold font-kerst leading-tight">
            {isMyList ? "Mijn Lijstje" : `Lijstje van ${name}`}
          </h1>
          <p className="mt-2 text-white/85 text-sm sm:text-base">
            {isMyList
              ? "Wat staat er op jouw wishlist?"
              : `Ideeën voor ${name}`}
          </p>
        </header>

        {/* Wishlist form card — centred, max ~640px */}
        <div className="max-w-xl mx-auto mb-10 sm:mb-12">
          <div className="wishlist-card">
            <div className="overflow-hidden rounded-2xl">
              <div className="px-5 sm:px-6 pt-5 sm:pt-6 pb-2">
                <h2 className="text-2xl sm:text-3xl font-bold text-red-800 font-kerst">
                  {isMyList
                    ? "Zet iets op je lijstje"
                    : `Voeg iets toe voor ${name}`}
                </h2>
              </div>

              <form
                onSubmit={addGift}
                className="px-5 sm:px-6 pb-5 sm:pb-6 flex flex-col gap-4"
              >
                <label className="flex flex-col gap-1.5">
                  <span className="field-label">Wat wil je?</span>
                  <input
                    type="text"
                    required
                    placeholder={
                      isMyList
                        ? "Bijv. warme sokken, een boek…"
                        : `Bijv. iets leuks voor ${name}…`
                    }
                    className="field-input text-lg"
                    value={newItem.title}
                    onChange={(e) =>
                      setNewItem({ ...newItem, title: e.target.value })
                    }
                  />
                </label>

                <div className="flex flex-col sm:flex-row gap-3 sm:gap-3 sm:items-end">
                  <label className="flex flex-col gap-1.5 flex-1 min-w-0">
                    <span className="field-label">
                      Link{" "}
                      <span className="font-normal text-red-400/80">
                        optioneel
                      </span>
                    </span>
                    <input
                      type="url"
                      placeholder="https://…"
                      className="field-input"
                      value={newItem.link}
                      onChange={(e) =>
                        setNewItem({ ...newItem, link: e.target.value })
                      }
                    />
                  </label>

                  <div className="flex items-end gap-2 shrink-0">
                    {imagePreview && (
                      <div className="relative">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-12 h-12 object-cover rounded-lg border border-red-200"
                        />
                        <button
                          type="button"
                          onClick={() => setImageFile(null)}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white text-xs leading-none font-bold shadow"
                          aria-label="Foto verwijderen"
                        >
                          ×
                        </button>
                      </div>
                    )}
                    <label className="cursor-pointer inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-700 px-3.5 py-3 rounded-xl border border-red-200 transition text-sm font-semibold whitespace-nowrap">
                      <span aria-hidden="true">📷</span>
                      <span>{imageFile ? "Wijzig" : "Foto"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          setImageFile(e.target.files[0] || null)
                        }
                      />
                    </label>
                  </div>
                </div>

                {!isMyList && (
                  <label className="flex items-center gap-2.5 cursor-pointer select-none w-fit text-sm text-red-900/80">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-green-600 rounded"
                      checked={newItem.is_surprise}
                      onChange={(e) =>
                        setNewItem({
                          ...newItem,
                          is_surprise: e.target.checked,
                        })
                      }
                    />
                    <span>
                      Geheim — {name} mag dit niet zien
                    </span>
                  </label>
                )}

                <button
                  type="submit"
                  disabled={loading || !newItem.title.trim()}
                  className="group w-full mt-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-bold py-3.5 rounded-xl shadow-md transition-all duration-200 disabled:opacity-45 disabled:cursor-not-allowed border-b-4 border-green-800 hover:border-green-700 hover:-translate-y-0.5 active:translate-y-0 active:border-b-2 text-lg font-kerst"
                >
                  <span className="inline-flex items-center justify-center gap-2">
                    {loading ? (
                      "Even geduld…"
                    ) : (
                      <>
                        <span
                          className="transition-transform group-hover:scale-110 group-hover:rotate-6"
                          aria-hidden="true"
                        >
                          🎁
                        </span>
                        <span>Op het lijstje!</span>
                      </>
                    )}
                  </span>
                </button>

                {formError && (
                  <p className="text-red-600 font-semibold text-sm">
                    {formError}
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>

        {dbError && (
          <div className="max-w-xl mx-auto mb-8 rounded-2xl border border-yellow-300/80 bg-black/35 p-5 text-center text-white backdrop-blur-sm">
            <p className="text-base font-semibold mb-2">{dbError}</p>
            <a
              href="https://supabase.com/dashboard/project/tsaxxizzpgugtyqgopan"
              target="_blank"
              rel="noreferrer"
              className="inline-block mt-1 underline text-yellow-300 hover:text-yellow-200"
            >
              Open Supabase-project
            </a>
            <button
              type="button"
              onClick={fetchGifts}
              className="ml-4 underline text-white/90 hover:text-white"
            >
              Opnieuw proberen
            </button>
          </div>
        )}

        {/* Gifts / empty */}
        {fetching ? (
          <p className="text-center text-white/90 text-xl py-12 font-kerst">
            Lijst laden…
          </p>
        ) : visibleGifts.length === 0 && !dbError ? (
          <div className="text-center py-10 sm:py-14 px-4">
            <div className="text-6xl sm:text-7xl mb-4 anim-bob" aria-hidden="true">
              🎁
            </div>
            <p className="text-white text-xl sm:text-2xl font-kerst mb-2">
              Nog niets hier…
            </p>
            <p className="text-white/75 text-sm sm:text-base max-w-xs mx-auto">
              {isMyList
                ? "↑ Voeg hierboven je eerste wens toe"
                : `↑ Ken je iets leuks voor ${name}? Zet het bovenaan`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 pt-2">
            {visibleGifts.map((gift) => (
              <div
                key={gift.id}
                className={`gift-card bg-white rounded-2xl shadow-lg flex flex-col relative group overflow-hidden border-2 ${
                  gift.claimed ? "border-green-400" : "border-yellow-300/90"
                } ${gift.claimed && !isMyList ? "opacity-90" : ""}`}
              >
                <div className="flex flex-col flex-grow">
                  {canDelete(gift) && (
                    <button
                      type="button"
                      onClick={() => deleteGift(gift)}
                      className="absolute top-3 right-3 bg-white/95 p-2 rounded-full shadow-md text-red-500 hover:text-red-700 z-20 transition opacity-100 md:opacity-0 md:group-hover:opacity-100"
                      aria-label="Verwijderen"
                    >
                      🗑️
                    </button>
                  )}

                  {gift.is_surprise && (
                    <div className="absolute top-3 left-3 bg-purple-600 text-white text-[10px] sm:text-xs font-bold px-2 py-1 rounded shadow z-20">
                      VERRASSING
                    </div>
                  )}

                  <div className="aspect-[4/3] bg-red-50 relative overflow-hidden">
                    {gift.image_url ? (
                      <img
                        src={gift.image_url}
                        alt={gift.title}
                        className={`w-full h-full object-cover transition duration-500 ${
                          gift.claimed && !isMyList
                            ? "grayscale"
                            : "group-hover:scale-105"
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl text-red-200">
                        🎁
                      </div>
                    )}

                    {gift.claimed && !isMyList && (
                      <div className="absolute inset-0 bg-black/55 flex flex-col items-center justify-center z-10 p-4 text-center">
                        <span className="text-green-300 font-bold border-2 border-green-300 px-3 py-1 rounded-lg -rotate-12 text-lg tracking-wider bg-black/30 mb-2">
                          GEKOCHT!
                        </span>
                        <span className="text-white font-bold text-base font-kerst">
                          door{" "}
                          {gift.bought_by === currentUser
                            ? "jou"
                            : gift.bought_by}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex flex-col flex-grow">
                    <h3
                      className={`font-bold text-lg text-red-800 leading-snug font-kerst ${
                        gift.claimed && !isMyList
                          ? "line-through decoration-2 decoration-green-500"
                          : ""
                      }`}
                    >
                      {gift.title}
                    </h3>

                    <div className="flex-grow" />

                    <div className="mt-3 space-y-2">
                      {gift.link && (
                        <a
                          href={gift.link}
                          target="_blank"
                          rel="noreferrer"
                          className="block w-full text-center text-red-800 bg-red-50 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-100 transition"
                        >
                          Bekijk website →
                        </a>
                      )}

                      {!isMyList && !gift.claimed && (
                        <button
                          type="button"
                          onClick={() => toggleClaim(gift)}
                          className="w-full py-3 rounded-xl font-bold text-sm shadow-sm transition-all active:scale-95 border-b-4 bg-yellow-400 text-yellow-950 border-yellow-600 hover:bg-yellow-300"
                        >
                          Ik koop dit!
                        </button>
                      )}

                      {!isMyList && gift.claimed && canUnclaim(gift) && (
                        <button
                          type="button"
                          onClick={() => toggleClaim(gift)}
                          className="w-full py-3 rounded-xl font-bold text-sm shadow-sm transition-all active:scale-95 border-b-4 bg-gray-100 text-gray-600 border-gray-300 hover:bg-gray-200"
                        >
                          Oeps, terugzetten
                        </button>
                      )}

                      {isMyList && (
                        <p className="text-center text-gray-400 text-xs italic py-1">
                          Jij ziet niet wat er al gekocht is
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default PersonPage;
