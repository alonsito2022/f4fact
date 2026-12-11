import React, { useEffect, useMemo, useState } from "react";
import { Modal } from "flowbite";
import { toast } from "react-toastify";
import JSZip from "jszip";
import LoadingIcon from "@/components/icons/LoadingIcon";
import { gql, useApolloClient, useQuery } from "@apollo/client";
import { ISubsidiary } from "@/app/types";

// Solo los campos necesarios para armar la URL y el nombre del PDF
const ALL_SALES_FOR_PDF_QUERY = gql`
    query (
        $subsidiaryId: Int!
        $clientId: Int!
        $startDate: Date!
        $endDate: Date!
        $documentType: String!
        $page: Int!
        $pageSize: Int!
    ) {
        allSales(
            subsidiaryId: $subsidiaryId
            clientId: $clientId
            startDate: $startDate
            endDate: $endDate
            documentType: $documentType
            page: $page
            pageSize: $pageSize
        ) {
            sales {
                id
                documentType
                operationStatus
                serial
                correlative
                subsidiary {
                    company {
                        doc
                    }
                }
            }
            totalNumberOfPages
        }
    }
`;

const SERIALS_QUERY = gql`
    query ($subsidiaryId: Int) {
        allSerials(subsidiaryId: $subsidiaryId) {
            documentType
            documentTypeReadable
            serial
        }
    }
`;

const FETCH_PAGE_SIZE = 200;
const PDF_CONCURRENCY = 5;
const SALE_DOCUMENT_TYPES = ["01", "03", "07", "08"];

interface ISerialOption {
    documentType: string;
    documentTypeReadable: string;
    serial: string;
}

interface Props {
    modalBulkPdf: Modal | null;
    setModalBulkPdf: (modal: Modal | null) => void;
    filterObj: any;
    auth: any;
    // Sedes que el usuario puede ver: todas para el admin, las de su
    // empresa para el usuario normal (ya filtradas en SaleFilter).
    subsidiaries: ISubsidiary[];
}

const selectClass =
    "bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-600 dark:border-gray-500 dark:text-white disabled:opacity-60";
const labelClass =
    "block mb-1 text-sm font-medium text-gray-900 dark:text-white";

const subsidiaryLabel = (s: ISubsidiary) =>
    s.name || `${s.company?.businessName || ""} ${s.serial || ""}`.trim();

