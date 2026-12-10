import { Fragment, useRef } from "react";
import fond from "./fond.png";

const TITLE = "Présentation React";

const Home = () => {
    const titleRef = useRef(null);

    // Le poids et la largeur de chaque lettre dépendent de sa distance au curseur
    const set = (x, y, rad) => {
        if (!titleRef.current) return;
        const letters = titleRef.current.querySelectorAll("[data-letter]");
        for (const s of letters) {
            const r = s.getBoundingClientRect();
            const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
            const k = Math.exp(-(d * d) / (2 * rad * rad));
            s.style.fontVariationSettings =
                '"wght" ' + Math.round(200 + 700 * k) + ', "wdth" ' + Math.round(50 + 100 * k);
        }
    };

    // Rayon d'influence proportionnel à la taille du texte
    const getRadius = () =>
        parseFloat(getComputedStyle(titleRef.current).fontSize) * 1.1;

    const reset = () => set(-9999, -9999, 1);

    return (
        <div
            className="relative isolate flex justify-center items-center bg-cover bg-center bg-no-repeat w-full h-screen"
            style={{ backgroundImage: `url(${fond})` }}
        >
            <h1
                ref={titleRef}
                aria-label={TITLE}
                onPointerMove={(e) => set(e.clientX, e.clientY, getRadius())}
                onPointerLeave={reset}
                className="relative z-10 text-blue-600 font-extrabold uppercase text-[7rem] md:text-[10rem] leading-none tracking-tight p-8 select-none"
                style={{ fontFamily: "'Roboto Flex', system-ui, sans-serif" }}
            >
                {TITLE.split(" ").map((word, wi, words) => (
                    <Fragment key={wi}>
                        <span className="inline-block whitespace-nowrap">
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

        </div>
    );
};

export default Home;
