import CheckListField from '@newCommon/CheckListField';
// import SelectFieldSearch from '@commons/SelectFieldSearch';
import { toastFail } from '@commons/utils';
import { convertDataListDescription } from '@constants/shared';
// import { Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import React, { useEffect, useState } from 'react';
import * as _ from 'lodash';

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
                    // limit: 20,
                    // page: 1,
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
        <CheckListField
            options={dataOptionProject}
            value={props.listSelected}
            onApply={(vals) => props.setListSelected(vals)}
            hasSelectAll={true}
            isLoading={isSearching}
            label={'Dự án'}
            labelProps={{ marginBottom: 12 }}
        />
    );
};

export default SelectionProjectFilter;
