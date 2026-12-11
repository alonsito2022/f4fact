import { gql, useQuery } from "@apollo/client";
import React, { useEffect, useState } from "react";
import { useAuth } from "./providers/AuthProvider";
import AnnouncementBanner, { normalizeKind } from "./AnnouncementBanner";

const GET_ACTIVE_ANNOUNCEMENTS = gql`
    query GetActiveAnnouncements {
        activeAnnouncements {
            id
            title
            message
            messageType
            startDate
            endDate
        }
    }
`;

const DISMISSED_KEY = "f4fact:dismissed-announcements";
const ORDER = { URGENT: 0, WARNING: 1, INFO: 2 } as const;

// La clave incluye el mensaje: si el admin edita el anuncio, vuelve a mostrarse.
const dismissKey = (a: any) => `${a.id}:${a.message?.length}:${a.endDate}`;

function HeaderAnnouncement() {
    const auth = useAuth();
    const [dismissed, setDismissed] = useState<string[]>([]);

    useEffect(() => {
        try {
            setDismissed(
                JSON.parse(sessionStorage.getItem(DISMISSED_KEY) || "[]")
            );
        } catch {
            setDismissed([]);
        }
    }, []);

    const { data } = useQuery(GET_ACTIVE_ANNOUNCEMENTS, {
        context: {
            headers: {
                "Content-Type": "application/json",
                Authorization: auth?.jwtToken ? `JWT ${auth.jwtToken}` : "",
            },
        },
        skip: !auth?.jwtToken,
        pollInterval: 60000, // Actualiza cada 60 segundos
        fetchPolicy: "network-only",
    });

    const dismiss = (a: any) => {
        const next = [...dismissed, dismissKey(a)];
        setDismissed(next);
        try {
            sessionStorage.setItem(DISMISSED_KEY, JSON.stringify(next));
        } catch {
            /* almacenamiento no disponible */
        }
    };

    // Los urgentes no se pueden ocultar; el resto, hasta cerrar la pestaña.
    const visible = (data?.activeAnnouncements || [])
        .filter(
            (a: any) =>
                normalizeKind(a.messageType) === "URGENT" ||
                !dismissed.includes(dismissKey(a))
        )
        .sort(
            (a: any, b: any) =>
                ORDER[normalizeKind(a.messageType)] -
                ORDER[normalizeKind(b.messageType)]
        );

    if (!visible.length) return null;

    return (
        <div className="shadow-sm">
            {visible.map((a: any) => (
                <AnnouncementBanner
                    key={a.id}
                    type={a.messageType}
                    title={a.title}
                    message={a.message}
                    endDate={a.endDate}
                    onDismiss={
                        normalizeKind(a.messageType) === "URGENT"
                            ? undefined
                            : () => dismiss(a)
                    }
                />
            ))}
        </div>
    );
}

export default HeaderAnnouncement;
