import React from "react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#0a0a0a] p-6 md:p-12">
            <div className="mb-10 transition-transform hover:scale-105 active:scale-95">
                <img src="/Logo - White.png" alt="IISKM Logo" className="h-20 w-auto" />
            </div>
            <div className="w-full flex justify-center animate-in fade-in zoom-in duration-500">
                {children}
            </div>
        </div>
    );
}
