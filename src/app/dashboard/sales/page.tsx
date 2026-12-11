"use client";
import { useState, useMemo, useEffect } from "react";
import SaleList from "./SaleList";
import SaleFilter from "./SaleFilter";
import { gql, useLazyQuery } from "@apollo/client";
import WhatsAppModal from "./WhatsAppModal";
import { Modal } from "flowbite";
import { useAuth } from "@/components/providers/AuthProvider";
import FloatingGifts from "@/components/FloatingGifts";
import ChristmasGarland from "@/components/ChristmasGarland";
import { useSearchParams } from "next/navigation";
const limaDate = new Date(
    new Date().toLocaleString("en-US", { timeZone: "America/Lima" })
);
const today =
    limaDate.getFullYear() +
    "-" +
    String(limaDate.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(limaDate.getDate()).padStart(2, "0");
const initialStateFilterObj = {
    startDate: today,
    endDate: today,
    clientId: 0,
    subsidiaryId: "",
    subsidiaryName: "",
    supplierName: "",
    documentType: "NA",
    page: 1,
    pageSize: 25,
    isSuperuser: false,
    reportType: "",
    serial: "",
    correlative: "",
    userName: "",
    userId: "",
    onlyDraft: false,
};
const SALES_QUERY = gql`
    query (
        $subsidiaryId: Int!
        $clientId: Int!
        $startDate: Date!
        $endDate: Date!
        $documentType: String!
        $page: Int!
        $pageSize: Int!
        $serial: String
        $correlative: Int
        $userId: Int
        $onlyDraft: Boolean
    ) {
        allSales(
            subsidiaryId: $subsidiaryId
            clientId: $clientId
            startDate: $startDate
            endDate: $endDate
            documentType: $documentType
            page: $page
            pageSize: $pageSize
            serial: $serial
            correlative: $correlative
            userId: $userId
            onlyDraft: $onlyDraft
        ) {
            sales {
                id
                emitDate
                emitTime
                currencyType
                documentType
                serial
                correlative
                totalToPay
                totalFree
                totalPayed
                operationStatus
                operationStatusReadable
                sendWhatsapp

                linkXml
                linkXmlLow
                linkCdr
                linkCdrLow
                driveFirmaId
                driveCdrId
                sunatDescription
                sunatDescriptionLow
                ticketSummaryDate
                codeHash
                client {
                    id
                    names
                    documentNumber
                }
                user {
                    id
                    fullName
                }
                subsidiary {
                    id
                    name
                    serial
                    companyName
                    company {
                        id
                        doc
                        showUser
                    }
                }
                creditNoteReferences
            }
            totalInvoices
            totalSalesTickets
            totalCreditNotes
            totalNumberOfPages
            totalNumberOfSales
        }
    }
`;

const initialStateCpe = {
    id: 0,
    documentTypeDisplay: "NA",
    serial: "",
    correlative: "",
    clientName: "",
    clientDoc: "",
};
function SalePage() {
    const searchParams = useSearchParams();
    const serialFromUrl = searchParams.get("serial") || "";
    const correlativeFromUrl = searchParams.get("correlative") || "";
    const documentTypeFromUrl = searchParams.get("documentType") || "";
    const subsidiaryFromUrl = searchParams.get("subsidiaryId") || "";
    const [filterObj, setFilterObj] = useState({
        ...initialStateFilterObj,
        serial: serialFromUrl,
        correlative: correlativeFromUrl,
        documentType: documentTypeFromUrl || initialStateFilterObj.documentType,
        subsidiaryId: subsidiaryFromUrl,
    });
    const [cpe, setCpe] = useState(initialStateCpe);
    const [modalWhatsApp, setModalWhatsApp] = useState<Modal | null>(null);

    // Obtenemos sesión y token desde el AuthProvider
    const auth = useAuth();

    // Memorizamos el contexto de autorización para evitar recreaciones innecesarias
    const authContext = useMemo(
        () => ({
            headers: {
                "Content-Type": "application/json",
                Authorization: auth?.jwtToken ? `JWT ${auth.jwtToken}` : "",
            },
        }),
        [auth?.jwtToken]
    );

    const [
        salesQuery,
        {
            loading: filteredSalesLoading,
            error: filteredSalesError,
            data: filteredSalesData,
        },
    ] = useLazyQuery(SALES_QUERY, {
        context: authContext,
        // network-only como en guias y cotizaciones: con cache-and-network +
        // nextFetchPolicy cache-first, cambiar de pagina se resolvia desde la
        // cache de Apollo y la tabla no actualizaba (o se mezclaba el corte de
        // pagina con los datos cacheados de la anterior).
        fetchPolicy: "network-only",
        onError: (err) => console.error("Error in sales:", err),
    });

    useEffect(() => {
        if (auth?.status === "authenticated" && auth?.jwtToken) {
            // El usuario de empresa espera a que el filtro elija su sede
            // asignada. Si se consulta aquí con subsidiaryId vacío, el backend
            // devolvería comprobantes de todas sus sedes antes de esa elección.
            if (!auth?.user?.isSuperuser) {
                return;
            }
            const serial = serialFromUrl || filterObj.serial;
            const correlative = correlativeFromUrl || filterObj.correlative;
            salesQuery({
                variables: {
                    subsidiaryId: Number(subsidiaryFromUrl || filterObj.subsidiaryId),
                    clientId: Number(filterObj.clientId),
                    startDate: filterObj.startDate,
                    endDate: filterObj.endDate,
                    documentType:
                        documentTypeFromUrl || filterObj.documentType,
                    page: Number(filterObj.page),
                    pageSize: Number(filterObj.pageSize),
                    onlyDraft: filterObj.onlyDraft || undefined,
                    // Limpia el par serial/correlative que deja "Buscar
                    // Documento": Apollo fusiona variables entre ejecuciones y,
                    // si se omiten, el backend sigue filtrando por un unico
                    // comprobante en lugar de por rango de fechas.
                    serial: serial ? String(serial) : undefined,
                    correlative: correlative
                        ? Number(correlative)
                        : undefined,
                },
            });
        }
        // La carga inicial toma la sesión y, si vienen en la URL, la boleta
        // concreta abierta desde un resumen.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [auth?.status, auth?.jwtToken, serialFromUrl, correlativeFromUrl]);

    // Si la sesión aún está cargando, muestra un spinner en lugar de "Cargando..."
    if (auth?.status === "loading") {
        return (
            <div className="min-h-screen bg-white dark:bg-gray-800 flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="relative">
                        <div className="w-10 h-10 border-4 border-blue-200 dark:border-blue-800 rounded-full"></div>
                        <div className="w-10 h-10 border-4 border-transparent border-t-blue-600 rounded-full animate-spin absolute top-0 left-0"></div>
                    </div>
                    <span className="text-sm text-gray-500 dark:text-gray-400">Cargando sesión...</span>
                </div>
            </div>
        );
    }
    // Si la sesión no está autenticada, muestra un mensaje de error o redirige
    if (auth?.status === "unauthenticated") {
        return (
            <div className="min-h-screen bg-white dark:bg-gray-800 flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center">
                        <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                        </svg>
                    </div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">No autorizado</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Inicie sesión para acceder a esta página</p>
                </div>
            </div>
        );
    }

    return (
        <div className="relative min-h-screen bg-white dark:bg-gray-800">
            {/* Sin z-index aquí: un z-10 crea un contexto de apilamiento que
                deja los modales de Flowbite (z-50) por debajo de su backdrop
                (z-40, montado en <body>), oscureciendo y bloqueando la pantalla. */}
            <div className="container relative mx-auto px-3 pb-16 sm:px-4 lg:px-6">
                {/* Decoración: no captura eventos (pointer-events-none) y usa
                    animaciones CSS sobre transform/opacity, muy económicas. */}
                <FloatingGifts />
                <ChristmasGarland className="-mt-1 mb-2" />
                <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-12">
                        <SaleFilter
                            setFilterObj={setFilterObj}
                            filterObj={filterObj}
                            salesQuery={salesQuery}
                            filteredSalesLoading={filteredSalesLoading}
                            auth={auth}
                            filteredSalesData={filteredSalesData}
                        />
                        <div className="flex flex-col">
                            <div className="overflow-x-auto">
                                <div className="inline-block min-w-full align-middle">
                                    <div className="overflow-hidden">
                                        {filteredSalesError &&
                                        !filteredSalesData ? (
                                            <div className="flex flex-col items-center justify-center py-16 text-center">
                                                <div className="w-16 h-16 mb-4 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center">
                                                    <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                                                    </svg>
                                                </div>
                                                <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                                                    Error al cargar los datos
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm">
                                                    {filteredSalesError.message || "Ocurrió un error inesperado. Intente recargar la página."}
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="relative">
                                                {/* La tabla no se desmonta al cambiar de pagina:
                                                    se atenua mientras llegan los datos nuevos. */}
                                                {filteredSalesData && (
                                                    <div
                                                        className={`transition-opacity duration-200 ${
                                                            filteredSalesLoading
                                                                ? "pointer-events-none opacity-40"
                                                                : "opacity-100"
                                                        }`}
                                                    >
                                                        <SaleList
                                                            filteredSalesData={filteredSalesData}
                                                            setFilterObj={setFilterObj}
                                                            filterObj={filterObj}
                                                            modalWhatsApp={modalWhatsApp}
                                                            cpe={cpe}
                                                            setCpe={setCpe}
                                                            salesQuery={salesQuery}
                                                            user={auth?.user}
                                                        />
                                                    </div>
                                                )}

                                                {(filteredSalesLoading ||
                                                    !filteredSalesData) &&
                                                    !filteredSalesError && (
                                                        <div className="p-8">
                                                            <div className="flex items-center justify-center mb-6">
                                                                <div className="relative">
                                                                    <div className="w-12 h-12 border-4 border-blue-200 dark:border-blue-800 rounded-full"></div>
                                                                    <div className="w-12 h-12 border-4 border-transparent border-t-blue-600 rounded-full animate-spin absolute top-0 left-0"></div>
                                                                </div>
                                                                <span className="ml-4 text-sm font-medium text-gray-600 dark:text-gray-300">
                                                                    Cargando comprobantes...
                                                                </span>
                                                            </div>
                                                            <div className="space-y-3">
                                                                {Array.from({ length: 8 }).map((_, i) => (
                                                                    <div key={i} className="flex items-center gap-4 animate-pulse">
                                                                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
                                                                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-12"></div>
                                                                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                                                                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-10"></div>
                                                                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded flex-1"></div>
                                                                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <WhatsAppModal
                modalWhatsApp={modalWhatsApp}
                setModalWhatsApp={setModalWhatsApp}
                cpe={cpe}
                setCpe={setCpe}
                initialStateCpe={initialStateCpe}
                authContext={authContext}
            />
        </div>
    );
}

export default SalePage;
