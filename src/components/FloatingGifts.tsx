"use client";

import React, { useMemo } from "react";

/**
 * Lluvia decorativa de regalos ("Floating Gifts").
 *
 * - No interactiva: el contenedor lleva `pointer-events-none`, así que nunca
 *   bloquea botones, inputs ni el scroll de la página.
 * - Económica: anima únicamente `transform` y `opacity` (compuestas por la GPU),
 *   con un número pequeño de elementos y sin JavaScript por frame.
 * - Se desactiva con `prefers-reduced-motion`.
 */

type GiftPalette = {
    box: string;
    lid: string;
    ribbon: string;
};

const PALETTES: GiftPalette[] = [
    { box: "#f43f5e", lid: "#e11d48", ribbon: "#fde047" },
    { box: "#3b82f6", lid: "#2563eb", ribbon: "#fbbf24" },
    { box: "#22c55e", lid: "#16a34a", ribbon: "#f472b6" },
    { box: "#a855f7", lid: "#7c3aed", ribbon: "#fbbf24" },
    { box: "#f97316", lid: "#ea580c", ribbon: "#fef3c7" },
    { box: "#ec4899", lid: "#db2777", ribbon: "#67e8f9" },
    { box: "#14b8a6", lid: "#0d9488", ribbon: "#fde047" },
    { box: "#6366f1", lid: "#4f46e5", ribbon: "#fda4af" },
];

type Particle = {
    left: number;
    size: number;
    duration: number;
    delay: number;
    drift: number;
    rotationStart: number;
    rotationMid: number;
    rotationEnd: number;
    opacity: number;
    palette: GiftPalette;
};

/**
 * PRNG determinista (mulberry32) para que el HTML del servidor y el del
 * cliente coincidan y no haya errores de hidratación.
 */
function createRandom(seed: number) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function buildParticles(count: number): Particle[] {
    if (count <= 0) return [];
    const random = createRandom(0x9e3779b9);

    return Array.from({ length: count }, () => ({
        left: 2 + random() * 96,
        size: 16 + random() * 20,
        duration: 20 + random() * 18,
        delay: -random() * 36,
        drift: (random() * 2 - 1) * 70,
        rotationStart: (random() * 2 - 1) * 16,
        rotationMid: (random() * 2 - 1) * 16,
        rotationEnd: (random() * 2 - 1) * 22,
        opacity: 0.24 + random() * 0.28,
        palette: PALETTES[Math.floor(random() * PALETTES.length)],
    }));
}

function GiftIcon({ palette }: { palette: GiftPalette }) {
    return (
        <svg
            viewBox="0 0 64 64"
            className="h-full w-full"
            aria-hidden="true"
            focusable="false"
        >
            {/* Caja */}
            <rect
                x="12"
                y="30"
                width="40"
                height="26"
                rx="4"
                fill={palette.box}
            />
            {/* Tapa */}
            <rect
                x="9"
                y="21"
                width="46"
                height="11"
                rx="3"
                fill={palette.lid}
            />
            {/* Listón vertical */}
            <rect
                x="29"
                y="21"
                width="6"
                height="35"
                fill={palette.ribbon}
            />
            {/* Listón horizontal */}
            <rect
                x="9"
                y="25"
                width="46"
                height="3.5"
                fill={palette.ribbon}
            />
            {/* Moño */}
            <path
                d="M32 21c-3-8-12-11-16-8s0 9 16 8Z"
                fill={palette.ribbon}
            />
            <path
                d="M32 21c3-8 12-11 16-8s0 9-16 8Z"
                fill={palette.ribbon}
            />
            <circle cx="32" cy="20.5" r="3" fill={palette.lid} />
            {/* Brillo sutil */}
            <rect
                x="15"
                y="33"
                width="5"
                height="16"
                rx="2.5"
                fill="#ffffff"
                opacity="0.18"
            />
        </svg>
    );
}

type FloatingGiftsProps = {
    /** Cantidad de regalos. Pocos por defecto para no gastar recursos. */
    count?: number;
    className?: string;
};

export default function FloatingGifts({
    count = 12,
    className = "",
}: FloatingGiftsProps) {
    const particles = useMemo(() => buildParticles(count), [count]);

    return (
        <div
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-20 select-none overflow-hidden ${className}`}
        >
            {particles.map((particle, index) => {
                const style = {
                    left: `${particle.left}%`,
                    width: `${particle.size}px`,
                    height: `${particle.size}px`,
                    animationDuration: `${particle.duration}s`,
                    animationDelay: `${particle.delay}s`,
                    "--gift-drift": `${particle.drift}px`,
                    "--gift-rot-start": `${particle.rotationStart}deg`,
                    "--gift-rot-mid": `${particle.rotationMid}deg`,
                    "--gift-rot-end": `${particle.rotationEnd}deg`,
                    "--gift-opacity": particle.opacity,
                } as React.CSSProperties;

                return (
                    <span
                        key={index}
                        style={style}
                        className="floating-gift absolute -bottom-16 block"
                    >
                        <GiftIcon palette={particle.palette} />
                    </span>
                );
            })}
        </div>
    );
}
