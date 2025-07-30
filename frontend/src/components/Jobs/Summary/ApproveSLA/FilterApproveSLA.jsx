import ButtonContainer from "@commons/Button/ButtonContainer";
import InputSearchComponent from "@commons/InputSearchComponent";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { getUserInfoAruze } from '@commons/storage';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid } from '@material-ui/core';
import { commonApi } from "@services/apis/common";
import { searchApi } from "@services/apis/search";
import { t } from "i18next";
import * as _ from 'lodash';
import React, { useEffect, useState } from "react";
import { useForm } from 'react-hook-form';
import { useTranslation } from "react-i18next";
import useStyles from './styles';

const filterValue = {
    assign: 1,
    implement: 2,
    primity: 3,
    state: 4,
    createDate: 5,
    nature: 6,
    status: 7,
    deadline: 8,
    project: 9
}


const stateOptions =
    [
        {
            id: 1,
            value: 1,
            label: 'tat_ca',
            key: 'all'
        },
        {
            id: 2,
            value: 2,
            label: 'cho_phe_duyet',
            key: 'offer'
        },
        {
            id: 3,
            value: 3,
            label: 'da_phe_duyet',
            key: 'app'
        },
        {
            id: 4,
            value: 4,
            label: 'tu_choi',
            key: 'refuse'
        }
    ]
const jobOptions =
    [
        {
            id: 1,
            value: 1,
            label: 'giao_viec',
            key: 'task'
        },
        {
            id: 2,
            value: 2,
            label: 'dich_vu_ho_tro',
            key: 'service_desk'
        },
        {
            id: 3,
            value: 3,
            label: 'ho_so',
            key: 'cms'
        }

    ]

const FilterApproveSLA = props => {
    const { handSearch, setFilterCondition } = props;
    const { t} = useTranslation();
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    const [workType, setWorkType] = useState('');
    const [contentSearch, setContentSearch] = useState('');
    //fitler
    const [suggest, setSuggest] = useState('');
    const [state, setState] = useState(stateOptions[1]);
    const [users, setUsers] = useState([]);

    useEffect(() => {
        const condition = {
            type: workType ? workType.key : undefined,
            keyword: contentSearch,
            user_ids: suggest ? [suggest.id] : undefined,
            state: state ? state?.key : undefined,
        }
        setFilterCondition(condition);
    }, [workType, contentSearch, suggest, state])


    // Lấy thông tin dự án, user
    useEffect(() => {
        // User
        const payloadUsers = {
            data: {
                login: userInfo.login,
                params: {
                    limit: 100,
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
            setUsers(lstUsers);
        })
    }, [])

    const onChangeSearch = ({ fieldName, inputValue }) => {
        const payloadUsers = {
            data: {
                login: userInfo.login,
                params: {
                    name: inputValue,
                    limit: 100,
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
            setUsers(lstUsers);
        })
    }

    return (
        <Box pb={3}>
            <Grid container className={classes.container}>
                <Box width={220}>
                    <SelectFieldSearch
                        name='request_type'
                        error=''
                        control={control}
                        label={t('loai_cong_viec')}
                        placeholder={t('chon_loai_cong_viec')}
                        value={workType}
                        setValue={setWorkType}
                        dataOption={jobOptions}
                    />
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name='suggest'
                        error=''
                        control={control}
                        label={t('nguoi_de_xuat')}
                        placeholder={t('chon_nguoi_de_xuat')}
                        value={suggest}
                        setValue={setSuggest}
                        dataOption={users}
                        onChangeSearch={_.debounce(onChangeSearch, 100)}
                    />
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name='state'
                        error=''
                        control={control}
                        label={t('trang_thai')}
                        placeholder={t('chon_trang_thai')}
                        value={state}
                        setValue={setState}
                        dataOption={stateOptions}
                    />
                </Box>
                <Box width={220}>
                    <InputSearchComponent
                        name='contentSearch'
                        error=''
                        control={control}
                        title={t('nhap_noi_dung_tim_kiem')}
                        placeholder={t('nhap_noi_dung_tim_kiem')}
                        value={contentSearch}
                        setValue={setContentSearch}
                        handleSearch={handSearch}
                    />
                </Box>
                <Box style={{ paddingTop: '20px' }}>
                    <ButtonContainer
                        onClick={handSearch}
                        style={{ backgroundColor: 'rgb(247, 194, 69)', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px' }}
                        title={t('tim_kiem')}></ButtonContainer>
                </Box>
            </Grid>
        </Box>
    )
}

export default FilterApproveSLA;