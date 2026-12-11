"use client";
import React, { useMemo, useState } from "react";
import { useMutation } from "@apollo/client";
import { toast } from "react-toastify";
import {
    MagnifyingGlassIcon,
    PencilSquareIcon,
    TrashIcon,
    GlobeAmericasIcon,
    BuildingOffice2Icon,
    CalendarDaysIcon,
    MegaphoneIcon,
} from "@heroicons/react/24/outline";
import {
    ANNOUNCEMENT_KINDS,
    normalizeKind,
} from "@/components/AnnouncementBanner";
import { Switch } from "./AnnouncementForm";
import {
    DELETE_ANNOUNCEMENT,
    GET_ALL_ANNOUNCEMENTS,
    IAnnouncement,
    STATUS_META,
    UPDATE_ANNOUNCEMENT,
    AnnouncementStatus,
    formatDateTime,
    getStatus,
} from "./queries";

interface Props {
    announcements: IAnnouncement[];
    loading: boolean;
    authContext: any;
    onEdit: (a: IAnnouncement) => void;
    onCreate: () => void;
}

type StatusFilter = "all" | AnnouncementStatus;
type ScopeFilter = "all" | "global" | "company";

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "Todos" },
    { value: "live", label: "En vivo" },
    { value: "scheduled", label: "Programados" },
    { value: "off", label: "Desactivados" },
    { value: "expired", label: "Vencidos" },
];

