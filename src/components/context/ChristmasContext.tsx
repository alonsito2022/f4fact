"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";

const STORAGE_KEY = "f4fact:christmas-effects";

interface ChristmasContextType {
    isChristmasEnabled: boolean;
    setChristmasEnabled: (value: boolean) => void;
    toggleChristmas: () => void;
}

const ChristmasContext = createContext<ChristmasContextType | undefined>(
    undefined
);

function persist(value: boolean) {
    try {
        window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
    } catch {
        /* localStorage puede estar deshabilitado; ignoramos. */
    }
}

/**
 * Estado global de la decoración navideña (regalos, gorro, guirnalda).
 *
 * El valor por defecto es "activado" para que el HTML del servidor y el del
 * cliente coincidan (sin errores de hidratación). Después del montaje se lee
 * la preferencia guardada en localStorage.
 */
export function ChristmasProvider({ children }: { children: React.ReactNode }) {
    const [isChristmasEnabled, setIsChristmasEnabled] = useState(true);

    useEffect(() => {
        try {
            const stored = window.localStorage.getItem(STORAGE_KEY);
            if (stored !== null) {
                setIsChristmasEnabled(stored === "1");
            }
        } catch {
            /* sin acceso a localStorage: mantenemos el valor por defecto. */
        }
    }, []);

    const setChristmasEnabled = useCallback((value: boolean) => {
        setIsChristmasEnabled(value);
        persist(value);
    }, []);

    const toggleChristmas = useCallback(() => {
        setIsChristmasEnabled((prev) => {
            const next = !prev;
            persist(next);
            return next;
        });
    }, []);

    return (
        <ChristmasContext.Provider
            value={{
                isChristmasEnabled,
                setChristmasEnabled,
                toggleChristmas,
            }}
        >
            {children}
        </ChristmasContext.Provider>
    );
}

export function useChristmas() {
    const context = useContext(ChristmasContext);
    if (!context) {
        throw new Error(
            "useChristmas debe ser usado dentro de ChristmasProvider"
        );
    }
    return context;
}
