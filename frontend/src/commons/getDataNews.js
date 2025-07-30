import React, { useEffect, useState } from 'react';
// import { toastFail } from '@commons/utils';
import { commonApi } from '@services/apis/common';

const getDataNews = (payload, page) => {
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
                } else {
                    // toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra trên hệ thống ')
                }
            })
            .catch((error) => {
                setErrors(error);
                // toastFail(
                //     error?.result?.MESSAGE
                //         ? error.result.MESSAGE
                //         : 'Đã có lỗi xảy ra trên hệ thống'
                // );
                console.log(error, '<<<------error');
            })
            .finally(() => {
                setLoading(false);
                setIsSuccess(true);
            });
    };
    return { data, loading, errors, isSuccess };
};

export default getDataNews;
