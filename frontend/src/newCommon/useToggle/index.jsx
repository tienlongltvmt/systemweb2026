import { useState, useRef, useCallback } from 'react';

export default function useToggle(initial = false) {
    const [state, setState] = useState(initial);
    const ref = useRef(state);

    const toggle = useCallback((value) => {
        const newValue = typeof value === 'boolean' ? value : !ref.current;

        ref.current = newValue;
        setState(newValue);
    }, []);

    return [state, toggle];
}
