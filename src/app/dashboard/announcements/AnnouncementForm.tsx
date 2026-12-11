"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useMutation } from "@apollo/client";
import { toast } from "react-toastify";
import {
    XMarkIcon,
    GlobeAmericasIcon,
    BuildingOffice2Icon,
    MagnifyingGlassIcon,
    CheckIcon,
} from "@heroicons/react/24/outline";
import AnnouncementBanner, {
    ANNOUNCEMENT_KINDS,
    AnnouncementKind,
    normalizeKind,
} from "@/components/AnnouncementBanner";
import {
    CREATE_ANNOUNCEMENT,
    GET_ALL_ANNOUNCEMENTS,
    IAnnouncement,
    UPDATE_ANNOUNCEMENT,
    isoToLocalInput,
    localInputFromDate,
} from "./queries";

interface ICompanyOption {
    id: number;
    doc?: string;
    businessName?: string;
}

interface Props {
    open: boolean;
    announcement: IAnnouncement | null;
    companies: ICompanyOption[];
    authContext: any;
    onClose: () => void;
}

const MAX_MESSAGE = 400;

const inputClass =
    "block w-full rounded-lg border-0 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 dark:bg-slate-800 dark:text-white dark:ring-slate-700 dark:placeholder:text-slate-500 dark:focus:ring-indigo-500";
const labelClass =
    "mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300";

const plusDays = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return localInputFromDate(d);
};

const emptyForm = () => ({
    title: "",
    message: "",
    messageType: "INFO" as AnnouncementKind,
    startDate: localInputFromDate(new Date()),
    endDate: plusDays(7),
    isActive: true,
    scope: "global" as "global" | "company",
    companyId: 0,
});

const companyLabel = (c?: ICompanyOption | null) =>
    c ? `${c.businessName || "Sin nombre"}${c.doc ? ` · ${c.doc}` : ""}` : "";

