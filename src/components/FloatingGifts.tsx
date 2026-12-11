"use client";

import React, { useMemo } from "react";
import { useChristmas } from "@/components/context/ChristmasContext";

/**
 * Decoración navideña flotante ("Floating Gifts").
 *
 * - No interactiva: el contenedor lleva `pointer-events-none`, así que nunca
 *   bloquea botones, inputs ni el scroll de la página.
 * - Económica: anima únicamente `transform` y `opacity` (compuestas por la GPU),
 *   con un número pequeño de elementos y sin JavaScript por frame.
 * - Se puede desactivar globalmente desde el sidebar (solo admin).
 * - Se desactiva con `prefers-reduced-motion`.
 */

type GiftKind = "gift" | "candy" | "ornament" | "snowflake" | "star";

type GiftPalette = {
    box: string;
    lid: string;
    ribbon: string;
};

const GIFT_PALETTES: GiftPalette[] = [
    { box: "#dc2626", lid: "#b91c1c", ribbon: "#facc15" }, // rojo con dorado
    { box: "#16a34a", lid: "#15803d", ribbon: "#facc15" }, // verde con dorado
    { box: "#dc2626", lid: "#b91c1c", ribbon: "#f8fafc" }, // rojo con blanco
    { box: "#0f766e", lid: "#115e59", ribbon: "#fca5a5" }, // verde azulado
];

const ORNAMENT_COLORS = ["#dc2626", "#16a34a", "#f59e0b", "#e11d48", "#0ea5e9"];

const KINDS: GiftKind[] = [
    "gift",
    "gift",
    "candy",
    "ornament",
    "ornament",
    "snowflake",
    "star",
];

type Particle = {
    left: number;
    top: number;
    size: number;
    duration: number;
    delay: number;
    drift: number;
    rotationStart: number;
    rotationMid: number;
    rotationEnd: number;
    opacity: number;
    kind: GiftKind;
    palette: GiftPalette;
    color: string;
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
        top: 6 + random() * 82,
        size: 20 + random() * 22,
        duration: 10 + random() * 12,
        delay: -random() * 22,
        drift: (random() * 2 - 1) * 100,
        rotationStart: (random() * 2 - 1) * 18,
        rotationMid: (random() * 2 - 1) * 18,
        rotationEnd: (random() * 2 - 1) * 26,
        // Más visibles que antes (0.5–0.9) pero sin tapar el contenido.
        opacity: 0.5 + random() * 0.4,
        kind: KINDS[Math.floor(random() * KINDS.length)],
        palette: GIFT_PALETTES[Math.floor(random() * GIFT_PALETTES.length)],
        color: ORNAMENT_COLORS[
            Math.floor(random() * ORNAMENT_COLORS.length)
        ],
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
            <rect x="12" y="30" width="40" height="26" rx="4" fill={palette.box} />
            {/* Tapa */}
            <rect x="9" y="21" width="46" height="11" rx="3" fill={palette.lid} />
            {/* Listón vertical */}
            <rect x="29" y="21" width="6" height="35" fill={palette.ribbon} />
            {/* Listón horizontal */}
            <rect x="9" y="25" width="46" height="3.5" fill={palette.ribbon} />
            {/* Moño */}
            <path d="M32 21c-3-8-12-11-16-8s0 9 16 8Z" fill={palette.ribbon} />
            <path d="M32 21c3-8 12-11 16-8s0 9-16 8Z" fill={palette.ribbon} />
            <circle cx="32" cy="20.5" r="3" fill={palette.lid} />
            {/* Acebo */}
            <ellipse
                cx="22"
                cy="13"
                rx="5"
                ry="2.6"
                transform="rotate(-30 22 13)"
                fill="#16a34a"
            />
            <ellipse
                cx="42"
                cy="13"
                rx="5"
                ry="2.6"
                transform="rotate(30 42 13)"
                fill="#16a34a"
            />
            <circle cx="32" cy="12" r="2.2" fill="#dc2626" />
            {/* Brillo sutil */}
            <rect
                x="15"
                y="33"
                width="5"
                height="16"
                rx="2.5"
                fill="#ffffff"
                opacity="0.2"
            />
        </svg>
    );
}

