"use client";
import React from "react";
import {
    InformationCircleIcon,
    ExclamationTriangleIcon,
    ShieldExclamationIcon,
    XMarkIcon,
} from "@heroicons/react/24/outline";

export type AnnouncementKind = "INFO" | "WARNING" | "URGENT";

export const ANNOUNCEMENT_KINDS: Record<
    AnnouncementKind,
    {
        label: string;
        Icon: typeof InformationCircleIcon;
        // Banner
        surface: string;
        accent: string;
        iconWrap: string;
        title: string;
        body: string;
        // Chips / badges en el panel de administración
        badge: string;
        dot: string;
    }
> = {
    INFO: {
        label: "Información",
        Icon: InformationCircleIcon,
        surface:
            "bg-gradient-to-r from-sky-50 via-white to-white dark:from-sky-950/60 dark:via-gray-900 dark:to-gray-900 border-sky-200/70 dark:border-sky-900",
        accent: "bg-sky-500",
        iconWrap:
            "bg-sky-100 text-sky-600 ring-sky-200 dark:bg-sky-900/60 dark:text-sky-300 dark:ring-sky-800",
        title: "text-sky-950 dark:text-sky-100",
        body: "text-slate-600 dark:text-slate-300",
        badge: "bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-900/40 dark:text-sky-300 dark:ring-sky-400/30",
        dot: "bg-sky-500",
    },
    WARNING: {
        label: "Advertencia",
        Icon: ExclamationTriangleIcon,
        surface:
            "bg-gradient-to-r from-amber-50 via-white to-white dark:from-amber-950/50 dark:via-gray-900 dark:to-gray-900 border-amber-200/70 dark:border-amber-900",
        accent: "bg-amber-500",
        iconWrap:
            "bg-amber-100 text-amber-600 ring-amber-200 dark:bg-amber-900/60 dark:text-amber-300 dark:ring-amber-800",
        title: "text-amber-950 dark:text-amber-100",
        body: "text-slate-600 dark:text-slate-300",
        badge: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-900/40 dark:text-amber-300 dark:ring-amber-400/30",
        dot: "bg-amber-500",
    },
    URGENT: {
        label: "Urgente",
        Icon: ShieldExclamationIcon,
        surface:
            "bg-gradient-to-r from-rose-50 via-white to-white dark:from-rose-950/60 dark:via-gray-900 dark:to-gray-900 border-rose-200/70 dark:border-rose-900",
        accent: "bg-rose-600",
        iconWrap:
            "bg-rose-100 text-rose-600 ring-rose-200 dark:bg-rose-900/60 dark:text-rose-300 dark:ring-rose-800",
        title: "text-rose-950 dark:text-rose-100",
        body: "text-slate-600 dark:text-slate-300",
        badge: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-900/40 dark:text-rose-300 dark:ring-rose-400/30",
        dot: "bg-rose-600",
    },
};

export const normalizeKind = (type?: string): AnnouncementKind => {
    const t = String(type || "").replace("A_", "") as AnnouncementKind;
    return ANNOUNCEMENT_KINDS[t] ? t : "INFO";
};

interface Props {
    type?: string;
    title?: string;
    message: string;
    endDate?: string;
    onDismiss?: () => void;
    compact?: boolean;
}

const formatUntil = (iso?: string) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString("es-PE", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });
};

/** Anuncio con el estilo que ven los usuarios en la parte superior. */
function AnnouncementBanner({
    type,
    title,
    message,
    endDate,
    onDismiss,
    compact,
}: Props) {
    const kind = ANNOUNCEMENT_KINDS[normalizeKind(type)];
    const { Icon } = kind;
    const heading = title?.trim() || kind.label;
    const until = formatUntil(endDate);

    return (
        <div
            role={normalizeKind(type) === "URGENT" ? "alert" : "status"}
            className={`relative flex items-start gap-3 overflow-hidden border-b ${kind.surface} ${
                compact ? "px-3 py-2.5" : "px-4 py-3 sm:px-6"
            }`}
        >
            <span
                aria-hidden
                className={`absolute inset-y-0 left-0 w-1 ${kind.accent}`}
            />
            <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ${kind.iconWrap}`}
            >
                <Icon className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <p className={`text-sm font-semibold ${kind.title}`}>
                        {heading}
                    </p>
                    {until && (
                        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                            Vigente hasta {until}
                        </span>
                    )}
                </div>
                <p
                    className={`mt-0.5 whitespace-pre-line text-sm leading-relaxed ${kind.body}`}
                >
                    {message || "El contenido del anuncio aparecerá aquí."}
                </p>
            </div>
            {onDismiss && (
                <button
                    type="button"
                    onClick={onDismiss}
                    aria-label="Ocultar anuncio"
                    className="-mr-1 rounded-md p-1.5 text-slate-400 transition hover:bg-black/5 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-slate-200"
                >
                    <XMarkIcon className="h-4 w-4" />
                </button>
            )}
        </div>
    );
}

export default AnnouncementBanner;