function BulkPdfDownloadModal({
    modalBulkPdf,
    setModalBulkPdf,
    filterObj,
    auth,
    subsidiaries,
}: Props) {
    const client = useApolloClient();
    const isSuperuser = !!auth?.user?.isSuperuser;
    const [downloading, setDownloading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [stage, setStage] = useState<"listing" | "downloading">("listing");
    const [foundCount, setFoundCount] = useState(0);

    const [companyId, setCompanyId] = useState("");
    const [subsidiaryId, setSubsidiaryId] = useState("");
    const [selectedSerials, setSelectedSerials] = useState<string[]>([]);
    const [startDate, setStartDate] = useState(filterObj.startDate);
    const [endDate, setEndDate] = useState(filterObj.endDate);

    const authContext = useMemo(
        () => ({
            headers: {
                "Content-Type": "application/json",
                Authorization: auth?.jwtToken ? `JWT ${auth.jwtToken}` : "",
            },
        }),
        [auth?.jwtToken]
    );

    // Empresas (solo admin), a partir de las sedes disponibles.
    const companies = useMemo(() => {
        const map = new Map<string, { id: string; label: string }>();
        subsidiaries.forEach((s) => {
            const id = String(s.company?.id ?? "");
            if (!id || map.has(id)) return;
            map.set(id, {
                id,
                label: `${s.company?.doc || ""} ${
                    s.company?.businessName || ""
                }`.trim(),
            });
        });
        return Array.from(map.values()).sort((a, b) =>
            a.label.localeCompare(b.label)
        );
    }, [subsidiaries]);

    const companySubsidiaries = useMemo(
        () =>
            isSuperuser
                ? subsidiaries.filter(
                      (s) => String(s.company?.id ?? "") === companyId
                  )
                : subsidiaries,
        [subsidiaries, isSuperuser, companyId]
    );

    // Sede por defecto: la del filtro, si no la asignada al usuario, si no
    // la primera. Con una sola sede queda fija.
    useEffect(() => {
        if (subsidiaryId) return;
        if (!subsidiaries.length) {
            // Sin lista de sedes (p. ej. falló la consulta): el usuario
            // normal usa la sede asignada a su cuenta.
            if (!isSuperuser && auth?.user?.subsidiaryId)
                setSubsidiaryId(String(auth.user.subsidiaryId));
            return;
        }
        const byId = (id: any) =>
            subsidiaries.find((s) => Number(s.id) === Number(id));
        const chosen =
            byId(filterObj.subsidiaryId) ||
            (!isSuperuser ? byId(auth?.user?.subsidiaryId) : undefined) ||
            (!isSuperuser || subsidiaries.length === 1
                ? subsidiaries[0]
                : undefined);
        if (chosen) {
            setSubsidiaryId(String(chosen.id));
            setCompanyId(String(chosen.company?.id ?? ""));
        } else if (isSuperuser && companies.length === 1) {
            setCompanyId(companies[0].id);
        }
    }, [
        subsidiaries,
        companies,
        filterObj.subsidiaryId,
        auth?.user?.subsidiaryId,
        isSuperuser,
        subsidiaryId,
    ]);

    const { data: serialsData, loading: serialsLoading } = useQuery(
        SERIALS_QUERY,
        {
            context: authContext,
            variables: { subsidiaryId: Number(subsidiaryId) },
            skip: !auth?.jwtToken || !subsidiaryId,
            fetchPolicy: "network-only",
        }
    );

    const serialOptions: ISerialOption[] = useMemo(() => {
        const seen = new Set<string>();
        return (serialsData?.allSerials || []).filter((o: ISerialOption) => {
            // allSales solo devuelve facturas, boletas y notas de crédito/débito.
            const type = String(o.documentType || "").replace("A_", "");
            if (!SALE_DOCUMENT_TYPES.includes(type)) return false;
            if (!o.serial || seen.has(o.serial)) return false;
            seen.add(o.serial);
            return true;
        });
    }, [serialsData]);

    // Al cambiar de sede se marcan todas sus series.
    useEffect(() => {
        setSelectedSerials(serialOptions.map((o) => o.serial));
    }, [serialOptions]);

    const toggleSerial = (serial: string) =>
        setSelectedSerials((prev) =>
            prev.includes(serial)
                ? prev.filter((s) => s !== serial)
                : [...prev, serial]
        );
    const allSelected =
        serialOptions.length > 0 &&
        selectedSerials.length === serialOptions.length;

    const handleCompanyChange = (value: string) => {
        setCompanyId(value);
        const subs = subsidiaries.filter(
            (s) => String(s.company?.id ?? "") === value
        );
        setSubsidiaryId(subs.length === 1 ? String(subs[0].id) : "");
        setSelectedSerials([]);
    };

    // Trae todas las páginas de la sede y rango elegidos y deja solo las
    // series marcadas.
    const fetchAllSales = async () => {
        const baseVariables = {
            subsidiaryId: Number(subsidiaryId),
            clientId: 0,
            startDate,
            endDate,
            documentType: "NA",
            pageSize: FETCH_PAGE_SIZE,
        };
        const wanted = new Set(selectedSerials);
        const all: any[] = [];
        let page = 1;
        let totalPages = 1;
        do {
            const { data } = await client.query({
                query: ALL_SALES_FOR_PDF_QUERY,
                variables: { ...baseVariables, page },
                context: authContext,
                fetchPolicy: "network-only",
            });
            all.push(
                ...(data?.allSales?.sales || []).filter((s: any) =>
                    wanted.has(s.serial)
                )
            );
            totalPages = data?.allSales?.totalNumberOfPages || 0;
            page++;
        } while (page <= totalPages);
        return all;
    };

    useEffect(() => {
        const $modalElement = document.querySelector("#bulk-pdf-modal");
        if ($modalElement) {
            const modal = new Modal($modalElement as HTMLElement, {
                backdrop: "static",
                closable: false,
                onHide: () => {
                    setProgress(0);
                    setDownloading(false);
                },
            });
            setModalBulkPdf(modal);
        }
    }, [setModalBulkPdf]);

    // Al abrir, el rango de fechas parte del filtro de la página.
    useEffect(() => {
        if (downloading) return;
        setStartDate(filterObj.startDate);
        setEndDate(filterObj.endDate);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filterObj.startDate, filterObj.endDate]);

    const handleDownload = async () => {
        if (!subsidiaryId) {
            toast.warning(
                isSuperuser && !companyId
                    ? "Seleccione una empresa"
                    : "Seleccione una sede"
            );
            return;
        }
        if (!selectedSerials.length) {
            toast.warning("Seleccione al menos una serie");
            return;
        }
        if (!startDate || !endDate || startDate > endDate) {
            toast.warning("Revise el rango de fechas");
            return;
        }

        setDownloading(true);
        setStage("listing");
        setProgress(0);
        setFoundCount(0);
        const zip = new JSZip();
        let completed = 0;
        let added = 0;

        try {
            const salesData = await fetchAllSales();
            if (!salesData.length) {
                toast.error("No hay documentos para descargar");
                return;
            }
            setFoundCount(salesData.length);
            // Limpiar los atributos "A_" en documentType y operationStatus
            const cleanSalesData = salesData.map((sale) => ({
                ...sale,
                documentType: sale.documentType?.replace("A_", ""),
                operationStatus: sale.operationStatus?.replace("A_", ""),
            }));
            setStage("downloading");

            const downloadItem = async (item: any) => {
                if (!item.documentType || !item.id) {
                    completed++;
                    setProgress(
                        Math.round((completed / cleanSalesData.length) * 100)
                    );
                    return;
                }

                const baseUrl = process.env.NEXT_PUBLIC_BASE_API || "";
                const url = `${baseUrl}/operations/${
                    item.documentType === "07"
                        ? "print_credit_note"
                        : "print_invoice"
                }/${item.id}/`;

                try {
                    // No forzamos HTTPS en desarrollo
                    const finalUrl =
                        process.env.NODE_ENV === "development"
                            ? url
                            : url.toString().replace("http:", "https:");

                    const response = await fetch(finalUrl);
                    if (!response.ok)
                        throw new Error(`Error al descargar PDF ${item.id}`);

                    const blob = await response.blob();
                    // Nombre: RUC-tipo-serie-correlativo.pdf
                    const fileName = `${item.subsidiary?.company?.doc}-${item.documentType}-${item.serial}-${item.correlative}.pdf`;
                    zip.file(fileName, blob);
                    added++;
                } catch (error) {
                    console.error(`Error descargando ${item.id}:`, error);
                    toast.error(
                        `Error al descargar el documento ${item.subsidiary?.company?.doc}-${item.documentType}-${item.serial}-${item.correlative}`
                    );
                } finally {
                    completed++;
                    setProgress(
                        Math.round((completed / cleanSalesData.length) * 100)
                    );
                }
            };

            // Pool con concurrencia limitada para no saturar el backend
            let nextIndex = 0;
            const worker = async () => {
                while (nextIndex < cleanSalesData.length) {
                    const item = cleanSalesData[nextIndex++];
                    await downloadItem(item);
                }
            };
            await Promise.all(
                Array.from(
                    { length: Math.min(PDF_CONCURRENCY, cleanSalesData.length) },
                    worker
                )
            );

            if (!added) {
                toast.error("No se pudo descargar ningún PDF");
                return;
            }

            const sub = subsidiaries.find(
                (s) => String(s.id) === subsidiaryId
            );
            const ruc = sub?.company?.doc || "comprobantes";
            const content = await zip.generateAsync({ type: "blob" });
            const downloadUrl = URL.createObjectURL(content);
            const link = document.createElement("a");
            link.href = downloadUrl;
            link.download = `${ruc}-${startDate}_${endDate}.zip`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(downloadUrl);

            toast.success(
                `Descarga completada: ${added} de ${cleanSalesData.length} PDFs`
            );
        } catch (error) {
            console.error("Error en la descarga masiva:", error);
            toast.error("Error al descargar los documentos");
        } finally {
            setDownloading(false);
            setProgress(0);
            modalBulkPdf?.hide();
        }
    };

    const singleSubsidiary = !isSuperuser && subsidiaries.length <= 1;

    return (
        <div
            id="bulk-pdf-modal"
            tabIndex={-1}
            aria-hidden="true"
            className="fixed top-0 left-0 right-0 z-50 hidden w-full p-4 overflow-x-hidden overflow-y-auto md:inset-0 h-[calc(100%-1rem)] max-h-full"
        >
            <div className="relative w-full max-w-2xl max-h-full">
                <div className="relative bg-white rounded-lg shadow dark:bg-gray-700">
                    <div className="flex items-start justify-between p-4 border-b rounded-t dark:border-gray-600">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                            Descarga Masiva de PDFs
                        </h3>
                        <button
                            type="button"
                            className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm w-8 h-8 ml-auto inline-flex justify-center items-center dark:hover:bg-gray-600 dark:hover:text-white"
                            onClick={() => modalBulkPdf?.hide()}
                            disabled={downloading}
                        >
                            <svg
                                className="w-3 h-3"
                                aria-hidden="true"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 14 14"
                            >
                                <path
                                    stroke="currentColor"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
                                />
                            </svg>
                            <span className="sr-only">Cerrar modal</span>
                        </button>
                    </div>
                    <div className="p-6 space-y-4">
                        {isSuperuser && (
                            <div>
                                <label className={labelClass}>Empresa</label>
                                <select
                                    className={selectClass}
                                    value={companyId}
                                    onChange={(e) =>
                                        handleCompanyChange(e.target.value)
                                    }
                                    disabled={downloading}
                                >
                                    <option value="">
                                        Seleccione una empresa
                                    </option>
                                    {companies.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div>
                            <label className={labelClass}>Sede</label>
                            <select
                                className={selectClass}
                                value={subsidiaryId}
                                onChange={(e) =>
                                    setSubsidiaryId(e.target.value)
                                }
                                disabled={
                                    downloading ||
                                    singleSubsidiary ||
                                    (isSuperuser && !companyId)
                                }
                            >
                                <option value="">Seleccione una sede</option>
                                {!companySubsidiaries.length &&
                                    subsidiaryId && (
                                        <option value={subsidiaryId}>
                                            Sede asignada
                                        </option>
                                    )}
                                {companySubsidiaries.map((s) => (
                                    <option key={s.id} value={String(s.id)}>
                                        {subsidiaryLabel(s)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <span className={labelClass}>Series</span>
                                {serialOptions.length > 0 && (
                                    <button
                                        type="button"
                                        className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                                        disabled={downloading}
                                        onClick={() =>
                                            setSelectedSerials(
                                                allSelected
                                                    ? []
                                                    : serialOptions.map(
                                                          (o) => o.serial
                                                      )
                                            )
                                        }
                                    >
                                        {allSelected
                                            ? "Quitar todas"
                                            : "Marcar todas"}
                                    </button>
                                )}
                            </div>
                            {!subsidiaryId ? (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Seleccione una sede para ver sus series.
                                </p>
                            ) : serialsLoading ? (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Cargando series...
                                </p>
                            ) : !serialOptions.length ? (
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    La sede no tiene series registradas.
                                </p>
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                    {serialOptions.map((o) => (
                                        <label
                                            key={o.serial}
                                            className="flex items-center gap-2 p-2 text-sm border border-gray-200 rounded-lg cursor-pointer dark:border-gray-600 dark:text-white"
                                        >
                                            <input
                                                type="checkbox"
                                                className="w-4 h-4 text-blue-600 rounded"
                                                checked={selectedSerials.includes(
                                                    o.serial
                                                )}
                                                onChange={() =>
                                                    toggleSerial(o.serial)
                                                }
                                                disabled={downloading}
                                            />
                                            <span>
                                                <span className="font-medium">
                                                    {o.serial}
                                                </span>
                                                <span className="block text-xs text-gray-500 dark:text-gray-400">
                                                    {o.documentTypeReadable}
                                                </span>
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}>Desde</label>
                                <input
                                    type="date"
                                    className={selectClass}
                                    value={startDate}
                                    onChange={(e) =>
                                        setStartDate(e.target.value)
                                    }
                                    disabled={downloading}
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Hasta</label>
                                <input
                                    type="date"
                                    className={selectClass}
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    disabled={downloading}
                                />
                            </div>
                        </div>

                        <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">
                            Se descargarán en PDF los comprobantes de las series
                            marcadas, comprimidos en un archivo ZIP.
                        </p>
                        {downloading && (
                            <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                                <div
                                    className="bg-blue-600 h-2.5 rounded-full"
                                    style={{ width: `${progress}%` }}
                                ></div>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                                    {stage === "listing"
                                        ? "Obteniendo lista de documentos..."
                                        : `${foundCount} documentos · Progreso: ${progress}%`}
                                </p>
                            </div>
                        )}
                    </div>
                    <div className="flex items-center p-6 space-x-2 border-t border-gray-200 rounded-b dark:border-gray-600">
                        <button
                            onClick={handleDownload}
                            disabled={
                                downloading ||
                                !subsidiaryId ||
                                !selectedSerials.length
                            }
                            type="button"
                            className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800 disabled:opacity-50 flex items-center gap-2"
                        >
                            {downloading ? (
                                <>
                                    <LoadingIcon />
                                    Descargando...
                                </>
                            ) : (
                                "Iniciar Descarga"
                            )}
                        </button>
                        <button
                            onClick={() => modalBulkPdf?.hide()}
                            disabled={downloading}
                            type="button"
                            className="text-gray-500 bg-white hover:bg-gray-100 focus:ring-4 focus:outline-none focus:ring-blue-300 rounded-lg border border-gray-200 text-sm font-medium px-5 py-2.5 hover:text-gray-900 focus:z-10 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-500 dark:hover:text-white dark:hover:bg-gray-600 dark:focus:ring-gray-600 disabled:opacity-50"
                        >
                            Cancelar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default BulkPdfDownloadModal;
