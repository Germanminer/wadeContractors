import Link from "next/link";

export const notFoundTitle = "Page Not Found | Wade Contractors";

/** The 404 text, for src/app/(frontend)/not-found.tsx and src/app/global-not-found.tsx. */
export function NotFoundMessage() {
    return (
        <div className="flex min-h-[50vh] flex-col items-center justify-center p-4 text-center">
            <h1 className="mb-4 text-3xl font-bold text-gray-900">
                This page does not exist
            </h1>
            <p className="text-gray-700">
                Sorry, we couldn&apos;t find the page you&apos;re looking for.
            </p>
            <Link href="/" className="mt-5 inline-flex items-center rounded-2xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-md transition-colors duration-200 hover:bg-blue-700">
                Home
            </Link>
        </div>
    );
}