function AnnouncementForm({
    open,
    announcement,
    companies,
    authContext,
    onClose,
}: Props) {
    const [form, setForm] = useState(emptyForm);
    const [companySearch, setCompanySearch] = useState("");
    const [showCompanies, setShowCompanies] = useState(false);
    const companyBoxRef = useRef<HTMLDivElement>(null);
    const isEditing = !!announcement;

    const mutationOptions = {
        context: authContext,
        refetchQueries: [
            { query: GET_ALL_ANNOUNCEMENTS, context: authContext },
        ],
        awaitRefetchQueries: true,
    };
    const [createAnnouncement, { loading: creating }] = useMutation(
        CREATE_ANNOUNCEMENT,
        mutationOptions
    );
    const [updateAnnouncement, { loading: updating }] = useMutation(
        UPDATE_ANNOUNCEMENT,
        mutationOptions
    );
    const saving = creating || updating;

    // Carga el anuncio a editar (o un formulario limpio) al abrir.
    useEffect(() => {
        if (!open) return;
        if (announcement) {
            setForm({
                title: announcement.title || "",
                message: announcement.message || "",
                messageType: normalizeKind(announcement.messageType),
                startDate: isoToLocalInput(announcement.startDate),
                endDate: isoToLocalInput(announcement.endDate),
                isActive: announcement.isActive,
                scope: announcement.company ? "company" : "global",
                companyId: Number(announcement.company?.id) || 0,
            });
            setCompanySearch(companyLabel(announcement.company));
        } else {
            setForm(emptyForm());
            setCompanySearch("");
        }
    }, [open, announcement]);

    // Cerrar con Escape.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !saving) onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, saving, onClose]);

    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            if (
                companyBoxRef.current &&
                !companyBoxRef.current.contains(e.target as Node)
            )
                setShowCompanies(false);
        };
        document.addEventListener("mousedown", onClick);
        return () => document.removeEventListener("mousedown", onClick);
    }, []);

    const filteredCompanies = useMemo(() => {
        const term = companySearch.trim().toLowerCase();
        const list = term
            ? companies.filter(
                  (c) =>
                      (c.businessName || "").toLowerCase().includes(term) ||
                      (c.doc || "").includes(term)
              )
            : companies;
        return list.slice(0, 50);
    }, [companies, companySearch]);

    const selectedCompany = companies.find(
        (c) => Number(c.id) === form.companyId
    );

    const set = <K extends keyof ReturnType<typeof emptyForm>>(
        key: K,
        value: ReturnType<typeof emptyForm>[K]
    ) => setForm((prev) => ({ ...prev, [key]: value }));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.message.trim()) {
            toast.warning("Escribe el mensaje del anuncio");
            return;
        }
        if (form.scope === "company" && !form.companyId) {
            toast.warning("Selecciona la empresa que verá el anuncio");
            return;
        }
        if (
            !form.startDate ||
            !form.endDate ||
            new Date(form.endDate) <= new Date(form.startDate)
        ) {
            toast.warning("La fecha de fin debe ser posterior al inicio");
            return;
        }

        const variables = {
            title: form.title.trim(),
            message: form.message.trim(),
            messageType: form.messageType,
            startDate: new Date(form.startDate).toISOString(),
            endDate: new Date(form.endDate).toISOString(),
            isActive: form.isActive,
            companyId: form.scope === "company" ? form.companyId : 0,
        };

        try {
            if (isEditing) {
                await updateAnnouncement({
                    variables: { id: announcement!.id, ...variables },
                });
                toast.success("Anuncio actualizado");
            } else {
                await createAnnouncement({ variables });
                toast.success("Anuncio publicado");
            }
            onClose();
        } catch (error: any) {
            console.error("Error al guardar anuncio:", error);
            toast.error(error?.message || "No se pudo guardar el anuncio");
        }
    };

    return (
        <div
            className={`fixed inset-0 z-50 ${
                open ? "" : "pointer-events-none"
            }`}
            aria-hidden={!open}
        >
            <div
                onClick={() => !saving && onClose()}
                className={`absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] transition-opacity duration-300 ${
                    open ? "opacity-100" : "opacity-0"
                }`}
            />
            <aside
                role="dialog"
                aria-modal="true"
                aria-labelledby="announcement-form-title"
                className={`absolute inset-y-0 right-0 flex w-full max-w-xl flex-col bg-white shadow-2xl transition-transform duration-300 ease-out dark:bg-slate-900 ${
                    open ? "translate-x-0" : "translate-x-full"
                }`}
            >
                <header className="flex items-start justify-between border-b border-slate-200 px-6 py-5 dark:border-slate-800">
                    <div>
                        <h2
                            id="announcement-form-title"
                            className="text-lg font-semibold text-slate-900 dark:text-white"
                        >
                            {isEditing ? "Editar anuncio" : "Nuevo anuncio"}
                        </h2>
                        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                            Se muestra en la barra superior del sistema.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        aria-label="Cerrar"
                    >
                        <XMarkIcon className="h-5 w-5" />
                    </button>
                </header>

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
                        {/* Alcance */}
                        <section>
                            <span className={labelClass}>¿Quién lo verá?</span>
                            <div className="grid grid-cols-2 gap-3">
                                {(
                                    [
                                        {
                                            value: "global",
                                            title: "Todas las empresas",
                                            hint: "Anuncio general",
                                            Icon: GlobeAmericasIcon,
                                        },
                                        {
                                            value: "company",
                                            title: "Una empresa",
                                            hint: "Anuncio personalizado",
                                            Icon: BuildingOffice2Icon,
                                        },
                                    ] as const
                                ).map((opt) => {
                                    const active = form.scope === opt.value;
                                    return (
                                        <button
                                            type="button"
                                            key={opt.value}
                                            onClick={() =>
                                                set("scope", opt.value)
                                            }
                                            className={`flex items-start gap-3 rounded-xl p-3 text-left ring-1 transition ${
                                                active
                                                    ? "bg-indigo-50 ring-2 ring-indigo-600 dark:bg-indigo-950/40 dark:ring-indigo-500"
                                                    : "ring-slate-200 hover:bg-slate-50 dark:ring-slate-700 dark:hover:bg-slate-800"
                                            }`}
                                        >
                                            <opt.Icon
                                                className={`mt-0.5 h-5 w-5 shrink-0 ${
                                                    active
                                                        ? "text-indigo-600 dark:text-indigo-400"
                                                        : "text-slate-400"
                                                }`}
                                            />
                                            <span>
                                                <span className="block text-sm font-medium text-slate-900 dark:text-white">
                                                    {opt.title}
                                                </span>
                                                <span className="block text-xs text-slate-500 dark:text-slate-400">
                                                    {opt.hint}
                                                </span>
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {form.scope === "company" && (
                                <div
                                    ref={companyBoxRef}
                                    className="relative mt-3"
                                >
                                    <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                    <input
                                        className={`${inputClass} pl-9`}
                                        placeholder="Buscar empresa por nombre o RUC"
                                        value={companySearch}
                                        onFocus={() => setShowCompanies(true)}
                                        onChange={(e) => {
                                            setCompanySearch(e.target.value);
                                            setShowCompanies(true);
                                            if (form.companyId)
                                                set("companyId", 0);
                                        }}
                                    />
                                    {showCompanies && (
                                        <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg bg-white py-1 text-sm shadow-lg ring-1 ring-black/5 dark:bg-slate-800 dark:ring-white/10">
                                            {filteredCompanies.length ? (
                                                filteredCompanies.map((c) => (
                                                    <li key={c.id}>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                set(
                                                                    "companyId",
                                                                    Number(c.id)
                                                                );
                                                                setCompanySearch(
                                                                    companyLabel(
                                                                        c
                                                                    )
                                                                );
                                                                setShowCompanies(
                                                                    false
                                                                );
                                                            }}
                                                            className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-700"
                                                        >
                                                            <span className="min-w-0">
                                                                <span className="block truncate font-medium text-slate-900 dark:text-white">
                                                                    {c.businessName ||
                                                                        "Sin nombre"}
                                                                </span>
                                                                <span className="block text-xs text-slate-500 dark:text-slate-400">
                                                                    RUC{" "}
                                                                    {c.doc ||
                                                                        "—"}
                                                                </span>
                                                            </span>
                                                            {form.companyId ===
                                                                Number(
                                                                    c.id
                                                                ) && (
                                                                <CheckIcon className="h-4 w-4 text-indigo-600" />
                                                            )}
                                                        </button>
                                                    </li>
                                                ))
                                            ) : (
                                                <li className="px-3 py-2 text-slate-500">
                                                    Sin resultados
                                                </li>
                                            )}
                                        </ul>
                                    )}
                                    {selectedCompany && (
                                        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                                            Solo los usuarios de{" "}
                                            <span className="font-medium text-slate-700 dark:text-slate-200">
                                                {selectedCompany.businessName}
                                            </span>{" "}
                                            verán este anuncio.
                                        </p>
                                    )}
                                </div>
                            )}
                        </section>

                        {/* Tipo */}
                        <section>
                            <span className={labelClass}>Prioridad</span>
                            <div className="grid grid-cols-3 gap-2">
                                {(
                                    Object.keys(
                                        ANNOUNCEMENT_KINDS
                                    ) as AnnouncementKind[]
                                ).map((k) => {
                                    const meta = ANNOUNCEMENT_KINDS[k];
                                    const active = form.messageType === k;
                                    return (
                                        <button
                                            type="button"
                                            key={k}
                                            onClick={() =>
                                                set("messageType", k)
                                            }
                                            className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ring-1 transition ${
                                                active
                                                    ? `${meta.badge} ring-2`
                                                    : "text-slate-600 ring-slate-200 hover:bg-slate-50 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800"
                                            }`}
                                        >
                                            <meta.Icon className="h-4 w-4" />
                                            {meta.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </section>

                        {/* Contenido */}
                        <section className="space-y-4">
                            <div>
                                <label htmlFor="ann-title" className={labelClass}>
                                    Título{" "}
                                    <span className="font-normal text-slate-400">
                                        (opcional)
                                    </span>
                                </label>
                                <input
                                    id="ann-title"
                                    className={inputClass}
                                    maxLength={150}
                                    placeholder="Ej. Mantenimiento programado"
                                    value={form.title}
                                    onChange={(e) =>
                                        set("title", e.target.value)
                                    }
                                />
                            </div>
                            <div>
                                <div className="flex items-center justify-between">
                                    <label
                                        htmlFor="ann-message"
                                        className={labelClass}
                                    >
                                        Mensaje
                                    </label>
                                    <span
                                        className={`text-xs ${
                                            form.message.length > MAX_MESSAGE
                                                ? "text-rose-600"
                                                : "text-slate-400"
                                        }`}
                                    >
                                        {form.message.length}/{MAX_MESSAGE}
                                    </span>
                                </div>
                                <textarea
                                    id="ann-message"
                                    rows={4}
                                    maxLength={MAX_MESSAGE}
                                    className={`${inputClass} resize-none`}
                                    placeholder="Escribe un mensaje claro y breve para tus usuarios."
                                    value={form.message}
                                    onChange={(e) =>
                                        set("message", e.target.value)
                                    }
                                />
                            </div>
                        </section>

                        {/* Vigencia */}
                        <section>
                            <span className={labelClass}>Vigencia</span>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label
                                        htmlFor="ann-start"
                                        className="mb-1 block text-xs text-slate-500 dark:text-slate-400"
                                    >
                                        Desde
                                    </label>
                                    <input
                                        id="ann-start"
                                        type="datetime-local"
                                        className={inputClass}
                                        value={form.startDate}
                                        onChange={(e) =>
                                            set("startDate", e.target.value)
                                        }
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="ann-end"
                                        className="mb-1 block text-xs text-slate-500 dark:text-slate-400"
                                    >
                                        Hasta
                                    </label>
                                    <input
                                        id="ann-end"
                                        type="datetime-local"
                                        className={inputClass}
                                        value={form.endDate}
                                        onChange={(e) =>
                                            set("endDate", e.target.value)
                                        }
                                    />
                                </div>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-2">
                                {[
                                    { label: "24 horas", days: 1 },
                                    { label: "7 días", days: 7 },
                                    { label: "15 días", days: 15 },
                                    { label: "30 días", days: 30 },
                                ].map((p) => (
                                    <button
                                        type="button"
                                        key={p.days}
                                        onClick={() =>
                                            setForm((prev) => ({
                                                ...prev,
                                                startDate: localInputFromDate(
                                                    new Date()
                                                ),
                                                endDate: plusDays(p.days),
                                            }))
                                        }
                                        className="rounded-full px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800"
                                    >
                                        Desde ahora · {p.label}
                                    </button>
                                ))}
                            </div>
                        </section>

                        {/* Estado */}
                        <section className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700">
                            <div>
                                <p className="text-sm font-medium text-slate-900 dark:text-white">
                                    Publicado
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Desactívalo para ocultarlo sin borrarlo.
                                </p>
                            </div>
                            <Switch
                                checked={form.isActive}
                                onChange={(v) => set("isActive", v)}
                                label="Publicado"
                            />
                        </section>

                        {/* Vista previa */}
                        <section>
                            <span className={labelClass}>Vista previa</span>
                            <div className="overflow-hidden rounded-xl ring-1 ring-slate-200 dark:ring-slate-700">
                                <AnnouncementBanner
                                    compact
                                    type={form.messageType}
                                    title={form.title}
                                    message={form.message}
                                    endDate={
                                        form.endDate
                                            ? new Date(
                                                  form.endDate
                                              ).toISOString()
                                            : undefined
                                    }
                                    onDismiss={
                                        form.messageType === "URGENT"
                                            ? undefined
                                            : () => {}
                                    }
                                />
                            </div>
                            {form.messageType === "URGENT" && (
                                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                                    Los anuncios urgentes no se pueden cerrar.
                                </p>
                            )}
                        </section>
                    </div>

                    <footer className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50/80 px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-300 transition hover:bg-white dark:text-slate-200 dark:ring-slate-700 dark:hover:bg-slate-800"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60"
                        >
                            {saving
                                ? "Guardando..."
                                : isEditing
                                ? "Guardar cambios"
                                : "Publicar anuncio"}
                        </button>
                    </footer>
                </form>
            </aside>
        </div>
    );
}

export function Switch({
    checked,
    onChange,
    label,
    disabled,
}: {
    checked: boolean;
    onChange: (value: boolean) => void;
    label: string;
    disabled?: boolean;
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            disabled={disabled}
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-wait disabled:opacity-60 ${
                checked ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600"
            }`}
        >
            <span
                aria-hidden
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
                    checked ? "translate-x-5" : "translate-x-0"
                }`}
            />
        </button>
    );
}

export default AnnouncementForm;
