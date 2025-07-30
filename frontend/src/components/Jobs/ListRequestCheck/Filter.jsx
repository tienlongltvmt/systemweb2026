import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIcon from '@commons/Button/ButtonIcon';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import React, { useState, memo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import { getUserInfoAruze } from '@commons/storage';
import * as _ from 'lodash';
import InputSearchComponent from '@commons/InputSearchComponent';
import { formatDataValueToId } from '@constants/shared';
import SelectOptionFilters from './SelectOptionFilters';
import icons from '@assets/icon';
import { filterOptions, filterValue, listOptionAction } from './data';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import AutoSelect from '@commons/AutoSelect';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';

const Filter = (props) => {
    const { setCheckedOptionFilter, checkedOptionFilter = [], handSearch, handleChangeFilterRequestCheck, filterRequestCheck, listSyncOption, state, setState } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const {
        formState: { errors },
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    const { t } = useTranslation();
    // state
    const [personRequests,setPersonRequests] = useState([]);
    const [personCharges,setPersonCharges] = useState([]);

    // searching
    const [dataSearch, setDataSearch] = useState({
        data: [],
        status: false,
    });
    // list default
    useEffect(() => {
        getListPerson();
        // getListPersonRequest();
    }, []);
    // khu vực
    const getListPerson = async () => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    limit: 20,
                    page: 1,
                },
            },
            key: 'res.users',
            method: 'get_users',
        };
        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const lstUsers = res.data.result.DATA.records.map(val => {
                const temp = {
                    id: val.id,
                    value: val.id,
                    label: val?.name && val?.work_email ? `${val.name} (${val.work_email})` : val.name
                }
                return temp;
            });
            setPersonCharges(lstUsers);
            setPersonRequests(lstUsers);
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? t('da_co_loi_xay_ra_khi_lay_danh_sach'));
        }
    };

    // change search
    const handleChangeSearch = ({ fieldName, inputValue }) => {
        if ((fieldName === 'create_uid' || fieldName === 'person_in_charge') && !_.isEmpty(inputValue)) {
            const payloadUsers = {
                data: {
                    login: userInfo.login,
                    params: {
                        name: inputValue,
                        limit: 20,
                        page: 1
                    },
                },
                key: "res.users",
                method: "get_users",
            }
            commonApi(payloadUsers).then(res => {
                const lstUsers = res.data.result.DATA.records.map(val => {
                    const temp = {
                        id: val.id,
                        value: val.id,
                        label: val?.name && val?.work_email ? `${val.name} (${val.work_email})` : val.name
                    }
                    return temp;
                });
                if (fieldName === 'create_uid') setDataSearch({data: lstUsers,status: true});
                if (fieldName === 'person_in_charge') setDataSearch({data: lstUsers,status: true});
            })
            .catch(err => {
                console.error(err)
            })
            .finally(() => {
            })
        }
        if (_.isEmpty(inputValue)) {
            setDataSearch([], false);
        }
    };

    const dataOptionPersonCharge = dataSearch.data && dataSearch.status ? dataSearch.data : personCharges;

    const dataOptionCreateUser = dataSearch.data && dataSearch.status ? dataSearch.data : personRequests;

        // flexible attribute values
        const handleSetState = (value, item) => {
            const valueIds = formatDataValueToId(value.filter((i) => i.id !== 0));
            const dataIds = formatDataValueToId(listOptionAction);
            const isEqual = _.isEqual(valueIds,dataIds);
    
            if(item?.id === 0 && !isEqual){
               return setState(listOptionAction);
            }
    
            if(item?.id === 0 && isEqual){
                return setState([]);
            }
            setState(value);
        };

    return (
        <Box>
            <Grid container className={classes.container}>
                <Box display="flex" pt={2}>
                    <SelectOptionFilters checked={checkedOptionFilter} setChecked={setCheckedOptionFilter} filterOptions={filterOptions}>
                        <ButtonIcon iconSvg={icons.settingIcon} titleTooltip={t('lua_chon_tieu_chi')}></ButtonIcon>
                    </SelectOptionFilters>
                    <Typography style={{ fontWeight: 700, fontSize: 14, color: '#3E85F7', marginLeft: 12 }}>{t('bo_loc')}:</Typography>
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name={'create_uid'}
                        label={t('nguoi_yeu_cau')}
                        control={control}
                        placeholder={t('chon_nguoi_yeu_cau')}
                        dataOption={dataOptionCreateUser || []}
                        handleChange={(event) => handleChangeFilterRequestCheck('create_uid', event)}
                        value={filterRequestCheck?.value['create_uid']}
                        onChangeSearch={_.debounce(handleChangeSearch, 1000)}
                    />
                </Box>
                <Box width={220}>
                    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>{t('trang_thai_phe_duyet')}</Typography>
                    <AutoSelect
                            dataOption={ listOptionAction }
                            listSelected={state}
                            setListSelected={(value, item) => handleSetState(value, item)}
                            placeholder={t('chon_trang_thai')}
                            handleChangeSearch={() => {}} 
                            />
                    </div>
                </Box>
                {checkedOptionFilter.includes(filterValue.sync_sap) && (
                    <Box width={220}>
                        <SelectFieldSearch
                            name={'root_tracking_id'}
                            label={t('yeu_cau_goc')}
                            control={control}
                            placeholder={t('chon_yeu_cau_goc')}
                            dataOption={listSyncOption || []}
                            handleChange={(event) => handleChangeFilterRequestCheck('root_tracking_id', event)}
                            value={filterRequestCheck?.value['root_tracking_id']}
                            onChangeSearch={_.debounce(handleChangeSearch, 1000)}
                        />
                    </Box>
                )}
                {checkedOptionFilter.includes(filterValue.person_charge) && (
                    <Box width={220}>
                        <SelectFieldSearch
                            name={'person_in_charge'}
                            label={t('nguoi_phu_trach')}
                            control={control}
                            placeholder={t('chon_nguoi_phu_trach')}
                            dataOption={dataOptionPersonCharge || []}
                            handleChange={(event) => handleChangeFilterRequestCheck('person_in_charge', event)}
                            value={filterRequestCheck?.value['person_in_charge']}
                            onChangeSearch={_.debounce(handleChangeSearch, 1000)}
                        />
                    </Box>
                )}
                <Box width={220}>
                    <InputSearchComponent
                        name="keyword"
                        error=""
                        control={control}
                        title={t('nhap_noi_dung_tim_kiem')}
                        placeholder={t('nhap_noi_dung_tim_kiem')}
                        value={filterRequestCheck?.value['keyword']}
                        setValue={(event) => handleChangeFilterRequestCheck('keyword', event)}
                        dataOption={[]}
                        handleSearch={handSearch}
                    />
                </Box>
                <Box style={{ paddingTop: '20px' }}>
                    <ButtonContainer
                        onClick={handSearch}
                        style={{ backgroundColor: 'rgb(247, 194, 69)', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px' }}
                        title={t('tim_kiem')}
                    ></ButtonContainer>
                </Box>
            </Grid>
        </Box>
    );
};

export default memo(Filter);
