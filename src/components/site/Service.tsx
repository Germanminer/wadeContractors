import Link from 'next/link';
import { Photo } from './Photo';

export default function Service({src, text, link, description}: {src: string; text: string; link: string; description?: string}) {
    return (
        <>
            <Link href={link}
                  className="block overflow-hidden rounded-lg shadow transition group hover:shadow-lg">
                <div className="w-full overflow-hidden bg-gray-200 aspect-[16/9]">
                    <Photo src={src} alt={text}
                         className="h-full w-full object-cover"
                         width={640}
                         height={360}/>
                </div>
                <div className="bg-white p-4">
                    <h2 className="text-lg font-semibold text-gray-800 transition group-hover:text-blue-600">
                        {text}
                    </h2>
                    {description && <p className="mt-2 text-gray-700">{description}</p>}
                </div>
            </Link>
        </>
    )
}
