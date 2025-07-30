import SelectFieldSearch from '@commons/SelectFieldSearch';
import { toastFail } from '@commons/utils';
import { convertDataList } from '@constants/shared';
import { commonApi } from '@services/apis/common';
import { t } from 'i18next';
import { debounce, isEmpty } from 'lodash';
import React, { memo, useEffect, useReducer } from 'react';
const SelectGroupAssessment = memo((props) => {
    const { control, period } = props;
    const [state, setState] = useReducer((prev, aft) => ({ ...prev, ...aft }), {
        options: [],
        searchOptions: null,
        isLoading: false,
    });
    useEffect(() => {
        if (period) {
            firstFetch();
        } else {
            setState({ options: [], setOptions: null, isLoading: false });
        }
    }, [period]);
    const firstFetch = async () => {
        const res = await getGroupAssessment();
        setState({ options: res, isLoading: false });
    };
    const getGroupAssessment = async (filter) => {
        setState({ isLoading: true });
        const payload = {
            data: {
                params: {
                    limit: 20,
                    page: 1,
                    filter_conditions: {
                        period_id: period?.id,
                        ...filter,
                    },
                },
            },
            key: 'voc.ranking_group',
            method: 'get_list',
        };
        const res = await commonApi(payload);
        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataList(res?.data?.result?.DATA?.records);
            return data;
        } else {
            toastFail(res?.data?.result?.MESSAGE);
            return false;
        }
    };

    const onChangeSearch = async (params) => {
        const { inputValue } = params;
        const empty = isEmpty(inputValue);
        if (!empty) {
            const data = await getGroupAssessment({ keyword: inputValue });
            setState({ searchOptions: data, isLoading: false });
        } else {
            setState({ searchOptions: null });
        }
    };
    return (
        <SelectFieldSearch
            name='gr_ranking_id'
            error=''
            label={t('nhom_danh_gia')}
            placeholder={t('nhom_danh_gia')}
            dataOption={state?.searchOptions ? state?.searchOptions : state.options}
            control={control}
            onChangeSearch={debounce(onChangeSearch, 700)}
            isLoading={state.isLoading}
        />
    );
});

export default SelectGroupAssessment;
