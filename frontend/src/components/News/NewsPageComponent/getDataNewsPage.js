import React, { useEffect, useState } from 'react';
import { commonApi } from '@services/apis/common';

const getDataNewsPage = (payload, page) => {
    const [data, setData] = useState();
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState();
    const [isSuccess, setIsSuccess] = useState(false);
    useEffect(() => {
        if (payload) {
            fetchData(payload);
        }
    }, [page]);
    const fetchData = (data) => {
        setLoading(true);
        setIsSuccess(false);
        commonApi(data)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    setData(DATA);
                }
            })
            .catch((error) => {
                setErrors(error);
                console.log(error, '<<<------error');
            })
            .finally(() => {
                setLoading(false);
                setIsSuccess(true);
            });
    };
    return { data, loading, errors, isSuccess };
};

export default getDataNewsPage;
