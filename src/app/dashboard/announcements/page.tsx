"use client";
import React, { useCallback, useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { toast } from "react-toastify";
import {
    PlusIcon,
    SignalIcon,
    ClockIcon,
    BuildingOffice2Icon,
    MegaphoneIcon,
    PowerIcon,
    LockClosedIcon,
} from "@heroicons/react/24/outline";
import { useAuth } from "@/components/providers/AuthProvider";
import AnnouncementForm from "./AnnouncementForm";
import AnnouncementList from "./AnnouncementList";
import {
    COMPANIES_QUERY,
    GET_ALL_ANNOUNCEMENTS,
    IAnnouncement,
    UPDATE_ANNOUNCEMENT,
    getStatus,
} from "./queries";

export default function AnnouncementsPage() {
    const auth = useAuth();
    const isSuperuser = !!auth?.user?.isSuperuser;
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<IAnnouncement | null>(null);
    const [confirmKill, setConfirmKill] = useState(false);
    const [killing, setKilling] = useState(false);

    const authContext = useMemo(
        () => ({
            headers: {
                "Content-Type": "application/json",
                Authorization: auth?.jwtToken ? `JWT ${auth.jwtToken}` : "",
            },
        }),
        [auth?.jwtToken]
    );

    const { data, loading, error, refetch } = useQuery(GET_ALL_ANNOUNCEMENTS, {
        context: authContext,
        skip: !auth?.jwtToken || !isSuperuser,
        fetchPolicy: "cache-and-network",
    });
    const { data: companiesData } = useQuery(COMPANIES_QUERY, {
        context: authContext,
        skip: !auth?.jwtToken || !isSuperuser,
    });
    const [updateAnnouncement] = useMutation(UPDATE_ANNOUNCEMENT, {
        context: authContext,
    });

    const announcements: IAnnouncement[] = useMemo(
        () => data?.allAnnouncements || [],
        [data]
    );
    const companies = useMemo(
        () =>
            [...(companiesData?.companies || [])].sort((a: any, b: any) =>
                (a.businessName || "").localeCompare(b.businessName || "")
            ),
        [companiesData]
    );

    const stats = useMemo(() => {
        const now = Date.now();
        const live = announcements.filter((a) => getStatus(a, now) === "live");
        return {
            total: announcements.length,
            live: live.length,
            scheduled: announcements.filter(
                (a) => getStatus(a, now) === "scheduled"
            ).length,
            companies: new Set(
                announcements
                    .filter((a) => a.company && a.isActive)
                    .map((a) => a.company!.id)
            ).size,
            activeIds: announcements
                .filter((a) => a.isActive)
                .map((a) => a.id),
        };
    }, [announcements]);

    const openCreate = useCallback(() => {
        setEditing(null);
        setFormOpen(true);
    }, []);
    const openEdit = useCallback((a: IAnnouncement) => {
        setEditing(a);
        setFormOpen(true);
    }, []);
    const closeForm = useCallback(() => setFormOpen(false), []);

    // Apaga de una vez todos los anuncios activos.
    const deactivateAll = async () => {
        setKilling(true);
        try {
            await Promise.all(
                stats.activeIds.map((id) =>
                    updateAnnouncement({ variables: { id, isActive: false } })
                )
            );
            await refetch();
            toast.success("Todos los anuncios fueron desactivados");
            setConfirmKill(false);
        } catch (e: any) {
            toast.error(e?.message || "No se pudieron desactivar todos");
        } finally {
            setKilling(false);
        }
    };

    if (auth?.status === "loading") {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
            </div>
        );
    }

    if (!isSuperuser) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                    <LockClosedIcon className="h-6 w-6 text-slate-400" />
                </span>
                <p className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">
                    Acceso restringido
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Solo los administradores pueden gestionar anuncios.
                </p>
            </div>
        );
    }

    const cards = [
        {
            label: "En vivo ahora",
            value: stats.live,
            hint: "Visibles para los usuarios",
            Icon: SignalIcon,
            tone: "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 dark:text-emerald-300",
        },
        {
            label: "Programados",
            value: stats.scheduled,
            hint: "Empiezan más adelante",
            Icon: ClockIcon,
            tone: "text-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 dark:text-indigo-300",
        },
        {
            label: "Empresas con aviso",
            value: stats.companies,
            hint: "Anuncios personalizados activos",
            Icon: BuildingOffice2Icon,
            tone: "text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-300",
        },
        {
            label: "Total",
            value: stats.total,
            hint: "Incluye desactivados y vencidos",
            Icon: MegaphoneIcon,
            tone: "text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300",
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {/* Encabezado */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                            Comunicaciones
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                            Anuncios
                        </h1>
                        <p className="mt-1 max-w-xl text-sm text-slate-500 dark:text-slate-400">
                            Publica avisos para todas las empresas o para una en
                            particular, y apágalos al instante cuando ya no
                            hagan falta.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => setConfirmKill(true)}
                            disabled={!stats.activeIds.length}
                            className="inline-flex items-center gap-2 rounded-lg bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm ring-1 ring-inset ring-slate-300 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-800"
                        >
                            <PowerIcon className="h-4 w-4" />
                            Desactivar todos
                        </button>
                        <button
                            type="button"
                            onClick={openCreate}
                            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                        >
                            <PlusIcon className="h-4 w-4" />
                            Nuevo anuncio
                        </button>
                    </div>
                </div>

                {/* Métricas */}
                <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {cards.map((c) => (
                        <div
                            key={c.label}
                            className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
                        >
                            <div className="flex items-center justify-between">
                                <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                    {c.label}
                                </dt>
                                <span
                                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${c.tone}`}
                                >
                                    <c.Icon className="h-4 w-4" />
                                </span>
                            </div>
                            <dd className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-white">
                                {loading && !data ? "–" : c.value}
                            </dd>
                            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                                {c.hint}
                            </p>
                        </div>
                    ))}
                </dl>

                {/* Lista */}
                <div className="mt-8">
                    {error && !data ? (
                        <div className="rounded-2xl bg-rose-50 p-6 text-sm text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:ring-rose-900">
                            <p className="font-semibold">
                                No se pudieron cargar los anuncios
                            </p>
                            <p className="mt-1">{error.message}</p>
                        </div>
                    ) : (
                        <AnnouncementList
                            announcements={announcements}
                            loading={loading}
                            authContext={authContext}
                            onEdit={openEdit}
                            onCreate={openCreate}
                        />
                    )}
                </div>
            </div>

            <AnnouncementForm
                open={formOpen}
                announcement={editing}
                companies={companies}
                authContext={authContext}
                onClose={closeForm}
            />

            {confirmKill && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
                        onClick={() => !killing && setConfirmKill(false)}
                    />
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900"
                    >
                        <div className="flex gap-4">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/40">
                                <PowerIcon className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                            </span>
                            <div>
                                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                                    Desactivar todos los anuncios
                                </h3>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    Se ocultarán los {stats.activeIds.length}{" "}
                                    anuncios activos, globales y por empresa.
                                    Podrás volver a activarlos uno por uno.
                                </p>
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                disabled={killing}
                                onClick={() => setConfirmKill(false)}
                                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50 dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-800"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                disabled={killing}
                                onClick={deactivateAll}
                                className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-amber-500 disabled:opacity-60"
                            >
                                {killing ? "Desactivando..." : "Desactivar todos"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
