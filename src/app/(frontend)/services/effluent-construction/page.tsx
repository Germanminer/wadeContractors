import type { Metadata } from "next";
import { Paragraphs } from "@/components/site/Paragraphs";
import { Photo } from "@/components/site/Photo";
import { getPage, photos } from "@/lib/cms/data";
import { pageMetadata } from "@/lib/cms/metadata";
import { pageCopy } from "@/lib/copy";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("effluent-ponds-page");

const copy = pageCopy["effluent-ponds-page"];

const standardPhotos = [
    {src:"/digger.webp", alt:"Digger"},
    {src:"/EffluentPics/EffluentPond3.jpg", alt:"Crew in effluent Pond"},
    {src:"/EffluentPics/EffluentPond4.jpg", alt:"Trailer in effluent Pond"},
    {src:"/EffluentPics/EffluentPondDigging.jpg", alt:"Laying pipes"},
    {src:"/EffluentPics/EffluentPondDigging2.jpg", alt:"Laying pipes 2.0"},
]

export default async function EffluentPondConstruction() {
    const page = await getPage("effluent-ponds-page");
    const own = photos(page.photos);
    const gallery = own.length > 0 ? own : standardPhotos;
    return (
        <>
            <div className='mx-auto max-w-7xl px-6 py-12 space-y-2'>
                <h1 className='text-2xl font-bold text-gray-800'>{page.heading || copy.heading}</h1>
                <div className="text-xs text-gray-700 space-y-3 md:text-sm">
                    <Paragraphs text={page.text || copy.text}/>
                </div>
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                    {gallery.map(function (image, index) {
                        return (
                            <div className="flex flex-col items-center text-center" key={index}>
                                <Photo
                                    src={image.src}
                                    alt={image.alt}
                                    className="w-full rounded-lg object-cover shadow-lg h-120"
                                    width={600}
                                    height={400}
                                    loading="lazy"
                                />
                            </div>
                        )
                    })}
                </div>
            </div>
        </>
    )
}
