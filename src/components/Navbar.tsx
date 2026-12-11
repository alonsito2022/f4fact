"use client";
// import Link from "next/link";
// import Image from "next/image";
import { signOut, useSession } from "next-auth/react";
import { IUser } from "@/app/types";
import React, { useState, useEffect, useRef } from "react";
import ThemeToggle from "@/components/ThemeToggle";
// import ImageCircle from "./images/ImageCircle";
// import UserCircle from "./icons/UserCircle";
// import { useRouter } from "next/navigation";
// import { formatDate } from "@/lib/functions";
import { useSidebar } from "@/components/context/SidebarContext";
import { useChristmas } from "@/components/context/ChristmasContext";
import HeaderAnnouncement from "./HeaderAnnouncement";
import SantaHat from "./SantaHat";

function Navbar() {
    const { data: session, update } = useSession();
    const u = session?.user as IUser;
    const { isSidebarOpen, toggleSidebar } = useSidebar();
    const { isChristmasEnabled } = useChristmas();
    const menuRef = useRef<HTMLDivElement>(null);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        if (!menuOpen) return;

        const onPointerDown = (event: MouseEvent) => {
            if (!menuRef.current?.contains(event.target as Node)) {
                setMenuOpen(false);
            }
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setMenuOpen(false);
        };

        document.addEventListener("mousedown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("mousedown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [menuOpen]);

    // useEffect(() => {
    //     setMounted(true)
    //   }, [])

    //   if (!mounted) {
    //     return null
    //   }

    const handleLogout = async () => {
        setMenuOpen(false);
        await signOut({ redirect: true });
    };

    const avatarSrc =
        u?.avatar != null && u?.avatar != ""
            ? `${process.env.NEXT_PUBLIC_BASE_API}/media/users/${u?.avatar}`
            : "/images/users/user-profile-avatar.png";
    const roleLabel = u?.isSuperuser ? "Superusuario" : "Usuario";
    const branchLabel =
        u?.subsidiaryName && u?.subsidiarySerial
            ? `${u.subsidiaryName} (${u.subsidiarySerial})`
            : "Sin asignar";

    return (
        <div className="sticky top-0 z-30 w-full">
            <HeaderAnnouncement />
            <nav
                className={`w-full h-16 bg-white border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700 font-encodeSansCondensed transition-all duration-300 ease-in-out ${
                    isSidebarOpen ? "lg:pl-64" : ""
                }`}
            >
                {/* <div className=" bg-red-300 dark:bg-red-500 text-center p-1 text-sm">Hoy, {formatDate(new Date())}, se presenta intermitencia en los servidores de la SUNAT. La obtención del PDF y CDR podría demorar, sin embargo puede seguir facturando. Nuestro sistema los enviará automáticamente cuando sea posible.</div> */}
                <div className="px-3 py-3 lg:px-5 lg:pl-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center justify-start">
                            <button
                                type="button"
                                onClick={toggleSidebar}
                                id="toggleSidebarMobile"
                                className="p-2 text-gray-600 rounded hover:text-gray-900 dark:text-gray-400"
                            >
                                {isSidebarOpen ? (
                                    // Ícono de "Cerrar" (X)
                                    <svg
                                        className="w-6 h-6"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                            clipRule="evenodd"
                                        ></path>
                                    </svg>
                                ) : (
                                    // Ícono de "Menú" (☰)
                                    <svg
                                        className="w-6 h-6"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                                            clipRule="evenodd"
                                        ></path>
                                    </svg>
                                )}
                            </button>

                            <a
                                href="/dashboard"
                                className="relative ml-2 md:mr-24 hidden sm:flex shrink-0 items-center transition-opacity hover:opacity-80 dark:rounded-xl dark:bg-white/10 dark:px-2.5 dark:py-1.5"
                            >
                                {isChristmasEnabled && (
                                    <span className="santa-hat pointer-events-none absolute -right-3 -top-4 z-10 w-11">
                                        <SantaHat className="h-auto w-full rotate-12 drop-shadow-sm" />
                                    </span>
                                )}
                                <img
                                    src="/images/tufact-logo.png"
                                    width={1200}
                                    height={326}
                                    className="h-9 w-auto max-w-[220px] shrink-0 object-contain"
                                    alt="TUFACT"
                                />
                            </a>
                            {/* <form action="#" method="GET" className="hidden lg:block lg:pl-3.5">
                            <label htmlFor="topbar-search" className="sr-only">Search</label>
                            <div className="relative mt-1 lg:w-96">
                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                    <svg className="w-5 h-5 text-gray-500 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd"></path></svg>
                                </div>
                                <input type="text" name="email" id="topbar-search" className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full pl-10 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-primary-500 dark:focus:border-primary-500" placeholder="Search" />
                            </div>
                        </form> */}
                        </div>
                        <div className="flex items-center">
                            {/* <div className="hidden mr-3 -mb-1 sm:block">
                            <a className="github-button" href="https://github.com/themesberg/flowbite-admin-dashboard" data-color-scheme="no-preference: dark; light: light; dark: light;" data-icon="octicon-star" data-size="large" data-show-count="true" aria-label="Star themesberg/flowbite-admin-dashboard on GitHub">Star</a>
                        </div> */}

                            {/* <button id="toggleSidebarMobileSearch" type="button" className="p-2 text-gray-500 rounded-lg lg:hidden hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white">
                            <span className="sr-only">Search</span>

                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd"></path></svg>
                        </button> */}

                            {/* <button
                            type="button"
                            data-dropdown-toggle="notification-dropdown"
                            className="p-2 text-gray-500 rounded-lg hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700"
                        >
                            <span className="sr-only">View notifications</span>

                            <svg
                                className="w-6 h-6"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z"></path>
                            </svg>
                        </button>

                        <div
                            suppressHydrationWarning
                            className="z-20 z-50 hidden max-w-sm my-4 overflow-hidden text-base list-none bg-white divide-y divide-gray-100 rounded shadow-lg dark:divide-gray-600 dark:bg-gray-700"
                            id="notification-dropdown"
                        >
                            <div className="block px-4 py-2 text-base font-medium text-center text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                Notifications
                            </div>
                            <div>
                                <a
                                    href="#"
                                    className="flex px-4 py-3 border-b hover:bg-gray-100 dark:hover:bg-gray-600 dark:border-gray-600"
                                >
                                    <div className="flex-shrink-0">
                                        <img
                                            className="rounded-full w-11 h-11"
                                            src="/images/users/bonnie-green.png"
                                            alt="Jese image"
                                        />
                                        <div className="absolute flex items-center justify-center w-5 h-5 ml-6 -mt-5 border border-white rounded-full bg-primary-700 dark:border-gray-700">
                                            <svg
                                                className="w-3 h-3 text-white"
                                                fill="currentColor"
                                                viewBox="0 0 20 20"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path d="M8.707 7.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l2-2a1 1 0 00-1.414-1.414L11 7.586V3a1 1 0 10-2 0v4.586l-.293-.293z"></path>
                                                <path d="M3 5a2 2 0 012-2h1a1 1 0 010 2H5v7h2l1 2h4l1-2h2V5h-1a1 1 0 110-2h1a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V5z"></path>
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="w-full pl-3">
                                        <div className="text-gray-500 font-normal text-sm mb-1.5 dark:text-gray-400">
                                            New message from{" "}
                                            <span className="font-semibold text-gray-900 dark:text-white">
                                                Bonnie Green
                                            </span>
                                            : Hey, whats up? All set for the
                                            presentation?
                                        </div>
                                        <div className="text-xs font-medium text-primary-700 dark:text-primary-400">
                                            a few moments ago
                                        </div>
                                    </div>
                                </a>
                                <a
                                    href="#"
                                    className="flex px-4 py-3 border-b hover:bg-gray-100 dark:hover:bg-gray-600 dark:border-gray-600"
                                >
                                    <div className="flex-shrink-0">
                                        <img
                                            className="rounded-full w-11 h-11"
                                            src="/images/users/jese-leos.png"
                                            alt="Jese image"
                                        />
                                        <div className="absolute flex items-center justify-center w-5 h-5 ml-6 -mt-5 bg-gray-900 border border-white rounded-full dark:border-gray-700">
                                            <svg
                                                className="w-3 h-3 text-white"
                                                fill="currentColor"
                                                viewBox="0 0 20 20"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 7a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1V7z"></path>
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="w-full pl-3">
                                        <div className="text-gray-500 font-normal text-sm mb-1.5 dark:text-gray-400">
                                            <span className="font-semibold text-gray-900 dark:text-white">
                                                Jese leos
                                            </span>{" "}
                                            and{" "}
                                            <span className="font-medium text-gray-900 dark:text-white">
                                                5 others
                                            </span>{" "}
                                            started following you.
                                        </div>
                                        <div className="text-xs font-medium text-primary-700 dark:text-primary-400">
                                            10 minutes ago
                                        </div>
                                    </div>
                                </a>
                                <a
                                    href="#"
                                    className="flex px-4 py-3 border-b hover:bg-gray-100 dark:hover:bg-gray-600"
                                >
                                    <div className="flex-shrink-0">
                                        <img
                                            className="rounded-full w-11 h-11"
                                            src="/images/users/joseph-mcfall.png"
                                            alt="Joseph image"
                                        />
                                        <div className="absolute flex items-center justify-center w-5 h-5 ml-6 -mt-5 bg-red-600 border border-white rounded-full dark:border-gray-700">
                                            <svg
                                                className="w-3 h-3 text-white"
                                                fill="currentColor"
                                                viewBox="0 0 20 20"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path
                                                    fillRule="evenodd"
                                                    d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                                                    clipRule="evenodd"
                                                ></path>
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="w-full pl-3">
                                        <div className="text-gray-500 font-normal text-sm mb-1.5 dark:text-gray-400">
                                            <span className="font-semibold text-gray-900 dark:text-white">
                                                Joseph Mcfall
                                            </span>{" "}
                                            and{" "}
                                            <span className="font-medium text-gray-900 dark:text-white">
                                                141 others
                                            </span>{" "}
                                            love your story. See it and view
                                            more stories.
                                        </div>
                                        <div className="text-xs font-medium text-primary-700 dark:text-primary-400">
                                            44 minutes ago
                                        </div>
                                    </div>
                                </a>
                                <a
                                    href="#"
                                    className="flex px-4 py-3 border-b hover:bg-gray-100 dark:hover:bg-gray-600"
                                >
                                    <div className="flex-shrink-0">
                                        <img
                                            className="rounded-full w-11 h-11"
                                            src="/images/users/leslie-livingston.png"
                                            alt="Leslie image"
                                        />
                                        <div className="absolute flex items-center justify-center w-5 h-5 ml-6 -mt-5 bg-green-400 border border-white rounded-full dark:border-gray-700">
                                            <svg
                                                className="w-3 h-3 text-white"
                                                fill="currentColor"
                                                viewBox="0 0 20 20"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path
                                                    fillRule="evenodd"
                                                    d="M18 13V5a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2h3l3 3 3-3h3a2 2 0 002-2zM5 7a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1zm1 3a1 1 0 100 2h3a1 1 0 100-2H6z"
                                                    clipRule="evenodd"
                                                ></path>
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="w-full pl-3">
                                        <div className="text-gray-500 font-normal text-sm mb-1.5 dark:text-gray-400">
                                            <span className="font-semibold text-gray-900 dark:text-white">
                                                Leslie Livingston
                                            </span>{" "}
                                            mentioned you in a comment:{" "}
                                            <span className="font-medium text-primary-700 dark:text-primary-500">
                                                @bonnie.green
                                            </span>{" "}
                                            what do you say?
                                        </div>
                                        <div className="text-xs font-medium text-primary-700 dark:text-primary-400">
                                            1 hour ago
                                        </div>
                                    </div>
                                </a>
                                <a
                                    href="#"
                                    className="flex px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-600"
                                >
                                    <div className="flex-shrink-0">
                                        <img
                                            className="rounded-full w-11 h-11"
                                            src="/images/users/robert-brown.png"
                                            alt="Robert image"
                                        />
                                        <div className="absolute flex items-center justify-center w-5 h-5 ml-6 -mt-5 bg-purple-500 border border-white rounded-full dark:border-gray-700">
                                            <svg
                                                className="w-3 h-3 text-white"
                                                fill="currentColor"
                                                viewBox="0 0 20 20"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z"></path>
                                            </svg>
                                        </div>
                                    </div>
                                    <div className="w-full pl-3">
                                        <div className="text-gray-500 font-normal text-sm mb-1.5 dark:text-gray-400">
                                            <span className="font-semibold text-gray-900 dark:text-white">
                                                Robert Brown
                                            </span>{" "}
                                            posted a new video: Glassmorphism -
                                            learn how to implement the new
                                            design trend.
                                        </div>
                                        <div className="text-xs font-medium text-primary-700 dark:text-primary-400">
                                            3 hours ago
                                        </div>
                                    </div>
                                </a>
                            </div>
                            <a
                                href="#"
                                className="block py-2 text-base font-normal text-center text-gray-900 bg-gray-50 hover:bg-gray-100 dark:bg-gray-700 dark:text-white dark:hover:underline"
                            >
                                <div className="inline-flex items-center ">
                                    <svg
                                        className="w-5 h-5 mr-2"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"></path>
                                        <path
                                            fillRule="evenodd"
                                            d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
                                            clipRule="evenodd"
                                        ></path>
                                    </svg>
                                    View all
                                </div>
                            </a>
                        </div> */}

                            {/* <button
                            type="button"
                            data-dropdown-toggle="apps-dropdown"
                            className=" p-2 text-gray-500 rounded-lg sm:flex hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700"
                        >
                            <span className="sr-only">View notifications</span>

                            <svg
                                className="w-6 h-6"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path>
                            </svg>
                        </button>

                        <div
                            suppressHydrationWarning
                            className="z-20 z-50 hidden max-w-sm my-4 overflow-hidden text-base list-none bg-white divide-y divide-gray-100 rounded shadow-lg dark:bg-gray-700 dark:divide-gray-600"
                            id="apps-dropdown"
                        >
                            <div className="block px-4 py-2 text-base font-medium text-center text-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                Apps
                            </div>
                            <div className="grid grid-cols-3 gap-4 p-4">
                                <a
                                    href="#"
                                    className="block p-4 text-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600"
                                >
                                    <svg
                                        className="mx-auto mb-1 text-gray-500 w-7 h-7 dark:text-gray-400"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 00.994-1.11l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z"
                                            clipRule="evenodd"
                                        ></path>
                                    </svg>
                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                        Sales
                                    </div>
                                </a>
                                <a
                                    href="#"
                                    className="block p-4 text-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600"
                                >
                                    <svg
                                        className="mx-auto mb-1 text-gray-500 w-7 h-7 dark:text-gray-400"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"></path>
                                    </svg>
                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                        Users
                                    </div>
                                </a>
                                <a
                                    href="#"
                                    className="block p-4 text-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600"
                                >
                                    <svg
                                        className="mx-auto mb-1 text-gray-500 w-7 h-7 dark:text-gray-400"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M5 3a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V5a2 2 0 00-2-2H5zm0 2h10v7h-2l-1 2H8l-1-2H5V5z"
                                            clipRule="evenodd"
                                        ></path>
                                    </svg>
                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                        Inbox
                                    </div>
                                </a>
                                <a
                                    href="#"
                                    className="block p-4 text-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600"
                                >
                                    <svg
                                        className="mx-auto mb-1 text-gray-500 w-7 h-7 dark:text-gray-400"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z"
                                            clipRule="evenodd"
                                        ></path>
                                    </svg>
                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                        Profile
                                    </div>
                                </a>
                                <a
                                    href="#"
                                    className="block p-4 text-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600"
                                >
                                    <svg
                                        className="mx-auto mb-1 text-gray-500 w-7 h-7 dark:text-gray-400"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z"
                                            clipRule="evenodd"
                                        ></path>
                                    </svg>
                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                        Settings
                                    </div>
                                </a>
                                <a
                                    href="#"
                                    className="block p-4 text-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600"
                                >
                                    <svg
                                        className="mx-auto mb-1 text-gray-500 w-7 h-7 dark:text-gray-400"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z"></path>
                                        <path
                                            fillRule="evenodd"
                                            d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z"
                                            clipRule="evenodd"
                                        ></path>
                                    </svg>
                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                        Products
                                    </div>
                                </a>
                                <a
                                    href="#"
                                    className="block p-4 text-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600"
                                >
                                    <svg
                                        className="mx-auto mb-1 text-gray-500 w-7 h-7 dark:text-gray-400"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"></path>
                                        <path
                                            fillRule="evenodd"
                                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z"
                                            clipRule="evenodd"
                                        ></path>
                                    </svg>
                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                        Pricing
                                    </div>
                                </a>
                                <a
                                    href="#"
                                    className="block p-4 text-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600"
                                >
                                    <svg
                                        className="mx-auto mb-1 text-gray-500 w-7 h-7 dark:text-gray-400"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M5 2a2 2 0 00-2 2v14l3.5-2 3.5 2 3.5-2 3.5 2V4a2 2 0 00-2-2H5zm2.5 3a1.5 1.5 0 100 3 1.5 1.5 0 000-3zm6.207.293a1 1 0 00-1.414 0l-6 6a1 1 0 101.414 1.414l6-6a1 1 0 000-1.414zM12.5 10a1.5 1.5 0 100 3 1.5 1.5 0 000-3z"
                                            clipRule="evenodd"
                                        ></path>
                                    </svg>
                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                        Billing
                                    </div>
                                </a>
                                <a
                                    href="#"
                                    className="block p-4 text-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 "
                                >
                                    <svg
                                        className="mx-auto mb-1 text-gray-500 w-7 h-7 dark:text-gray-400"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                                        ></path>
                                    </svg>
                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                        Logout
                                    </div>
                                </a>
                            </div>
                        </div> */}

                            <div className="flex items-center gap-3 px-3 py-1 mr-2 text-xs rounded-lg bg-gray-100 dark:bg-gray-700">
                                <div className="flex items-center">
                                    <span className="mr-1 text-gray-500 dark:text-gray-400">
                                        Ambiente:
                                    </span>
                                    <span
                                        className={`font-medium ${
                                            u?.companyIsProduction
                                                ? "text-green-600 dark:text-green-400"
                                                : "text-amber-600 dark:text-amber-400"
                                        }`}
                                    >
                                        {u?.companyIsProduction
                                            ? "Producción"
                                            : "Demo"}
                                    </span>
                                </div>
                                <div className="w-px h-4 bg-gray-300 dark:bg-gray-600"></div>
                                <div className="flex items-center">
                                    <span className="mr-1 text-gray-500 dark:text-gray-400">
                                        Sucursal:
                                    </span>
                                    <span className="font-medium text-blue-600 dark:text-blue-400">
                                        {u?.subsidiaryName &&
                                        u?.subsidiarySerial
                                            ? `${u?.subsidiaryName} (${u?.subsidiarySerial})`
                                            : "Sin asignar"}
                                    </span>
                                </div>
                            </div>

                            <ThemeToggle />

                            {/* Perfil: estado propio, sin data-dropdown-toggle de Flowbite */}
                            <div className="relative ml-3" ref={menuRef}>
                                <button
                                    type="button"
                                    className="flex items-center gap-2 rounded-full border border-gray-200 bg-white py-1 pl-1 pr-2 text-left shadow-sm transition hover:border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-blue-100 dark:border-gray-600 dark:bg-gray-700 dark:hover:border-gray-500 dark:hover:bg-gray-600 dark:focus:ring-gray-600"
                                    id="user-menu-button-2"
                                    aria-expanded={menuOpen}
                                    aria-haspopup="menu"
                                    aria-controls="dropdown-2"
                                    onClick={() => setMenuOpen((open) => !open)}
                                >
                                    <span className="sr-only">
                                        Abrir menú de usuario
                                    </span>
                                    <img
                                        className="h-8 w-8 rounded-full object-cover ring-2 ring-white dark:ring-gray-800"
                                        src={avatarSrc}
                                        alt="Foto de usuario"
                                    />
                                    <span className="hidden max-w-[9rem] truncate text-sm font-medium text-gray-800 dark:text-gray-100 md:block">
                                        {u?.fullName || "Cuenta"}
                                    </span>
                                    <svg
                                        className={`h-4 w-4 shrink-0 text-gray-500 transition-transform dark:text-gray-300 ${
                                            menuOpen ? "rotate-180" : ""
                                        }`}
                                        viewBox="0 0 20 20"
                                        fill="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </button>

                                {menuOpen && (
                                <div
                                    className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-80 origin-top-right overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl shadow-gray-900/10 dark:border-gray-700 dark:bg-gray-800 dark:shadow-black/50"
                                    id="dropdown-2"
                                    role="menu"
                                    aria-labelledby="user-menu-button-2"
                                >
                                    <div className="bg-gradient-to-br from-slate-800 to-blue-900 px-4 py-4 text-white">
                                        <div className="flex items-center gap-3">
                                            <img
                                                className="h-12 w-12 rounded-full object-cover ring-2 ring-white/30"
                                                src={avatarSrc}
                                                alt=""
                                            />
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold">
                                                    {u?.fullName || "Cuenta"}
                                                </p>
                                                <p className="truncate text-xs text-blue-100/80">
                                                    {u?.email || "Sin correo"}
                                                </p>
                                                <span className="mt-1.5 inline-flex items-center rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-medium tracking-wide text-white">
                                                    {roleLabel}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2 px-4 py-3 text-sm">
                                        <div className="flex items-start justify-between gap-3">
                                            <span className="text-gray-500 dark:text-gray-400">
                                                Empresa
                                            </span>
                                            <span className="max-w-[11rem] truncate text-right font-medium text-gray-900 dark:text-gray-100">
                                                {u?.companyName || "Sin empresa"}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-gray-500 dark:text-gray-400">
                                                Ambiente
                                            </span>
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold ${
                                                    u?.companyIsProduction
                                                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                                                        : "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                                                }`}
                                            >
                                                <span
                                                    className={`h-1.5 w-1.5 rounded-full ${
                                                        u?.companyIsProduction
                                                            ? "bg-emerald-500"
                                                            : "bg-amber-500"
                                                    }`}
                                                />
                                                {u?.companyIsProduction
                                                    ? "Producción"
                                                    : "Demo"}
                                            </span>
                                        </div>
                                        <div className="flex items-start justify-between gap-3">
                                            <span className="text-gray-500 dark:text-gray-400">
                                                Sucursal
                                            </span>
                                            <span className="max-w-[11rem] text-right font-medium text-gray-900 dark:text-gray-100">
                                                {branchLabel}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="border-t border-gray-100 p-2 dark:border-gray-700">
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                                            role="menuitem"
                                        >
                                            <svg
                                                className="h-4 w-4"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                aria-hidden="true"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
                                                />
                                            </svg>
                                            Cerrar sesión
                                        </button>
                                    </div>
                                </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
        </div>
    );
}

export default Navbar;
