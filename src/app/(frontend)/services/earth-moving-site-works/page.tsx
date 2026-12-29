import type { Metadata } from "next";
import { Paragraphs } from "@/components/site/Paragraphs";
import Slideshow from "@/components/site/Slideshow";
import VideoPlayer from "@/components/site/VideoPlayer";
import { getPage, photos } from "@/lib/cms/data";
import { pageMetadata } from "@/lib/cms/metadata";
import { pageCopy } from "@/lib/copy";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("earthmoving-page");

const copy = pageCopy["earthmoving-page"];

const boardDrainImages: string[] = [
    "/siteWorksPics/DrainCrossingpics/688436_orig.jpg",
    "/siteWorksPics/DrainCrossingpics/747489_orig.jpg",
    "/siteWorksPics/DrainCrossingpics/1430518_orig.jpg",
    "/siteWorksPics/DrainCrossingpics/1542928_orig.jpg",
    "/siteWorksPics/DrainCrossingpics/2278713_orig.jpg",
    "/siteWorksPics/DrainCrossingpics/3248248_orig.jpg",
    "/siteWorksPics/DrainCrossingpics/5989050_orig.jpg",
    "/siteWorksPics/DrainCrossingpics/6479602_orig.jpg",
    "/siteWorksPics/DrainCrossingpics/7196066_orig.jpg",
    "/siteWorksPics/DrainCrossingpics/7669762_orig.jpg",
    "/siteWorksPics/DrainCrossingpics/9566015_orig.jpg",
    "/siteWorksPics/DrainCrossingpics/9882525_orig.jpg",
]

export default async function EarthMovingSiteWorks() {
    const page = await getPage("earthmoving-page");
    const own = photos(page.photos);
    const gallery = own.length > 0 ? own : boardDrainImages.map((src) => ({ src }));
    return (
        <>
            <div className='mx-auto max-w-7xl px-6 py-12 space-y-2'>
                <h1 className='text-2xl font-bold text-gray-800'>
                    {page.heading || copy.heading}
                </h1>
                <div className='max-w-3xl'>
                    <Paragraphs text={page.text || copy.text} className="text-sm text-gray-800"/>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <VideoPlayer src="/videos/bigDigoutSiteWorks.mp4" type="video/mp4"/>
                    <VideoPlayer src="/videos/SmartSheltersSiteWorks.mp4" type="video/mp4"/>
                    <div className="md:col-span-2 flex justify-center">
                        <div className="w-full md:max-w-2xl">
                            <VideoPlayer src='/videos/motorGradingVideo.mp4' type='video/mp4'/>
                        </div>
                    </div>
                </div>
                <h2 className='text-xl font-semibold text-gray-800'>
                    Board Drain Crossing
                </h2>
                <Slideshow images={gallery}/>
            </div>
        </>
    )
}
