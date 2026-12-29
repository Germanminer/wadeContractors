'use client';

import { useMemo } from 'react';
import VideoJS from './VideoJs';

function videoToThumbnail(path: string) {
    return path
        .replace("/videos/", "/thumbnails/")
        .replace(/\.[^/.]+$/, ".webp");
}

export default function VideoPlayer({src, type}: {src: string; type: string}) {
    const options = useMemo(() => ({
        autoplay: false,
        controls: true,
        responsive: true,
        fluid: true,
        poster: videoToThumbnail(src),
        sources: [{ src, type }],
    }), [src, type]);

    return <VideoJS options={options} />;
}
