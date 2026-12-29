import type { Metadata } from "next";
import { Paragraphs } from "@/components/site/Paragraphs";
import VideoPlayer from "@/components/site/VideoPlayer";
import { getPage } from "@/lib/cms/data";
import { pageMetadata } from "@/lib/cms/metadata";
import { pageCopy } from "@/lib/copy";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("effluent-spreading-page");

const copy = pageCopy["effluent-spreading-page"];

export default async function EffluentSpreading() {
    const page = await getPage("effluent-spreading-page");
    return (
        <>
            <div className='mx-auto max-w-7xl px-6 py-12 space-y-2'>
                <h1 className='text-2xl font-bold text-gray-800'>{page.heading || copy.heading}</h1>
                <Paragraphs text={page.text || copy.text} className="text-xs text-gray-800 md:text-sm"/>
                <VideoPlayer src='/videos/EffluentSpreadersWorkingTwo.mp4' type='video/mp4'/>
            </div>
        </>
    )
}
