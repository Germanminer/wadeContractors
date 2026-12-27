import Link from 'next/link';
import HeroSlideshow from '../components/HeroSlideshow';
import Socials from '../components/Socials';
import Service from '../components/Service';
import Slideshow from '../components/Slideshow';
import YoutubeEmbed from '../components/YoutubeEmbed';
import FacebookPageEmbed from '../components/FacebookPageEmbed';

export const metadata = {
  title: 'Agricultural Contractors Waikato | Earthmoving, Site Works & Drainage | Wade Contractors',
  description: 'Family-run agricultural and earthmoving contractors in Te Aroha, working across the Waikato for over 30 years. Earthworks, site works, drainage, farm tracks and muck spreading.',
  openGraph: {
    url: 'https://www.wadecontractors.co.nz/',
    siteName: 'Wade Contractors - Earthmoving, effluent management, laser drainage Waikato farm contractors',
    title: 'Agricultural Contractors Waikato | Earthmoving, Site Works & Drainage | Wade Contractors',
    description: 'Family-run agricultural and earthmoving contractors in Te Aroha, working across the Waikato for over 30 years. Earthworks, site works, drainage, farm tracks and muck spreading.',
    type: 'website',
    images: ['/team.jpg'],
  },
  alternates: { canonical: '/' },
};

const displayServices = [
    {
        src: "/excavator.jpg",
        text: "Earthmoving & Site Works",
        link: "/services/earth-moving-site-works",
        description: "Agricultural earthmoving and site preparation for goat and cow houses, poultry sheds, dairies and stand-off pads. Our laser blades level a site to within 10mm.",
    },
    {
        src: "/servicePics/motorGrader.jpg",
        text: "Farm Tracks, Races & Tanker Tracks",
        link: "/services/track-and-race-repairs",
        description: "We build and repair farm races and tracks with a sound base, good compaction, a crowned surface and drainage. We can also set up a maintenance program.",
    },
    {
        src: "/servicePics/EffluentSpreading.jpg",
        text: "Effluent & Muck Spreading",
        link: "/services/effluent-spreading",
        description: "We spread dairy effluent on paddocks. We also clear shavings from goat houses and chicken sheds, then compost or spread them.",
    },
    {
        src: "/digger.webp",
        text: "Effluent Pond Construction",
        link: "/services/effluent-construction",
        description: "We build and clean effluent storage ponds, positioned for your soil type and ground levels and built to meet consent conditions.",
    },
    {
        src: "/servicePics/LaserDrainage.jpg",
        text: "Laser Drainage",
        link: "/services/laser-drainage",
        description: "Laser-guided drainage and Novo-flow trenching for farm paddocks, with a mole plough and a side unloading gravel bin.",
    },
    {
        src: "/culvert.webp",
        text: "Culverts & Bridges",
        link: "/services/culverts",
        description: "Culverts and bridges for farm crossings. See photos and video of our work.",
    },
];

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

export default function Home() {
    return (
        <>
            <HeroSlideshow/>
            <div className="mx-auto max-w-7xl items-center justify-between p-6 md:flex">
                <div className="mx-auto max-w-5xl px-6 py-12 text-center text-lg text-gray-800 md:text-xl">
                    <h1 className='mb-5 text-2xl font-semibold'>
                        Agricultural and Earthmoving Contractors in the Waikato
                    </h1>
                    <p>
                        Wade Contractors is a family business near Te Aroha. We have provided agricultural contracting
                        services in the Waikato for over 30 years. We are dairy and goat farmers ourselves, so we
                        understand what a job on a working farm needs.
                    </p>
                    <p className="mt-4">
                        Our work covers earthworks, site works, drainage, farm tracks, effluent ponds and muck spreading. We also
                        have <Link href="/hire" className="underline">machinery for hire</Link> by the day or week,
                        including a 10 tonne muck spreader.
                    </p>
                    <Link href="about" className='text-sm'>Read more…</Link>
                </div>
                <div className="ml-6">
                    <Socials/>
                </div>
            </div>
            <div className="mx-auto max-w-7xl px-6 pb-12 md:py-12">
                <h2 className="mb-8 text-center text-2xl font-semibold text-gray-800">
                    Our earthworks and farm contracting services
                </h2>
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {displayServices.map(function (_service, index) {
                        return <Service {..._service} key={index}/>
                    })}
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
                    <Slideshow images={slideShowImages}/>
                    <FacebookPageEmbed link='https://www.facebook.com/WadeContractors/'/>
                </div>
            </div>
            <div className="mx-auto mb-15 max-w-6xl p-4">
                <div className="mb-4 text-center">
                    <h3 className="mb-2 text-xl font-bold">
                        Feature Videos
                    </h3>
                    <h4 className="mb-2 text-l">
                        You will find more videos on our services pages, if there's anything you need more information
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
