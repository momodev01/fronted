    // useRef crée une "référence" vers un élément HTML du DOM.
    // Au départ, la référence vaut null car le <h1> n'est pas encore rendu.
    // Après le rendu, React y placera automatiquement le véritable élément <h1>.
    // On pourra alors accéder à cet élément avec titleRef.current.
    const titleRef = useRef(null);

    // Cette fonction modifie l'apparence de chaque lettre selon sa distance
    // par rapport au curseur de la souris.
    // x et y = coordonnées du curseur dans la fenêtre du navigateur.
    // rad = rayon d'influence de l'effet.
    const set = (x, y, rad) => {
        // Si le <h1> n'existe pas encore, on arrête la fonction.
        if (!titleRef.current) return;

        // On cherche toutes les lettres qui possèdent l'attribut data-letter.
        // querySelectorAll renvoie une liste d'éléments HTML.
        const letters = titleRef.current.querySelectorAll("[data-letter]");

        // On traite chaque lettre une par une.
        for (const s of letters) {
            // getBoundingClientRect() donne la position et la taille de la lettre.
            // Exemple : r.left est sa position horizontale et r.width sa largeur.
            const r = s.getBoundingClientRect();

            // On calcule la distance entre le curseur et le centre de la lettre.
            // Math.hypot(a, b) calcule sqrt(a² + b²), donc une distance en pixels.
            const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));

            // k est un coefficient compris approximativement entre 0 et 1.
            // - Si le curseur est proche, k est proche de 1 : l'effet est fort.
            // - S'il est loin, k se rapproche de 0 : l'effet disparaît.
            // Math.exp() et la formule donnent une transition douce, sans changement brutal.
            const k = Math.exp(-(d * d) / (2 * rad * rad));

            // fontVariationSettings permet de régler les axes variables de la police.
            // wght = épaisseur : de 260 (normal) à 800 (près du curseur).
            // wdth = largeur : de 75 (condensée) à 100 (plus large).
            // Math.round() arrondit les valeurs pour obtenir des nombres entiers.
            s.style.fontVariationSettings =
                '"wght" ' + Math.round(260 + 540 * k) + ', "wdth" ' + Math.round(75 + 25 * k);
        }
    };

    // Cette fonction calcule la portée de l'effet.
    // getComputedStyle() lit les styles réellement appliqués au <h1>,
    // notamment la taille finale de la police après l'application des classes Tailwind.
    // parseFloat() transforme par exemple "128px" en 128.
    // Le facteur 1.1 rend le rayon légèrement supérieur à la taille du texte.
    const getRadius = () =>
        parseFloat(getComputedStyle(titleRef.current).fontSize) * 1.1;

    // Quand le curseur quitte le titre, on simule un curseur très éloigné.
    // Toutes les lettres reviennent donc à leur valeur de base.
    const reset = () => set(-9999, -9999, 1);

    return (
        <div className="bg-gray-400 w-full h-screen">
            <h1
                {/* Lie la référence React au titre HTML. */}
                ref={titleRef}
                {/* aria-label donne le texte complet aux lecteurs d'écran. */}
                aria-label={TITLE}
                {/*
                 * À chaque déplacement du pointeur :
                 * 1. e.clientX/e.clientY récupèrent ses coordonnées ;
                 * 2. getRadius() calcule le rayon ;
                 * 3. set() applique l'effet aux lettres.
                 */}
                onPointerMove={(e) => set(e.clientX, e.clientY, getRadius())}
                {/* Quand le pointeur sort du titre, on remet l'effet à zéro. */}
                onPointerLeave={reset}
                {/*
                 * Classes Tailwind CSS :
                 * text-7xl / md:text-9xl = grande taille ;
                 * leading-none = interligne serré ;
                 * tracking-tight = lettres rapprochées ;
                 * text-gray-900 = texte presque noir ;
                 * p-8 = marge intérieure ;
                 * select-none = empêche de sélectionner le texte.
                 */}
                className="text-7xl md:text-9xl leading-none tracking-tight text-gray-900 p-8 select-none"
                {/* La police doit être variable et posséder les axes wght et wdth. */}
                style={{ fontFamily: "'Bricolage Grotesque', system-ui, sans-serif" }}
            >
                {/* split() sépare le titre en mots, puis map() crée le JSX de chaque mot. */}
                {TITLE.split(" ").map((word, wi, words) => (
                    <Fragment key={wi}>
                        {/* Ce span garde toutes les lettres d'un mot ensemble. */}
                        <span className="inline-block whitespace-nowrap">
                            {/* [...word] transforme le mot en tableau de caractères. */}
                            {[...word].map((c, i) => (
                                <span
                                    {/* key identifie cette lettre dans la liste React. */}
                                    key={i}
                                    {/* data-letter permet à querySelectorAll() de la retrouver. */}
                                    data-letter
                                    {/* aria-label contient déjà le texte accessible complet. */}
                                    aria-hidden="true"
                                    {/* inline-block permet de modifier chaque lettre séparément. */}
                                    className="inline-block"
                                    {/* Valeurs initiales avant le déplacement du curseur. */}
                                    style={{ fontVariationSettings: '"wght" 260, "wdth" 75' }}
                                >
                                    {/* c est le caractère actuel, par exemple "m" ou "a". */}
                                    {c}
                                </span>
                            ))}
                        </span>
                        {/* Ajoute un espace entre les mots, mais pas après le dernier. */}
                        {wi < words.length - 1 && " "}
                    </Fragment>
                ))}
            </h1>
        </div>
    );
};
