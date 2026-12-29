'use client';

import { useState } from 'react';
import { telHref } from '@/lib/contact';

export default function Footer({ businessName, phone, address }: { businessName: string; phone: string; address: string }) {
    const [year] = useState(() => new Date().getFullYear());
    return (
        <>
            <footer className="flex-shrink-0 bg-gray-900 text-white">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 py-12 md:grid-cols-3">

                    {/* Logo & Brand */}
                    <div className="flex flex-col items-center gap-4 md:items-start">
                        <img src="/logo.webp" alt="Wade Contractors Logo" className="h-14 w-auto" width="120" height="60"/>
                    </div>

                    {/* Address */}
                    <div className="text-center text-sm text-white space-y-1 md:text-left">
                        <span className="text-xl font-bold">{businessName}</span>
                        {address.split('\n').map((line, index) => <p key={index}>{line}</p>)}
                    </div>

                    {/* Contact */}
                    <div className="flex flex-col items-center gap-2 md:items-end">
                        <a href={telHref(phone)}
                           className="flex flex-col items-center gap-1 text-lg font-medium transition-colors hover:text-yellow-500">
                            <span className="text-2xl font-semibold">Call now</span>
                            <span>{phone}</span>
                        </a>
                    </div>
                </div>

                {/* separator line */}
                <div className="mt-6 border-t border-gray-700"></div>
                <div className="mx-auto flex max-w-7xl justify-start gap-4 px-6 py-4 text-gray-400 md:justify-center">
                    <p className="mt-2 text-sm text-white">
                        &copy; {year} {businessName}.
                        <br className="md:hidden " />
                        <span className="hidden md:inline"> </span>
                         All rights reserved.
                        <span className="hidden md:inline"> |</span> Site by <a href="https://pascalburri.co.nz">Pascal Burri</a>
                    </p>
                </div>
            </footer>
        </>
    )
}
