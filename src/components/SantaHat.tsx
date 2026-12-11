"use client";

/**
 * Gorrito navideño decorativo para superponer sobre el logo.
 * Es puramente decorativo (aria-hidden) y no captura eventos.
 */
export default function SantaHat({ className = "" }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 120 84"
            className={className}
            aria-hidden="true"
            focusable="false"
        >
            <defs>
                <linearGradient id="santa-hat-red" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f87171" />
                    <stop offset="55%" stopColor="#ef4444" />
                    <stop offset="100%" stopColor="#b91c1c" />
                </linearGradient>
                <linearGradient id="santa-hat-fur" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#e2e8f0" />
                </linearGradient>
            </defs>

            {/* Cono del gorro */}
            <path
                d="M20 60C18 34 42 12 72 8c22-3 38 6 43 16-15-3-29 2-41 14-10 10-18 18-26 22Z"
                fill="url(#santa-hat-red)"
            />
            {/* Sombra suave del pliegue */}
            <path
                d="M58 20c-12 8-22 22-32 34 8-3 15-9 22-18 8-9 16-14 26-16-5-2-11-2-16 0Z"
                fill="#dc2626"
                opacity="0.45"
            />
            {/* Banda de peluche */}
            <rect
                x="10"
                y="54"
                width="52"
                height="18"
                rx="9"
                fill="url(#santa-hat-fur)"
            />
            <rect
                x="16"
                y="58"
                width="40"
                height="10"
                rx="5"
                fill="#ffffff"
                opacity="0.35"
            />
            {/* Pompón */}
            <circle cx="115" cy="24" r="11" fill="url(#santa-hat-fur)" />
            <circle cx="111" cy="20" r="4" fill="#ffffff" opacity="0.7" />
        </svg>
    );
}
