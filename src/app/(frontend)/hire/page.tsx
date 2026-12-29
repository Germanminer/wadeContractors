import type { Metadata } from "next";
import { Paragraphs } from "@/components/site/Paragraphs";
import TextImagePair from "@/components/site/TextImagePair";
import { getPage, photo } from "@/lib/cms/data";
import { pageMetadata } from "@/lib/cms/metadata";
import { pageCopy } from "@/lib/copy";

export const generateMetadata = (): Promise<Metadata> => pageMetadata("hire-page");

const copy = pageCopy["hire-page"];

const standardMachines: { src: string; title: string; text?: string }[] = [
    {src:"/roller.jpg",title:"10 tonne roller",text:"(Sheep foot shell kit optional)"},
    {src:'/vibratingRoller.jpg',title:"4.5 tonne vibrating roller"},
    {src:'/muckSpreader.jpg',title:"10 tonne muckspreader"},
    {src:"/trailer.png",title:"10 Tonne tip trailer"},
]

export default async function EquipmentHire() {
    const page = await getPage("hire-page");
    const own = (page.machines ?? []).flatMap((machine) => {
        const picture = photo(machine.photo);
        return picture ? [{ src: picture.src, title: machine.name, text: machine.note ?? undefined }] : [];
    });
    const machines = own.length > 0 ? own : standardMachines;
    return (
        <>
            <div className='mx-auto mb-10 max-w-7xl'>
                <div className="my-10 mb-4 text-center text-3xl">
                    <h2>{page.heading || copy.heading}</h2>
                    <Paragraphs text={page.text || copy.text}/>
                </div>
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                    {machines.map(function (pair, index) {
                        return <TextImagePair {...pair} key={index}/>
                    })}
                </div>
            </div>
        </>
    )
}
