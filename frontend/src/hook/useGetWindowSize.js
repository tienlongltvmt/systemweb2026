import { useCallback, useEffect, useState } from 'react';

export const useGetWindowSize = () => {
    const [windowSize, setWindowSize] = useState([window.innerWidth, window.innerHeight]);

    useEffect(() => {
        const handleWindowResize = () => {
            setWindowSize([window.innerWidth, window.innerHeight]);
        };

        window.addEventListener('resize', handleWindowResize);

        return () => {
            window.removeEventListener('resize', handleWindowResize);
        };
    });

    const width = windowSize[0];
    const height = windowSize[1];
    // Consider tablet in portrait (<=1024 width) and tablet in landscape where
    // width is between 1025-1366 but height <=1024 and devicePixelRatio is high (to avoid small desktop screens)
    const isLandscapeTablet = width > 1024 && width <= 1366 && height <= 1024 && (window.devicePixelRatio || 1) >= 1.5;
    const isTablet = width <= 1024 || isLandscapeTablet;

    return { windowSize, isTablet };
};
