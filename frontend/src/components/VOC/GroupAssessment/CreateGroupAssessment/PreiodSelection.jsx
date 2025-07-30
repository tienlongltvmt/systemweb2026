import SelectFieldSearch from '@commons/SelectFieldSearch';
import React, { useEffect, useState } from 'react';
import { commonApi } from '@services/apis/common';
import { convertDataList } from '@constants/shared';
import { getUserInfoAruze } from '@commons/storage';
import * as _ from 'lodash';
import { useTranslation } from 'react-i18next';

const PreiodSelection = (props) => {
    const { value, handleChangeValue, errors, isDisable, state, ...rest } = props;
    const userInfo = getUserInfoAruze();
    const [listPreiod, setListPreiod] = useState([]);
    const [dataSearch, setDataSearch] = useState(null);
    const { t } = useTranslation();
    const getListPreiod = async (keyword = '') => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    filter_conditions: {
                        keyword,
                        state: state ?? undefined,
                    },
                },
            },
            key: 'voc.ass_period',
            method: 'get_list',
        };

        const response = await commonApi(payload);
        if (response.data.result.RESULT === 'SUCCESS') {
            const data = response.data.result.DATA;
            if (keyword) {
                setDataSearch(convertDataList(data.records));
            } else {
                setListPreiod(convertDataList(data.records));
            }
        } else {
            setListPreiod([]);
        }
    };
    useEffect(() => {
        getListPreiod();
    }, []);

    const onChangeSearch = (params) => {
        if (!_.isEmpty(params.inputValue)) {
            getListPreiod(params.inputValue);
        }
        if (_.isEmpty(params.inputValue)) {
            setDataSearch(null);
        }
    };
    const listOption = dataSearch ? dataSearch : listPreiod;
    return (
        <>
            <SelectFieldSearch
                name={'period_id'}
                dataOption={listOption}
                onChangeSearch={_.debounce(onChangeSearch, 700)}
                label={t('ky_danh_gia')}
                placeholder={t('chon_ky_danh_gia')}
                require
                error={errors}
                isDisable={isDisable}
                styles={{
                    control: (provided, state) => ({
                        ...provided,
                        minHeight: 36,
                        borderRadius: 10,
                        borderColor: errors ? '#F64E60' : '#D8D8D8 !important',
                        boxShadow: 'none !important',
                        cursor: 'pointer',
                        '&:hover': {
                            border: '1px solid #D8D8D8',
                        },
                    }),
                }}
                handleChange={(value) => handleChangeValue && handleChangeValue('period_id', value)}
                {...rest}
            />
        </>
    );
};

export default PreiodSelection;
