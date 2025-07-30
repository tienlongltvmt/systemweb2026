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

    const isTablet =  windowSize[0] < 900 ? true : false;

    return { windowSize , isTablet };
};
