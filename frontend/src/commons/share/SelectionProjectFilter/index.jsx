import AutoSelect from '@commons/AutoSelect';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { toastFail } from '@commons/utils';
import { convertDataListDescription } from '@constants/shared';
import { Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import React, { useEffect, useState } from 'react';

const SelectionProjectFilter = (props) => {
    const [dataOption, setDataOption] = useState([]);
    const [dataSearch, setDataSearch] = useState({ isSuccess: false, data: [] });
    const [isSearching, setIsSearching] = useState(false);

    const getListProject = async (keyword = '') => {
        setIsSearching(true);
        const payload = {
            data: {
                login: payload?.login,
                params: {
                    limit: 20,
                    page: 1,
                    sort: 'create_date desc',
                    filter_conditions: {
                        keyword,
                    },
                },
            },
            key: 'project.management',
            method: 'get_list_project',
        };

        const res = await commonApi(payload);

        if (res.data.result.RESULT === 'SUCCESS') {
            const data = convertDataListDescription(res?.data?.result?.DATA?.records, true);
            if (dataOption?.length <= 0) {
                setDataOption(data);
            }
            if (keyword) {
                setDataSearch({
                    data,
                    isSuccess: true,
                });
            }
            setIsSearching(false);
        } else {
            toastFail(res.data.result.MESSAGE ?? 'lấy danh sách dự án thất bại');
            if (keyword) {
                setDataSearch({
                    data: [],
                    isSuccess: true,
                });
            }
            setIsSearching(false);
        }
    };

    useEffect(() => {
        getListProject();
    }, []);

    const onChangeSearch = (params) => {
        if (!_.isEmpty(params)) {
            getListProject(params);
        }
        if (_.isEmpty(params)) {
            setDataSearch({
                data: [],
                isSuccess: false,
            });
        }
    };

    const dataOptionProject = dataSearch.data && dataSearch.isSuccess ? dataSearch.data : dataOption;
    return (
        <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
            <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>Dự án</Typography>
            <AutoSelect
                dataOption={ dataOptionProject }
                placeholder='Nhập để chọn dự án'
                handleChangeSearch={_.debounce(onChangeSearch, 500)} 
                {...props}
                />
        </div>
    );
};

export default SelectionProjectFilter;
