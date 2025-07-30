import { getUserInfoAruze } from '@commons/storage';
import { convertDataList } from '@constants/shared';
import { commonApi } from '@services/apis/common';
import { useEffect, useReducer } from 'react';

export const useGetAllUsers = () => {
    const userInfo = getUserInfoAruze();

    const [state, setState] = useReducer((oldState, newState) => ({ ...oldState, ...newState }), {
        data: [],
        total: 0,
        dataSearch:undefined,
        params: {
            limit: 100,
            page: 1,
            name: '',
        },
    });

    const fetchData = async () => {
        const param = {
            data: {
                login: userInfo.login,
                params: {
                    ...state.params,
                },
            },
            key: 'request.request',
            method: 'get_user_for_assignment',
        };

        const res = await commonApi(param);
        const { DATA, RESULT } = res.data.result;
        const { total_record, records } = DATA;
        if (RESULT === 'SUCCESS') {
            const data = convertDataList(records, true);
            if (state.params.name) {
                setState({ dataSearch: data });
                return;
            }
            setState({ data, total: total_record });
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if (state.params.name) {
                fetchData()
            }
        }, 700);
        return () => clearTimeout(timeOutId);
    }, [state.params.name]);
    return {
        ...state,
        setState,
    };
};
