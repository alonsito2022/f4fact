"use client";

import { useChristmas } from "@/components/context/ChristmasContext";

/**
 * Guirnalda navideña decorativa para la parte superior del panel.
 *
 * - `pointer-events-none`: nunca bloquea botones ni filtros.
 * - SVG estático repetido con un patrón: no consume CPU/GPU por frame.
 * - Se oculta si la decoración está desactivada o si el usuario pidió
 *   reducir el movimiento.
 */
export default function ChristmasGarland({
    className = "",
}: {
    className?: string;
}) {
    const { isChristmasEnabled } = useChristmas();

    if (!isChristmasEnabled) return null;

    return (
        <div
            aria-hidden="true"
            className={`christmas-garland pointer-events-none select-none ${className}`}
        >
            <svg
                viewBox="0 0 640 64"
                preserveAspectRatio="xMidYMid slice"
                className="h-12 w-full"
                role="presentation"
            >
                <defs>
                    <pattern
                        id="christmas-garland-pattern"
                        width="160"
                        height="64"
                        patternUnits="userSpaceOnUse"
                    >
                        {/* Rama de pino de fondo */}
                        <path
                            d="M0 10q40 8 80 0t80 0"
                            fill="none"
                            stroke="#166534"
                            strokeWidth="3"
                            strokeLinecap="round"
                        />

                        {/* Agujas / ramitas */}
                        <g fill="#16a34a">
                            <ellipse
                                cx="14"
                                cy="12"
                                rx="10"
                                ry="3.6"
                                transform="rotate(20 14 12)"
                            />
                            <ellipse
                                cx="26"
                                cy="14"
                                rx="10"
                                ry="3.6"
                                transform="rotate(-18 26 14)"
                            />
                            <ellipse
                                cx="70"
                                cy="11"
                                rx="10"
                                ry="3.6"
                                transform="rotate(18 70 11)"
                            />
                            <ellipse
                                cx="82"
                                cy="9"
                                rx="10"
                                ry="3.6"
                                transform="rotate(-20 82 9)"
                            />
                            <ellipse
                                cx="134"
                                cy="11"
                                rx="10"
                                ry="3.6"
                                transform="rotate(20 134 11)"
                            />
                            <ellipse
                                cx="146"
                                cy="13"
                                rx="10"
                                ry="3.6"
                                transform="rotate(-18 146 13)"
                            />
                        </g>

                        {/* Esferas rojas y doradas */}
                        <g>
                            <line
                                x1="48"
                                y1="15"
                                x2="48"
                                y2="24"
                                stroke="#14532d"
                                strokeWidth="2"
                            />
                            <rect
                                x="44"
                                y="22"
                                width="8"
                                height="4"
                                rx="1.5"
                                fill="#facc15"
                            />
                            <circle cx="48" cy="34" r="8.5" fill="#dc2626" />
                            <circle
                                cx="45"
                                cy="31"
                                r="2.4"
                                fill="#fecaca"
                                opacity="0.9"
                            />
                        </g>
                        <g>
                            <line
                                x1="112"
                                y1="15"
                                x2="112"
                                y2="24"
                                stroke="#14532d"
                                strokeWidth="2"
                            />
                            <rect
                                x="108"
                                y="22"
                                width="8"
                                height="4"
                                rx="1.5"
                                fill="#fef3c7"
                            />
                            <circle cx="112" cy="34" r="8.5" fill="#f59e0b" />
                            <circle
                                cx="109"
                                cy="31"
                                r="2.4"
                                fill="#fffbeb"
                                opacity="0.9"
                            />
                        </g>

                        {/* Destellos */}
                        <g fill="#fde68a">
                            <circle cx="6" cy="6" r="1.6" />
                            <circle cx="92" cy="5" r="1.6" />
                            <circle cx="152" cy="7" r="1.6" />
                        </g>
                    </pattern>
                </defs>

                <rect
                    width="100%"
                    height="100%"
                    fill="url(#christmas-garland-pattern)"
                />
            </svg>
        </div>
    );
}
