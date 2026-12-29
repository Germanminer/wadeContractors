import type { Metadata } from "next";
import { Paragraphs } from "@/components/site/Paragraphs";
import YoutubeEmbed from "@/components/site/YoutubeEmbed";
import { getPage } from "@/lib/cms/data";
import { pageMetadata } from "@/lib/cms/metadata";
import { pageCopy, graderHireNote } from "@/lib/copy";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("laser-grader-page");

const copy = pageCopy["laser-grader-page"];

export default async function LaserGraderHireage() {
    const page = await getPage("laser-grader-page");
    return (
        <>
            <div className="mx-auto flex max-w-7xl flex-col items-center p-6 text-center space-y-6">
                <h2 className="text-3xl font-bold text-gray-800">
                    {page.heading || copy.heading}
                </h2>
                <div className="max-w-2xl text-gray-600 space-y-3">
                    <Paragraphs text={page.text || copy.text}/>
                    <Paragraphs text={page.hireNote || graderHireNote} className="font-semibold text-gray-800"/>
                </div>
                <div className="w-full max-w-md shadow-xl">
                    <YoutubeEmbed videoId='8oPjE_vtv9U' isShort/>
                </div>
            </div>
        </>
    )
}
