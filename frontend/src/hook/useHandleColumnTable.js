// Hook for table
import React, { useMemo, useState } from 'react';

export const useHandleColumnTable = (cols = []) => {
    const colIds = cols.map((i) => i.id) || [];
    const [activeCols, setActiveCols] = useState(colIds);
    const columns = useMemo(() => {
        return cols.filter((col) => activeCols.includes(col.id));
    }, [cols, activeCols]);

    return {
        columns,
        activeCols,
        setActiveCols,
    };
};
