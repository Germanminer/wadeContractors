import type { Metadata } from "next";
import Link from "next/link";
import FacebookPageEmbed from "@/components/site/FacebookPageEmbed";
import HeroSlideshow from "@/components/site/HeroSlideshow";
import { Paragraphs } from "@/components/site/Paragraphs";
import Service from "@/components/site/Service";
import Slideshow from "@/components/site/Slideshow";
import Socials from "@/components/site/Socials";
import YoutubeEmbed from "@/components/site/YoutubeEmbed";
import { getPage, getSiteSettings, photos } from "@/lib/cms/data";
import { pageMetadata } from "@/lib/cms/metadata";
import { pageCopy, homeCards } from "@/lib/copy";
import { standardSettings } from "@/lib/site";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("home-page");

const copy = pageCopy["home-page"];

const slideShowImages = [
    "/culvert.webp",
    "/team.jpg",
    "/digger.webp",
    "/homeSlideShow/scraper.jpg",
    "/mainHeroSlideshowTractorWTrailer.jpg",
    "/roller.jpg",
    "/homeSlideShow/EffluentSpreaderHome.jpg",
    "/homeSlideShow/wetEffluentSpreader.jpg",
    "/EffluentPics/EffluentSpreadingOutside.jpg",
    "/EffluentPics/EffluentSpreaderOutside2.jpeg",
    "/EffluentPics/EffluentLoading.jpeg",
    "/drainagePics/photo-4_orig.jpg",
    "/drainagePics/photo-1_orig.jpg",
    "/drainagePics/photo-2_orig.jpg",
    "/drainagePics/sidedigger_orig.jpg",
    "/drainagePics/img-8149_orig.jpg"
]

export default async function Home() {
    const [page, settings] = await Promise.all([getPage("home-page"), getSiteSettings()]);
    const gallery = photos(page.galleryPhotos);
    // An address in Site settings replaces the standard one.
    const social = (platform: "facebook" | "instagram" | "youtube") =>
        (settings.socialLinks?.find((link) => link.platform === platform) ?? standardSettings.socialLinks.find((link) => link.platform === platform)!).url;
    const urls = { facebook: social("facebook"), instagram: social("instagram"), youtube: social("youtube") };
    return (
        <>
            <HeroSlideshow photos={photos(page.heroPhotos)}/>
            <div className="mx-auto max-w-7xl items-center justify-between p-6 md:flex">
                <div className="mx-auto max-w-5xl px-6 py-12 text-center text-lg text-gray-800 md:text-xl">
                    <h1 className='mb-5 text-2xl font-semibold'>
                        {page.heading || copy.heading}
                    </h1>
                    <Paragraphs text={page.text || copy.text} className="[&+p]:mt-4"/>
                    <Link href="/about" className='text-sm'>Read more…</Link>
                </div>
                <div className="ml-6">
                    <Socials urls={urls}/>
                </div>
            </div>
            <div className="mx-auto max-w-7xl px-6 pb-12 md:py-12">
                <h2 className="mb-8 text-center text-2xl font-semibold text-gray-800">
                    Our earthworks and farm contracting services
                </h2>
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {homeCards.map(({ key, src, name, link, text }) => (
                        <Service key={key} src={src} text={name} link={link} description={page[key] || text}/>
                    ))}
                </div>
            </div>
            <div className="mx-auto max-w-4xl p-4">
                <div className="mb-4 text-center">
                    <h3 className="mb-2 text-2xl font-semibold">
                        Wade Contractors in Action
                    </h3>
                    <Link href="/services" className="text-xl">
                        Visit our services for more information
                    </Link>
                </div>
                <div className='md:flex'>
                    <Slideshow images={gallery.length > 0 ? gallery : slideShowImages.map((src) => ({ src }))}/>
                    <FacebookPageEmbed link={urls.facebook}/>
                </div>
            </div>
            <div className="mx-auto mb-15 max-w-6xl p-4">
                <div className="mb-4 text-center">
                    <h3 className="mb-2 text-xl font-bold">
                        Feature Videos
                    </h3>
                    <h4 className="mb-2 text-l">
                        You will find more videos on our services pages, if there&apos;s anything you need more information
                        on just give us a call or fill out the contact form in the bottom right.
                    </h4>

                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 justify-items-center">
                    <div className="w-full max-w-xs sm:max-w-sm md:max-w-md">
                        <YoutubeEmbed videoId="8oPjE_vtv9U" isShort/>
                    </div>
                    <div className="w-full max-w-xs sm:max-w-sm md:max-w-md">
                        <YoutubeEmbed videoId="7IwLPLC9rto" isShort/>
                    </div>
                </div>
            </div>
        </>
    )
}
