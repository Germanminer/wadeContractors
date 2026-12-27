import VideoPlayer from '../../../components/VideoPlayer';

export const metadata = {
  title: 'Effluent Spreading | Wade Contractors',
  description: 'Effluent Spreading · Family Business. Welcome to Wade Contractors.',
  alternates: { canonical: '/services/effluent-spreading' },
};

export default function EffluentSpreading() {
    return (
        <>
            <div className='mx-auto max-w-7xl px-6 py-12 space-y-2'>
                <h1 className='text-2xl font-bold text-gray-800'>Effluent Spreading</h1>
                <p className="text-xs text-gray-800 md:text-sm">
                    DAIRY EFFLUENT IS A SOURCE OF NITROGEN AND TRACE ELEMENTS THAT CAN INCREASE PASTURE PRODUCTION.
                    IN ADDITION THE ORGANIC MATTER CONTAINED WITHIN IT WILL ALSO IMPROVE SOIL WATER HOLDING CAPABILITY,
                    SOIL AERATION, DRAINAGE AND SOIL TILLAGE CHARACTERISTICS.
                    RESEARCH IS SHOWING THAT 100 COWS WILL PRODUCE APPROXIMATELY 590KG PER YEAR OF NITROGEN BACK INTO
                    THE SOIL IF SPREAD ON PADDOCKS EFFICIENTLY.
                    WE WILL WORK WITH YOU TO DEVELOP A PLAN THAT SUITS YOUR CONDITIONS.
                </p>
                <VideoPlayer src='/videos/EffluentSpreadersWorkingTwo.mp4' type='video/mp4'/>
            </div>
        </>
    )
}
