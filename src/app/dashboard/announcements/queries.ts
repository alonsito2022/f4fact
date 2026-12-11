import { gql } from "@apollo/client";

export const ANNOUNCEMENT_FIELDS = gql`
    fragment AnnouncementFields on AnnouncementType {
        id
        title
        message
        messageType
        startDate
        endDate
        isActive
        company {
            id
            doc
            businessName
        }
    }
`;

export const GET_ALL_ANNOUNCEMENTS = gql`
    ${ANNOUNCEMENT_FIELDS}
    query GetAllAnnouncements {
        allAnnouncements {
            ...AnnouncementFields
        }
    }
`;

export const COMPANIES_QUERY = gql`
    query AnnouncementCompanies {
        companies {
            id
            doc
            businessName
        }
    }
`;

export const CREATE_ANNOUNCEMENT = gql`
    ${ANNOUNCEMENT_FIELDS}
    mutation CreateAnnouncement(
        $title: String
        $message: String!
        $messageType: String!
        $startDate: DateTime
        $endDate: DateTime!
        $isActive: Boolean
        $companyId: Int
    ) {
        createAnnouncement(
            title: $title
            message: $message
            messageType: $messageType
            startDate: $startDate
            endDate: $endDate
            isActive: $isActive
            companyId: $companyId
        ) {
            announcement {
                ...AnnouncementFields
            }
        }
    }
`;

export const UPDATE_ANNOUNCEMENT = gql`
    ${ANNOUNCEMENT_FIELDS}
    mutation UpdateAnnouncement(
        $id: ID!
        $title: String
        $message: String
        $messageType: String
        $startDate: DateTime
        $endDate: DateTime
        $isActive: Boolean
        $companyId: Int
    ) {
        updateAnnouncement(
            id: $id
            title: $title
            message: $message
            messageType: $messageType
            startDate: $startDate
            endDate: $endDate
            isActive: $isActive
            companyId: $companyId
        ) {
            announcement {
                ...AnnouncementFields
            }
        }
    }
`;

export const DELETE_ANNOUNCEMENT = gql`
    mutation DeleteAnnouncement($id: ID!) {
        deleteAnnouncement(id: $id) {
            success
        }
    }
`;

export interface IAnnouncement {
    id: number;
    title?: string;
    message: string;
    messageType: string;
    startDate: string;
    endDate: string;
    isActive: boolean;
    company?: { id: number; doc?: string; businessName?: string } | null;
}

export type AnnouncementStatus = "live" | "scheduled" | "expired" | "off";

export const getStatus = (a: IAnnouncement, now = Date.now()): AnnouncementStatus => {
    if (!a.isActive) return "off";
    if (a.startDate && new Date(a.startDate).getTime() > now) return "scheduled";
    if (a.endDate && new Date(a.endDate).getTime() < now) return "expired";
    return "live";
};

export const STATUS_META: Record<
    AnnouncementStatus,
    { label: string; className: string; dot: string }
> = {
    live: {
        label: "En vivo",
        className:
            "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-900/30 dark:text-emerald-300 dark:ring-emerald-400/30",
        dot: "bg-emerald-500 animate-pulse",
    },
    scheduled: {
        label: "Programado",
        className:
            "bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-900/30 dark:text-indigo-300 dark:ring-indigo-400/30",
        dot: "bg-indigo-500",
    },
    expired: {
        label: "Vencido",
        className:
            "bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-500/30",
        dot: "bg-slate-400",
    },
    off: {
        label: "Desactivado",
        className:
            "bg-slate-100 text-slate-500 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-500/30",
        dot: "bg-slate-300 dark:bg-slate-600",
    },
};

/** ISO -> valor para <input type="datetime-local"> en hora local. */
export const isoToLocalInput = (iso?: string) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    const p = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(
        d.getHours()
    )}:${p(d.getMinutes())}`;
};

export const localInputFromDate = (d: Date) => isoToLocalInput(d.toISOString());

export const formatDateTime = (iso?: string) => {
    if (!iso) return "—";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleString("es-PE", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};