function CandyCaneIcon() {
    return (
        <svg
            viewBox="0 0 64 64"
            className="h-full w-full"
            aria-hidden="true"
            focusable="false"
        >
            <path
                d="M38 8c-10 0-17 8-17 18v24a8 8 0 0016 0"
                fill="none"
                stroke="#ffffff"
                strokeWidth="11"
                strokeLinecap="round"
            />
            <path
                d="M38 8c-10 0-17 8-17 18v24a8 8 0 0016 0"
                fill="none"
                stroke="#dc2626"
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray="6 8"
            />
            <path
                d="M38 8c-10 0-17 8-17 18v24a8 8 0 0016 0"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.5"
            />
        </svg>
    );
}

function OrnamentIcon({ color }: { color: string }) {
    return (
        <svg
            viewBox="0 0 64 64"
            className="h-full w-full"
            aria-hidden="true"
            focusable="false"
        >
            <rect x="28" y="3" width="8" height="8" rx="2" fill="#facc15" />
            <ellipse cx="32" cy="14" rx="9" ry="3.5" fill="#fef3c7" opacity="0.75" />
            <circle cx="32" cy="37" r="21" fill={color} />
            <circle cx="24" cy="29" r="6" fill="#ffffff" opacity="0.4" />
            <circle cx="40" cy="46" r="3" fill="#000000" opacity="0.08" />
        </svg>
    );
}

function SnowflakeIcon() {
    return (
        <svg
            viewBox="0 0 64 64"
            className="h-full w-full"
            aria-hidden="true"
            focusable="false"
            fill="none"
            stroke="#e0f2fe"
            strokeWidth="4"
            strokeLinecap="round"
        >
            <g transform="translate(32 32)">
                <path d="M0-26V26M-22.5-13L22.5 13M-22.5 13L22.5-13" />
                <path d="M0-26l-5 7M0-26l5 7M0 26l-5-7M0 26l5-7" />
                <path d="M-22.5-13l8-1M-22.5-13l-1-8M22.5 13l-8 1M22.5 13l1 8" />
                <path d="M-22.5 13l8 1M-22.5 13l-1 8M22.5-13l-8-1M22.5-13l1-8" />
            </g>
        </svg>
    );
}

function StarIcon() {
    return (
        <svg
            viewBox="0 0 64 64"
            className="h-full w-full"
            aria-hidden="true"
            focusable="false"
        >
            <polygon
                points="32,3 39,24 61,24 43,37 50,59 32,45 14,59 21,37 3,24 25,24"
                fill="#facc15"
                stroke="#f59e0b"
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <circle cx="32" cy="31" r="4" fill="#fffbeb" opacity="0.85" />
        </svg>
    );
}

function ParticleIcon({ particle }: { particle: Particle }) {
    switch (particle.kind) {
        case "candy":
            return <CandyCaneIcon />;
        case "ornament":
            return <OrnamentIcon color={particle.color} />;
        case "snowflake":
            return <SnowflakeIcon />;
        case "star":
            return <StarIcon />;
        case "gift":
        default:
            return <GiftIcon palette={particle.palette} />;
    }
}

type FloatingGiftsProps = {
    /** Cantidad de elementos. Pocos por defecto para no gastar recursos. */
    count?: number;
    className?: string;
};

export default function FloatingGifts({
    count = 16,
    className = "",
}: FloatingGiftsProps) {
    const { isChristmasEnabled } = useChristmas();
    const particles = useMemo(() => buildParticles(count), [count]);

    if (!isChristmasEnabled) return null;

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
                    "--gift-top": `${particle.top}%`,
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
                        className="floating-gift absolute -top-16 block"
                    >
                        <ParticleIcon particle={particle} />
                    </span>
                );
            })}
        </div>
    );
}
