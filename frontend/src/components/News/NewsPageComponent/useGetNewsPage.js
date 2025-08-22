// hooks/useGetNewsPage.js
import { useEffect, useState } from 'react';
import { commonApi } from '@services/apis/common';

const useGetNewsPage = (payload, deps = []) => {
    const [data, setData] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!payload) return;

        const fetchData = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await commonApi(payload);
                const result = response?.data?.result;

                if (result?.RESULT === 'SUCCESS' && result?.STATUS_CODE === '00') {
                    setData(result?.DATA || {});
                } else {
                    setError(result?.MESSAGE || 'Unknown error');
                }
            } catch (err) {
                console.error('Fetch error:', err);
                setError(err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, deps);

    return { data, loading, error };
};

export default useGetNewsPage;
