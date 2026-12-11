"use client";

import { useChristmas } from "@/components/context/ChristmasContext";

/**
 * Guirnalda navideña decorativa para la parte superior del panel.
 *
 * - `pointer-events-none`: nunca bloquea botones ni filtros.
 * - SVG sin `viewBox` (coordenadas en píxeles): la rama y las esferas
 *   mantienen su tamaño y proporción en cualquier ancho de pantalla.
 * - Patrón repetido estático: no consume CPU/GPU por frame.
 * - Se oculta si la decoración está desactivada.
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
                width="100%"
                height={44}
                className="block h-11 w-full"
                role="presentation"
            >
                <defs>
                    <pattern
                        id="christmas-garland-pattern"
                        width="160"
                        height="44"
                        patternUnits="userSpaceOnUse"
                    >
                        {/* Rama de pino base (visible en toda la guirnalda) */}
                        <path
                            d="M0 7q40 6 80 0t80 0"
                            fill="none"
                            stroke="#166534"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                        />

                        {/* Agujas de pino */}
                        <g fill="#16a34a">
                            <ellipse
                                cx="14"
                                cy="8"
                                rx="8"
                                ry="2.7"
                                transform="rotate(20 14 8)"
                            />
                            <ellipse
                                cx="26"
                                cy="9"
                                rx="8"
                                ry="2.7"
                                transform="rotate(-20 26 9)"
                            />
                            <ellipse
                                cx="70"
                                cy="8"
                                rx="8"
                                ry="2.7"
                                transform="rotate(20 70 8)"
                            />
                            <ellipse
                                cx="82"
                                cy="7"
                                rx="8"
                                ry="2.7"
                                transform="rotate(-20 82 7)"
                            />
                            <ellipse
                                cx="134"
                                cy="8"
                                rx="8"
                                ry="2.7"
                                transform="rotate(20 134 8)"
                            />
                            <ellipse
                                cx="146"
                                cy="9"
                                rx="8"
                                ry="2.7"
                                transform="rotate(-20 146 9)"
                            />
                        </g>

                        {/* Puntitas de pino hacia arriba */}
                        <g
                            stroke="#22c55e"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                        >
                            <path d="M20 8l-4-5M20 8l0-6M20 8l4-5" />
                            <path d="M76 8l-4-5M76 8l0-6M76 8l4-5" />
                            <path d="M140 8l-4-5M140 8l0-6M140 8l4-5" />
                        </g>

                        {/* Esferas pequeñas: roja, verde y dorada */}
                        <g>
                            <line
                                x1="32"
                                y1="10"
                                x2="32"
                                y2="16"
                                stroke="#14532d"
                                strokeWidth="1.6"
                            />
                            <rect
                                x="29"
                                y="15"
                                width="6"
                                height="3"
                                rx="1"
                                fill="#facc15"
                            />
                            <circle cx="32" cy="25" r="5" fill="#dc2626" />
                            <circle
                                cx="30.3"
                                cy="23.3"
                                r="1.4"
                                fill="#fecaca"
                                opacity="0.9"
                            />
                        </g>
                        <g>
                            <line
                                x1="80"
                                y1="10"
                                x2="80"
                                y2="16"
                                stroke="#14532d"
                                strokeWidth="1.6"
                            />
                            <rect
                                x="77"
                                y="15"
                                width="6"
                                height="3"
                                rx="1"
                                fill="#fef3c7"
                            />
                            <circle cx="80" cy="25" r="5" fill="#16a34a" />
                            <circle
                                cx="78.3"
                                cy="23.3"
                                r="1.4"
                                fill="#bbf7d0"
                                opacity="0.9"
                            />
                        </g>
                        <g>
                            <line
                                x1="128"
                                y1="10"
                                x2="128"
                                y2="16"
                                stroke="#14532d"
                                strokeWidth="1.6"
                            />
                            <rect
                                x="125"
                                y="15"
                                width="6"
                                height="3"
                                rx="1"
                                fill="#fef3c7"
                            />
                            <circle cx="128" cy="25" r="5" fill="#f59e0b" />
                            <circle
                                cx="126.3"
                                cy="23.3"
                                r="1.4"
                                fill="#fffbeb"
                                opacity="0.9"
                            />
                        </g>

                        {/* Destellos */}
                        <g fill="#fde68a">
                            <circle cx="6" cy="4" r="1.4" />
                            <circle cx="102" cy="3.5" r="1.4" />
                            <circle cx="152" cy="5" r="1.4" />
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
