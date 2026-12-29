import type { Metadata } from "next";
import { Paragraphs } from "@/components/site/Paragraphs";
import { Photo } from "@/components/site/Photo";
import VideoPlayer from "@/components/site/VideoPlayer";
import { getPage, photo } from "@/lib/cms/data";
import { pageMetadata } from "@/lib/cms/metadata";
import { aboutCopy, pageCopy } from "@/lib/copy";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("about-page");

const copy = pageCopy["about-page"];

export default async function About() {
    const page = await getPage("about-page");
    const team = photo(page.teamPhoto);
    return (
        <>
            <div className="mx-auto mb-15 max-w-6xl items-center justify-center p-4">
                <h1 className="mb-5 text-2xl font-bold text-gray-800">{page.heading || copy.heading}</h1>
                <h2 className="mb-5 text-xl font-bold text-gray-800">Meet the Team</h2>
                <div className='overflow-hidden'>
                    <Photo className="mx-auto scale-150" src={team?.src ?? "/team.jpg"} alt={team?.alt ?? "Photo of the wade contracting team"} width={800} height={600} loading="eager"/>
                </div>
                <div className="mb-5 text-center text-gray-800">
                    <p className='mb-5 text-sm font-semibold'>{page.teamCaption || aboutCopy.teamCaption}</p>
                    <Paragraphs text={page.teamText || aboutCopy.teamText} className="not-last:mb-3"/>
                </div>
                <div className="my-6 border-t border-gray-300"></div>
                <div>
                    <div className="mx-auto text-lg leading-relaxed text-gray-800 space-y-4 md:text-sm">
                        <Paragraphs text={page.text || copy.text}/>
                    </div>
                    <VideoPlayer src='/videos/History.mp4' type='video/mp4' />
                </div>
            </div>
            <div className="flex w-full items-center justify-center gap-1 bg-gray-700 text-white h-[150px]">
                <h4 className="text-2xl">We are always happy to hear from you</h4>
            </div>
        </>
    )
}