function AnnouncementList({
    announcements,
    loading,
    authContext,
    onEdit,
    onCreate,
}: Props) {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState<StatusFilter>("all");
    const [scope, setScope] = useState<ScopeFilter>("all");
    const [pendingId, setPendingId] = useState<number | null>(null);
    const [toDelete, setToDelete] = useState<IAnnouncement | null>(null);

    const refetch = {
        context: authContext,
        refetchQueries: [
            { query: GET_ALL_ANNOUNCEMENTS, context: authContext },
        ],
    };
    const [updateAnnouncement] = useMutation(UPDATE_ANNOUNCEMENT, {
        context: authContext,
    });
    const [deleteAnnouncement, { loading: deleting }] = useMutation(
        DELETE_ANNOUNCEMENT,
        refetch
    );

    const now = Date.now();
    const counts = useMemo(() => {
        const c: Record<StatusFilter, number> = {
            all: announcements.length,
            live: 0,
            scheduled: 0,
            off: 0,
            expired: 0,
        };
        announcements.forEach((a) => c[getStatus(a, now)]++);
        return c;
    }, [announcements, now]);

    const visible = useMemo(() => {
        const term = search.trim().toLowerCase();
        return announcements.filter((a) => {
            if (status !== "all" && getStatus(a, now) !== status) return false;
            if (scope === "global" && a.company) return false;
            if (scope === "company" && !a.company) return false;
            if (!term) return true;
            return [
                a.title,
                a.message,
                a.company?.businessName,
                a.company?.doc,
            ]
                .filter(Boolean)
                .some((v) => String(v).toLowerCase().includes(term));
        });
    }, [announcements, search, status, scope, now]);

    const toggle = async (a: IAnnouncement) => {
        setPendingId(a.id);
        try {
            // La respuesta trae el anuncio completo y Apollo actualiza la
            // caché: el interruptor cambia sin recargar la lista.
            await updateAnnouncement({
                variables: { id: a.id, isActive: !a.isActive },
                optimisticResponse: {
                    updateAnnouncement: {
                        __typename: "UpdateAnnouncement",
                        announcement: {
                            __typename: "AnnouncementType",
                            ...a,
                            company: a.company
                                ? { __typename: "CompanyType", ...a.company }
                                : null,
                            isActive: !a.isActive,
                        },
                    },
                },
            });
            toast.success(
                a.isActive ? "Anuncio desactivado" : "Anuncio activado",
                { autoClose: 1500 }
            );
        } catch (error: any) {
            toast.error(error?.message || "No se pudo cambiar el estado");
        } finally {
            setPendingId(null);
        }
    };

    const confirmDelete = async () => {
        if (!toDelete) return;
        try {
            await deleteAnnouncement({ variables: { id: toDelete.id } });
            toast.success("Anuncio eliminado");
            setToDelete(null);
        } catch (error: any) {
            toast.error(error?.message || "No se pudo eliminar");
        }
    };

    return (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
            {/* Barra de filtros */}
            <div className="flex flex-col gap-3 border-b border-slate-200 p-4 dark:border-slate-800 lg:flex-row lg:items-center lg:justify-between">
                <nav className="-mb-px flex gap-1 overflow-x-auto">
                    {STATUS_TABS.map((t) => {
                        const active = status === t.value;
                        return (
                            <button
                                key={t.value}
                                type="button"
                                onClick={() => setStatus(t.value)}
                                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                                    active
                                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                                        : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                                }`}
                            >
                                {t.label}
                                <span
                                    className={`rounded-full px-1.5 text-[11px] tabular-nums ${
                                        active
                                            ? "bg-white/20 dark:bg-slate-900/10"
                                            : "bg-slate-100 dark:bg-slate-800"
                                    }`}
                                >
                                    {counts[t.value]}
                                </span>
                            </button>
                        );
                    })}
                </nav>
                <div className="flex flex-col gap-2 sm:flex-row">
                    <select
                        value={scope}
                        onChange={(e) =>
                            setScope(e.target.value as ScopeFilter)
                        }
                        className="rounded-lg border-0 bg-white py-2 pl-3 pr-8 text-sm text-slate-700 ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-indigo-600 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700"
                    >
                        <option value="all">Todos los alcances</option>
                        <option value="global">Globales</option>
                        <option value="company">Por empresa</option>
                    </select>
                    <div className="relative">
                        <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar anuncio o empresa"
                            className="w-full rounded-lg border-0 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-600 dark:bg-slate-800 dark:text-white dark:ring-slate-700 sm:w-64"
                        />
                    </div>
                </div>
            </div>

            {/* Contenido */}
            {loading && !announcements.length ? (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <li key={i} className="flex animate-pulse gap-4 p-5">
                            <div className="h-10 w-10 rounded-lg bg-slate-200 dark:bg-slate-800" />
                            <div className="flex-1 space-y-2">
                                <div className="h-3 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
                                <div className="h-3 w-2/3 rounded bg-slate-100 dark:bg-slate-800/60" />
                            </div>
                        </li>
                    ))}
                </ul>
            ) : !visible.length ? (
                <div className="flex flex-col items-center px-6 py-16 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                        <MegaphoneIcon className="h-6 w-6 text-slate-400" />
                    </span>
                    <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">
                        {announcements.length
                            ? "Ningún anuncio coincide con los filtros"
                            : "Aún no hay anuncios"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {announcements.length
                            ? "Prueba con otro estado, alcance o búsqueda."
                            : "Publica el primero para comunicarte con tus usuarios."}
                    </p>
                    {!announcements.length && (
                        <button
                            type="button"
                            onClick={onCreate}
                            className="mt-5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
                        >
                            Nuevo anuncio
                        </button>
                    )}
                </div>
            ) : (
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {visible.map((a) => {
                        const kind = ANNOUNCEMENT_KINDS[normalizeKind(a.messageType)];
                        const st = STATUS_META[getStatus(a, now)];
                        return (
                            <li
                                key={a.id}
                                className={`group relative flex flex-col gap-4 p-5 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40 sm:flex-row sm:items-center ${
                                    a.isActive ? "" : "opacity-70"
                                }`}
                            >
                                <span
                                    aria-hidden
                                    className={`absolute inset-y-4 left-0 w-1 rounded-r ${kind.accent}`}
                                />
                                <span
                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ${kind.iconWrap}`}
                                >
                                    <kind.Icon className="h-5 w-5" />
                                </span>

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                            {a.title?.trim() || kind.label}
                                        </h3>
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${st.className}`}
                                        >
                                            <span
                                                className={`h-1.5 w-1.5 rounded-full ${st.dot}`}
                                            />
                                            {st.label}
                                        </span>
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${kind.badge}`}
                                        >
                                            {kind.label}
                                        </span>
                                    </div>
                                    <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                                        {a.message}
                                    </p>
                                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                                        <span className="inline-flex items-center gap-1">
                                            {a.company ? (
                                                <>
                                                    <BuildingOffice2Icon className="h-3.5 w-3.5" />
                                                    <span className="font-medium text-slate-700 dark:text-slate-300">
                                                        {a.company.businessName}
                                                    </span>
                                                    {a.company.doc && (
                                                        <span>
                                                            · {a.company.doc}
                                                        </span>
                                                    )}
                                                </>
                                            ) : (
                                                <>
                                                    <GlobeAmericasIcon className="h-3.5 w-3.5" />
                                                    Todas las empresas
                                                </>
                                            )}
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <CalendarDaysIcon className="h-3.5 w-3.5" />
                                            {formatDateTime(a.startDate)} →{" "}
                                            {formatDateTime(a.endDate)}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1 sm:pl-4">
                                    <div className="mr-2 flex items-center gap-2">
                                        <span className="hidden text-xs text-slate-500 dark:text-slate-400 md:inline">
                                            {a.isActive ? "Activo" : "Inactivo"}
                                        </span>
                                        <Switch
                                            checked={a.isActive}
                                            disabled={pendingId === a.id}
                                            onChange={() => toggle(a)}
                                            label={
                                                a.isActive
                                                    ? "Desactivar anuncio"
                                                    : "Activar anuncio"
                                            }
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => onEdit(a)}
                                        title="Editar"
                                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                    >
                                        <PencilSquareIcon className="h-5 w-5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setToDelete(a)}
                                        title="Eliminar"
                                        className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                                    >
                                        <TrashIcon className="h-5 w-5" />
                                    </button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}

            {/* Confirmación de borrado */}
            {toDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
                        onClick={() => !deleting && setToDelete(null)}
                    />
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900"
                    >
                        <div className="flex gap-4">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-900/40">
                                <TrashIcon className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                            </span>
                            <div>
                                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                                    Eliminar anuncio
                                </h3>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    Se eliminará «
                                    {toDelete.title?.trim() ||
                                        toDelete.message.slice(0, 60)}
                                    » de forma permanente. Si solo quieres
                                    ocultarlo, desactívalo.
                                </p>
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={() => setToDelete(null)}
                                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-800"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={confirmDelete}
                                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-500 disabled:opacity-60"
                            >
                                {deleting ? "Eliminando..." : "Eliminar"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AnnouncementList;
