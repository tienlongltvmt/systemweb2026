import React, { useEffect, useState, useMemo } from 'react';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import * as _ from 'lodash';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { convertDataListDescription } from '@constants/shared';
import { toastFail } from '@commons/utils';

const SelectionApprover = (props) => {
    const { label = '', idsSelected = [], dataOption } = props;
    const useInfo = getUserInfoAruze();
    const [dataSearch, setDataSearch] = useState({ data: [], isSuccess: false });
    const onChangeSearch = (params) => {
        const { inputValue } = params;
        if (!_.isEmpty(inputValue)) {
            fetchData(inputValue);
        }
        if (_.isEmpty(inputValue)) {
            setDataSearch({
                data: [],
                isSuccess: false,
            });
        }
    };

    const fetchData = async (keyword = '') => {
        const payload = {
            data: {
                params: {
                    limit: 100,
                    page: 1,
                    filter_conditions: {
                        keyword,
                    },
                },
            },
            key: 'res.users',
            method: 'get_list_approve_uid_for_tracking_profile',
        };

        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataListDescription(res?.data?.result?.DATA?.records, true);
            const newData =
                data?.length > 0
                    ? data.map((i) => {
                          return {
                              ...i,
                              label:i?.label && i?.data?.work_email ? `${i?.label} (${i?.data?.work_email})` : i?.label
                          };
                      })
                    : [];
            if (keyword) {
                setDataSearch({
                    data:newData,
                    isSuccess: true,
                });
            }
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? `Lấy danh sách ${label} thất bại`);
            setDataSearch({
                data: [],
                isSuccess: true,
            });
        }
    };

    const data = dataSearch?.isSuccess ? dataSearch.data : dataOption;
    const listShow = data?.length > 0 ? data.filter((item) => !idsSelected.includes(item?.id)) : [];

    return (
        <SelectFieldSearch
            isNoLabel={true}
            onChangeSearch={_.debounce(onChangeSearch, 700)}
            menuPosition="fixed"
            {...props}
            dataOption={listShow}
        />
    );
};

export default SelectionApprover;
