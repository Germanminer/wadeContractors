'use client';

import { useEffect, useRef } from 'react';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';

type Player = ReturnType<typeof videojs>;

/** The video player. `options` must keep its identity between renders (VideoPlayer.tsx). */
export default function VideoJS({ options }: { options: { sources: { src: string; type: string }[]; [name: string]: unknown } }) {
    const boxRef = useRef<HTMLDivElement>(null);
    const playerRef = useRef<Player | null>(null);

    useEffect(() => {
        if (!playerRef.current) {
            const videoElement = document.createElement("video-js");
            videoElement.classList.add('vjs-big-play-centered');
            boxRef.current?.appendChild(videoElement);
            playerRef.current = videojs(videoElement, options);
        } else {
            playerRef.current.src(options.sources);
        }
    }, [options]);

    useEffect(() => () => {
        const player = playerRef.current;
        if (player && !player.isDisposed()) player.dispose();
        playerRef.current = null;
    }, []);

    return (
        <div data-vjs-player="">
            <div ref={boxRef} />
        </div>
    );
}
