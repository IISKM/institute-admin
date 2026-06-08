export default function LandingLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen w-full flex overflow-hidden bg-[#0a0a0a]">
            {/* Left Side: Branding */}
            <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 text-white">
                <div className="absolute inset-0 bg-gradient-to-br from-[#052c14] via-[#0a0a0a] to-[#0a0a0a]" />
                <div className="absolute inset-0 opacity-5">
                    <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-[#eab308] blur-3xl" />
                    <div className="absolute bottom-32 right-16 w-48 h-48 rounded-full bg-[#eab308] blur-2xl" />
                </div>

                <div className="relative z-10">
                    <div className="mb-8">
                        <img src="/Logo - White.png" alt="IISKM Logo" className="h-14 w-auto" />
                    </div>

                    <div className="max-w-md mt-16">
                        <h1 className="text-5xl font-extrabold mb-6 leading-tight">
                            Institute <span className="text-[#eab308]">Admin</span> Panel
                        </h1>
                        <p className="text-lg text-gray-400">
                            Manage and oversee all operations of the Institute of Information Studies & Knowledge Management from one central dashboard.
                        </p>
                    </div>
                </div>

                <div className="relative z-10 text-sm text-gray-600">
                    <p>&copy; 2026 IISKM. All rights reserved.</p>
                </div>
            </div>

            {/* Right Side: Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12">
                {children}
            </div>
        </div>
    );
}
