import { useState, useEffect } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// Le "worker" est le moteur qui lit le PDF en arrière-plan
pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

const PdfReader = ({ file, onClose }) => {
    const [i, setI] = useState(0);          // page affichée (0 = première)
    const [total, setTotal] = useState(0);  // nombre de pages
    const [ratio, setRatio] = useState(16 / 9); // largeur / hauteur d'une page
    const [win, setWin] = useState({ w: window.innerWidth, h: window.innerHeight });

    // Flèches gauche/droite pour changer de page, Échap pour fermer
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") onClose();
            if (!total) return;
            if (e.key === "ArrowRight") setI((n) => Math.min(n + 1, total - 1));
            if (e.key === "ArrowLeft") setI((n) => Math.max(n - 1, 0));
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [total, onClose]);

    // On suit la taille de la fenêtre pour que la page y tienne en entier
    useEffect(() => {
        const onResize = () => setWin({ w: window.innerWidth, h: window.innerHeight });
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, []);

    // Plus grande largeur possible sans dépasser en largeur ni en hauteur
    const width = Math.floor(Math.min(win.w * 0.96, (win.h - 80) * ratio));

    return (
        <div className="fixed inset-0 bg-black flex flex-col items-center justify-center">
            <button
                onClick={onClose}
                className="absolute top-4 right-4 z-10 rounded-full border border-white/40 px-4 py-2 text-sm text-white hover:bg-white hover:text-black transition"
            >
                ✕ Fermer
            </button>

            <Document file={file} onLoadSuccess={({ numPages }) => setTotal(numPages)}>
                {/* react-pdf compte les pages à partir de 1, d'où le i + 1 */}
                <Page
                    pageNumber={i + 1}
                    width={width}
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                    onLoadSuccess={(p) => setRatio(p.originalWidth / p.originalHeight)}
                />
            </Document>

            <p className="mt-3 text-white/70 text-sm">
                {total ? `${i + 1} / ${total}` : "Chargement…"}
            </p>
        </div>
    );
};

export default PdfReader;
