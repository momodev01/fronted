import fond from "./fond.png";
// Charge le lecteur PDF uniquement lorsque l'utilisateur ouvre un fichier.
import { lazy, Suspense } from "react";

const PdfReader = lazy(() => import("./PdfReader"));
import { useRef, useState, Fragment } from "react"; // MODIFIÉ : + useState

const TITLE = "Ma présentation React";

const Home = () => {
    // Référence vers le titre pour accéder directement à chacune de ses lettres.
    const titleRef = useRef(null);
    const [file, setFile] = useState(null);          // AJOUT : le PDF choisi

    // Le poids et la largeur de chaque lettre dépendent de sa distance au curseur
    const set = (x, y, rad) => {
        // La référence n'existe pas encore lors du premier rendu.
        if (!titleRef.current) return;
        // Chaque lettre est animée séparément grâce à l'attribut data-letter.
        const letters = titleRef.current.querySelectorAll("[data-letter]");
        for (const s of letters) {
            // Calcule la distance entre le curseur et le centre de la lettre.
            const r = s.getBoundingClientRect();
            const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
            const k = Math.exp(-(d * d) / (2 * rad * rad));
            // Modifie l'épaisseur et la largeur de la police variable.
            s.style.fontVariationSettings =
                '"wght" ' + Math.round(200 + 700 * k) + ', "wdth" ' + Math.round(50 + 100 * k);
        }
    };

    // Rayon d'influence proportionnel à la taille du texte
    const getRadius = () =>
        parseFloat(getComputedStyle(titleRef.current).fontSize) * 1.1;

    // Éloigne virtuellement le curseur pour réinitialiser l'animation.
    const reset = () => set(-9999, -9999, 1);

    // AJOUT : appelée quand l'utilisateur choisit un fichier
    const onFile = (e) => {
        const f = e.target.files[0];
        // Réinitialise l'input pour pouvoir sélectionner à nouveau le même fichier.
        e.target.value = ""; // permet de rouvrir le même fichier plus tard
        if (f) setFile(f);
    };

    // AJOUT : si un PDF est ouvert, on affiche le lecteur à la place de l'accueil
    if (file) {
        // Pendant le chargement du composant lazy, affiche un écran d'attente.
        return (
            <Suspense fallback={<div className="fixed inset-0 flex items-center justify-center bg-black text-white">Chargement du lecteur…</div>}>
                <PdfReader file={file} onClose={() => setFile(null)} />
            </Suspense>
        );
    }

    return (
        <div
            // Le conteneur occupe toute la fenêtre et centre le contenu.
            // MODIFIÉ : + flex-col gap-8 pour placer le bouton sous le titre
            className="relative isolate flex flex-col gap-8 justify-center items-center bg-cover bg-center bg-no-repeat w-full h-screen"
            style={{ backgroundImage: `url(${fond})` }}
            onPointerMove={(e) => set(e.clientX, e.clientY, getRadius())}
            onPointerLeave={reset}
        >
            <h1
                ref={titleRef}
                aria-label={TITLE}
                className="relative z-10 text-white font-extrabold uppercase text-[7rem] md:text-[10rem] leading-none tracking-tight p-8 select-none"
                style={{ fontFamily: "'Roboto Flex', system-ui, sans-serif" }}
            >
                {/* Chaque mot reste regroupé pour éviter une coupure au milieu du mot. */}
                {TITLE.split(" ").map((word, wi, words) => (
                    <Fragment key={wi}>
                        <span className="inline-block whitespace-nowrap">
                            {/* Chaque caractère est séparé pour pouvoir être animé. */}
                            {[...word].map((c, i) => (
                                <span
                                    key={i}
                                    data-letter
                                    aria-hidden="true"
                                    className="inline-block"
                                    style={{ fontVariationSettings: '"wght" 200, "wdth" 50' }}
                                >
                                    {c}
                                </span>
                            ))}
                        </span>
                        {wi < words.length - 1 && " "}
                    </Fragment>
                ))}
            </h1>

            {/* AJOUT : le bouton. Le <input> est caché, le <label> sert de bouton */}
            {/* Le label est le bouton visible et l'input caché ouvre le sélecteur de fichiers. */}
            <label className="relative z-10 cursor-pointer rounded-full border border-white/60 px-8 py-3 text-lg text-white backdrop-blur-sm hover:bg-white hover:text-black transition">
                Ouvrir la presentation
                <input
                    type="file"
                    accept="application/pdf"
                    onChange={onFile}
                    className="hidden"
                />
            </label>
        </div>
    );
};

export default Home;
