import SelectFieldSearch from '@commons/SelectFieldSearch';
import { toastFail } from '@commons/utils';
import { convertDataListDescription } from '@constants/shared';
import { commonApi } from '@services/apis/common';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import TopicTreeSelect from '../TopicTreeSelect';

const ProjectTreeSelect = (props) => {
    const { t } = useTranslation();
    const [dataOption, setDataOption] = useState([]);
    const [dataSearch, setDataSearch] = useState({ isSuccess: false, data: [] });
    const [isSearching, setIsSearching] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [keyword, setKeyword] = useState('');
    const getListProject = async (keyword = '') => {
        setIsLoading(true);
        const payload = {
            data: {
                login: payload?.login,
                params: {
                    limit: 20,
                    page: 1,
                    sort: 'level, code asc',
                    filter_conditions: {
                        keyword,
                        active: props?.active ?? undefined,
                        is_check_cms: props?.is_check_cms ?? undefined,
                    },
                },
            },
            key: 'project.management',
            method: 'get_all_project_group_by_parent',
        };

        const res = await commonApi(payload);

        if (res.data.result.RESULT === 'SUCCESS') {
            const data = res?.data?.result?.DATA?.records;
            if (dataOption?.length <= 0) {
                setDataOption(data);
            }
            if (keyword) {
                setDataSearch({
                    data,
                    isSuccess: true,
                });
            }
            setIsLoading(false);
        } else {
            toastFail(res.data.result.MESSAGE ?? t('lay_danh_sach_du_an_that_bai'));
            if (keyword) {
                setDataSearch({
                    data: [],
                    isSuccess: true,
                });
            }
            setIsLoading(false);
        }
    };
    useEffect(() => {
        getListProject();
    }, []);

    const onChangeSearch = (params) => {
        setIsSearching(true);
        const { inputValue } = params;
        if (!_.isEmpty(inputValue)) {
            setKeyword(inputValue);
        }
        if (_.isEmpty(inputValue)) {
            setDataSearch({
                data: [],
                isSuccess: false,
            });
            setIsSearching(false);
        }
    };

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if (keyword) {
                setIsSearching(false);
                getListProject(keyword);
            }
        }, 700);
        return () => clearTimeout(timeOutId);
    }, [keyword]);
    const dataOptionProject =
        dataSearch.data && dataSearch.isSuccess ? dataSearch.data : dataOption;

    return (
        <TopicTreeSelect
            data={dataOptionProject}
            placeholder={t('chon_du_an')}
            label={t('du_an')}
            name='project_id'
            id='project_id'
            onChangeSearch={onChangeSearch}
            isLoading={isLoading}
            isSearching={isSearching}
            textFieldStyle={props.textFieldStyle}
            {...props}
        />
    );
};

export default ProjectTreeSelect;
