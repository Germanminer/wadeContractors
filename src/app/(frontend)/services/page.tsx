import type { Metadata } from "next";
import { Paragraphs } from "@/components/site/Paragraphs";
import Service from "@/components/site/Service";
import { getPage } from "@/lib/cms/data";
import { pageMetadata } from "@/lib/cms/metadata";
import { pageCopy, servicesClosing } from "@/lib/copy";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("services-page");

const copy = pageCopy["services-page"];

const services = [
    {src:"/excavator.jpg", text: "Earth moving & Site Works",link:"/services/earth-moving-site-works"},
    {src:"/servicePics/laserBlade.jpg",text:"Laser grader Hireage",link:"/services/laser-grader-hireage"},
    {src:"/servicePics/EffluentSpreading.jpg", text: "Effluent Spreading",link: "/services/effluent-spreading"},
    {src:"/culvert.webp", text: "Culverts", link: "/services/culverts"},
    {src:"/servicePics/LaserDrainage.jpg",text:"Laser Drainage",link:"/services/laser-drainage"},
    {src:"/servicePics/motorGrader.jpg",text:"Track & Race Repairs",link:"/services/track-and-race-repairs"},
]

export default async function Services() {
    const page = await getPage("services-page");
    return (
        <>
            <div className="mx-auto max-w-7xl px-6 py-12">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">{page.heading || copy.heading}</h1>
                    <Paragraphs text={page.text || copy.text} className="mb-8 text-gray-800"/>
                </div>
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {services.map(function (_service, index) {
                        return <Service {..._service} key={index}/>
                    })}
                </div>
                <Paragraphs text={page.closing || servicesClosing} className="mt-8 text-gray-800 min-w-1/2 max-w-3/4"/>
            </div>
        </>
    )
}
