"use client";
import { FormEvent, KeyboardEvent, useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Lock from "@/components/icons/Lock";
import Search from "@/components/icons/Search";
import Link from "next/link";

declare global {
    interface Window {
        onRecaptchaSuccess?: (token: string) => void;
        onRecaptchaExpired?: () => void;
        grecaptcha?: {
            reset: () => void;
            getResponse: () => string;
        };
    }
}

function LoginPage() {
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [recaptchaToken, setRecaptchaToken] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const router = useRouter();
    const { data: session, status } = useSession();
    const recaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

    useEffect(() => {
        if (!recaptchaSiteKey) return;

        window.onRecaptchaSuccess = (token: string) => {
            setRecaptchaToken(token);
            setError((prev) =>
                prev === "Por favor, completa la verificación reCAPTCHA."
                    ? ""
                    : prev
            );
        };
        window.onRecaptchaExpired = () => {
            setRecaptchaToken("");
        };

        const existingScript = document.querySelector(
            'script[data-recaptcha="true"]'
        ) as HTMLScriptElement | null;

        if (!existingScript) {
            const script = document.createElement("script");
            script.src = "https://www.google.com/recaptcha/api.js";
            script.async = true;
            script.defer = true;
            script.dataset.recaptcha = "true";
            document.body.appendChild(script);
        }

        return () => {
            window.onRecaptchaSuccess = undefined;
            window.onRecaptchaExpired = undefined;
        };
    }, [recaptchaSiteKey]);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(""); // Reset error state

        if (recaptchaSiteKey && !recaptchaToken) {
            setError("Por favor, completa la verificación reCAPTCHA.");
            return;
        }

        setIsSubmitting(true);
        const formData = new FormData(e.currentTarget);

        const res = await signIn("credentials", {
            email: formData.get("email"),
            password: formData.get("password"),
            recaptchaToken: recaptchaToken,
            redirect: false, // 👈 Evita la redirección automática
        });
        if (res?.error) {
            setIsSubmitting(false);
            if (recaptchaSiteKey && window.grecaptcha) {
                window.grecaptcha.reset();
                setRecaptchaToken("");
            }
            return setError(res.error as string);
        }
        if (res?.ok) {
            router.replace("/dashboard/sales");
            router.refresh(); // 👈 Recarga la página para actualizar la sesión
        }
    };

    const handleKeyPress = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter") {
            console.log("Enter");
        }
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    return (
        <>
            <nav className="fixed z-30 w-full bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700  font-encodeSansCondensed">
                <div className="px-3 py-3 lg:px-5 lg:pl-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center justify-start">
                            <a
                                href="/dashboard"
                                className="flex ml-2 md:mr-24 shrink-0 items-center transition-opacity hover:opacity-80 dark:rounded-xl dark:bg-white/10 dark:px-2.5 dark:py-1.5"
                            >
                                <img
                                    src="/images/tufact-logo.png"
                                    width={1200}
                                    height={326}
                                    className="h-9 w-auto max-w-[220px] shrink-0 object-contain"
                                    alt="TUFACT"
                                />
                            </a>
                        </div>
                        <div className="flex items-center gap-2 sm:gap-4">
                            <Link
                                href="/cpe"
                                className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-blue-600 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
                            >
                                <Search /> Buscar Comprobante
                            </Link>
                            <Link
                                href="/login"
                                className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-gray-700"
                            >
                                Ingresar
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-slate-50 via-gray-50 to-gray-100 px-6 pt-24 pb-10 font-encodeSansCondensed dark:from-gray-950 dark:via-gray-900 dark:to-gray-900">
                {status === "loading" && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">Cargando...</p>
                )}
                {status === "unauthenticated" && (
                    <>
                        <div className="mb-6 text-center">
                            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-600 dark:text-blue-400">
                                Facturación electrónica
                            </p>
                        </div>
                        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white/95 p-6 shadow-xl shadow-gray-200/60 backdrop-blur sm:p-8 dark:border-gray-700 dark:bg-gray-800/95 dark:shadow-none">
                            <h2 className="mb-1 text-center text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                                Ingresar
                            </h2>
                            <p className="text-center text-sm font-medium tracking-wide text-gray-500 dark:text-gray-400">
                                VERSIÓN NUBE
                            </p>
                            <p className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
                                Accede con tu correo y contraseña
                            </p>
                            <form
                                className="mt-7 space-y-4"
                                onSubmit={handleSubmit}
                            >
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="form-label mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-200"
                                    >
                                        Correo
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        id="email"
                                        autoComplete="email"
                                        placeholder="tu@correo.com"
                                        className="form-control h-11 rounded-lg border-gray-300 bg-gray-50/70 transition-shadow focus:bg-white focus:ring-2 focus:ring-blue-100 dark:border-gray-600 dark:bg-gray-900/40"
                                        required
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="password"
                                        className="form-label mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-200"
                                    >
                                        Contraseña
                                    </label>
                                    <div className="relative">
                                        <input
                                            type={
                                                showPassword
                                                    ? "text"
                                                    : "password"
                                            }
                                            name="password"
                                            id="password"
                                            autoComplete="current-password"
                                            onKeyPress={handleKeyPress}
                                            className="form-control h-11 rounded-lg border-gray-300 bg-gray-50/70 pr-10 transition-shadow focus:bg-white focus:ring-2 focus:ring-blue-100 dark:border-gray-600 dark:bg-gray-900/40"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={togglePasswordVisibility}
                                            className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                                            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                                        >
                                            {showPassword ? (
                                                <svg
                                                    className="h-5 w-5"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21"
                                                    />
                                                </svg>
                                            ) : (
                                                <svg
                                                    className="h-5 w-5"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                                    />
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                                    />
                                                </svg>
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {recaptchaSiteKey ? (
                                    <div className="flex justify-center pt-1">
                                        <div
                                            className="g-recaptcha"
                                            data-sitekey={recaptchaSiteKey}
                                            data-callback="onRecaptchaSuccess"
                                            data-expired-callback="onRecaptchaExpired"
                                        />
                                    </div>
                                ) : (
                                    <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                                        reCAPTCHA no configurado. Define NEXT_PUBLIC_RECAPTCHA_SITE_KEY.
                                    </p>
                                )}

                                {error && (
                                    <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400">
                                        {error}
                                    </p>
                                )}

                                <div className="grid pt-1">
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="btn-default m-0 h-11 rounded-lg text-sm font-semibold shadow-sm transition-all hover:shadow disabled:cursor-not-allowed disabled:opacity-70"
                                    >
                                        {isSubmitting ? "Ingresando..." : "Iniciar sesión"}
                                    </button>
                                </div>
                                <div className="text-center text-sm text-gray-500 dark:text-gray-400">
                                    ¿Olvidaste tu contraseña?{" "}
                                    <span className="font-medium text-blue-700 dark:text-blue-400">
                                        Contacta con un administrador
                                    </span>
                                </div>
                                <div className="border-t border-gray-100 pt-4 dark:border-gray-700">
                                    <div className="flex items-start gap-3 rounded-lg bg-emerald-50/70 px-3 py-3 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400">
                                        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/40">
                                            <Lock />
                                        </span>
                                        <div>
                                            <p className="text-sm font-semibold leading-tight">Conexión segura</p>
                                            <p className="mt-0.5 text-xs leading-relaxed text-emerald-700/90 dark:text-emerald-400/90">
                                                Protegido con certificado SSL (HTTPS). Tus datos viajan cifrados.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}

export default LoginPage;
