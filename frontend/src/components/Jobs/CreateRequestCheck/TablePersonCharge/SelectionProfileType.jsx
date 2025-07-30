import React, { useEffect, useState } from 'react';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import * as _ from 'lodash';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { convertDataListDescription } from '@constants/shared';
import { toastFail } from '@commons/utils';
import AutoSelect from '@commons/AutoSelect';

const SelectionProfileType = (props) => {
    const { label = '' , dataOption } = props;
    const useInfo = getUserInfoAruze();
    const [dataSearch, setDataSearch] = useState({ data: [], isSuccess: false });

    const onChangeSearch = (inputValue) => {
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
                    sort: "create_date desc",
                    filter_conditions:{
                        keyword,
                        active:true
                    }
                },
            },
            key: 'request.group',
            method: 'get_list_request_group',
        };

        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataListDescription(res?.data?.result?.DATA?.records);
            if (keyword) {
                setDataSearch({
                    data,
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

    const listShow = dataSearch.isSuccess ? dataSearch.data : dataOption;

    return (
        <AutoSelect
        dataOption={listShow}
        placeholder="Chọn loại hồ sơ"
        handleChangeSearch={_.debounce(onChangeSearch, 700)}
        ListboxProps={{
            style: {
                maxHeight: '300px',
            },
        }}
        {...props}
    />
    );
};

export default SelectionProfileType;
