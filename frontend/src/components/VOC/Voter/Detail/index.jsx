import icons from "@assets/icon";
import CustomizedDialogs from "@commons/CustomizedDialogs";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { Box, Button, Typography } from "@material-ui/core";
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { useForm } from 'react-hook-form';
import React, { useEffect, useState } from "react";
import { getUserInfoAruze } from "@commons/storage";
import ButtonContainer from "@commons/Button/ButtonContainer";
import { commonApi } from "@services/apis/common";
import { axiosBodyToAPI } from "@services/axiosServices";
import { API_END_POINT } from "@services/types/apiEndPoint";
import { toastFail, toastSuccess } from "@commons/utils";
import { convertDataList } from "@constants/shared";

const levels = [
    {
        id: 1,
        value: 1,
        label: 'Phiếu chính',
        level: '1'
    },
    {
        id: 2,
        value: 2,
        label: 'Phiếu thành phần',
        level: '2'
    }
]

const DetailVoter = props => {
    const { open, setOpen, title, dataDetailId} = props;
    const Content = () => {
        const {
            formState: { errors },
            handleSubmit,
            control,
        } = useForm({
            resolver: yupResolver({}),
        });
        const userInfo = getUserInfoAruze();
        const [isSearching, setIsSearching] = useState(false);
        const [dataDetail, setDataDetail] = useState(null);
        const [onlyView, setOnlyView] = useState(false)
        
        const [listUseSelected, setListUserSelected] = useState([]);
        const [userOptions, setUserOptions] = useState([]);
        const [userOptionOrigins, setUserOptionOrigins] = useState([]);
        const [valueTextSearchUser, setValueTextSearchUser] = useState('');

        const [level, setLevel] = useState('');
        const [voter, setVoter] = useState('');

        const [listDataVoters, setListDataVoters] = useState([]);

        useEffect(() => {
            const timeOutId = setTimeout(() => {
                if(valueTextSearchUser) setIsSearching(true);
                else setIsSearching(false);
                if (valueTextSearchUser) {
                    const param = {
                        login: userInfo.login,
                        params: {
                            filter_conditions: {
                                key_word: valueTextSearchUser
                            },
                            page: 1,
                            limit: 100
                        }
                    }
                    axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/hr.employee/get_list`, param).then(res => {
                        const data = res?.data?.result?.DATA?.records || [];
                        const convertData = convertDataList(data);
                        setUserOptions(convertData);
                    }).catch(err => console.log(err))
                    .finally(() => {
                    })
                }
            }, 1000);
            return () => clearTimeout(timeOutId);
        }, [valueTextSearchUser]);

        useEffect(() => {
            getEmployee();
            getDetail();
        }, [])
        // Cần validate thì implement action này không thì thôi
        const handleAction = () => { }
        //
        const onSave = () => {
            console.log(listDataVoters);
            const param = {
                login: userInfo.login,
                name: dataDetail?.name,
                id: dataDetailId,
                params: {
                    values: {
                        period_id: dataDetail?.period?.id,
                        department_id: dataDetail?.department?.id,
                        details: listDataVoters.map(val => {
                            const item = {
                                level: val?.level?.level,
                                confirmed_employee_id: val?.voter?.id
                            }
                            return item;
                        })
                    }
                }
            }
            axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/voc.delegate/update_delegate`, param).then(res => {
                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    setOpen(false);
                    toastSuccess(res?.data?.result?.MESSAGE || 'Lưu dữ liệu thành công!')
                }
                else {
                    toastFail(res?.data?.result?.MESSAGE || 'Lưu dữ liệu không thành công')
                }
            }).catch(err => toastFail('Lưu dữ liệu không thành công'))
            .finally(() => {
            })
        }

        const changeLevel = (val, index) => {
            listDataVoters[index].level = val;
            setListDataVoters([...listDataVoters]);
        }

        const changeVoter = (val, index) => {
            const idBefore = listDataVoters[index].voter?.id;
            listDataVoters[index].voter = val;
            const arr = listUseSelected.filter(val => val?.id !== idBefore);
            if(val) arr.push(val);
            setListUserSelected(arr);
            setListDataVoters([...listDataVoters]);
        }

        const getDetail = () => {
            const param = {
                login: userInfo.login,
                id: dataDetailId
            }
            axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/voc.delegate/get_detail`, param).then((res) => {
                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    const data = res?.data?.result?.DATA;
                    setDataDetail(data);
                    const onlyView = data?.state === 'processing' ? false : true;
                    setOnlyView(onlyView)
                    if(data?.details?.length > 0) {
                        const lst = data.details.map(val => {
                            const item = {
                                level: val?.level === '1' ? levels[0] : levels[1],
                                voter: {
                                    id: val?.confirmed_employee?.id,
                                    value: val?.confirmed_employee?.name,
                                    label: val?.confirmed_employee?.name
                                }
                            }
                            return item;
                        })
                        const ls = lst.map(val => val.voter);
                        setListUserSelected(ls);
                        setListDataVoters(lst);
                    }
                }
            }).finally(() => {
            })
        }

        const getEmployee = () => {
            const param = {
                login: userInfo.login,
                params: {
                    filter_conditions: {
                        key_word: valueTextSearchUser
                    },
                    page: 1,
                    limit: 100
                }
            }
            axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/hr.employee/get_list`, param).then(res => {
                if(res?.data?.result?.RESULT === "SUCCESS") {
                        const data = res?.data?.result?.DATA?.records || [];
                        const convertData = convertDataList(data);
                        setUserOptionOrigins(convertData);
                        setUserOptions(convertData);
                }
            })
            .catch(err => console.log(err))
            .finally(() => {
            })
        }

        return (
            <form
                autoComplete="off"
                role="presentation"
                onSubmit={handleSubmit && handleSubmit(handleAction)}
                onKeyPress={(e) => {
                    if (e.key === 'Enter') e.preventDefault();
                }}
            >
                <Box height='580px' width='760px'>
                    {/* content */}
                    <Box p={2} style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: 10,
                        boxShadow: '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)',
                        display: 'flex'
                    }}>
                        <Box style={{ flex: '1 1 50%' }}>
                            <Typography style={{ fontFamily: 'Roboto', fontWeight: 400, color: '#343434', fontSize: 14, display: 'block' }}>Kỳ đánh giá</Typography>
                            <Typography style={{ fontFamily: 'Roboto', fontWeight: 500, color: '#343434', fontSize: 14, display: 'block' }}>{dataDetail?.period?.name}</Typography>
                        </Box>
                        <Box style={{ flex: '1 1 50%' }}>
                            <Typography style={{ fontFamily: 'Roboto', fontWeight: 400, color: '#343434', fontSize: 14, display: 'block' }}>Đơn vị</Typography>
                            <Typography style={{ fontFamily: 'Roboto', fontWeight: 500, color: '#343434', fontSize: 14, display: 'block' }}>{dataDetail?.department?.name}</Typography>
                        </Box>
                    </Box>

                    <Box mt={3} style={{
                        overflow: 'auto',
                        height: 450,
                        backgroundColor: '#FFFFFF',
                        borderRadius: 10,
                        boxShadow: '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)'
                    }}>
                        <Box display='flex' bgcolor='#F9F1DA' style={{ borderTopLeftRadius: 10, borderTopRightRadius: 10 }}>
                            <Box p={1} style={{ flex: '1 1 45%', borderRight: '1px solid #F9CEA0' }}>
                                <Typography style={{ fontFamily: 'Roboto', fontSize: 12, fontWeight: 700, color: '#794F20', textTransform: 'uppercase' }}>Loại phiếu</Typography>
                            </Box>
                            <Box p={1} style={{ flex: '1 1 45%' }}>
                                <Typography style={{ fontFamily: 'Roboto', fontSize: 12, fontWeight: 700, color: '#794F20', textTransform: 'uppercase' }}>Người bỏ phiếu</Typography>
                            </Box>
                            <Box p={1} style={{ flex: '1 1 10%' }}></Box>
                        </Box>
                        <Box display='flex' style={{ gap: 16 }} justifyItems='center'>
                            <Box p={1} style={{ flex: '1 1 45%' }}>
                                <SelectFieldSearch
                                    isDisable={onlyView}
                                    name='level'
                                    error=''
                                    control={control}
                                    isNoLabel
                                    label=''
                                    placeholder='Chọn loại phiếu'
                                    value={level}
                                    setValue={setLevel}
                                    dataOption={levels}
                                />
                            </Box>
                            <Box p={1} style={{ flex: '1 1 45%' }}>
                                <SelectFieldSearch
                                    isDisable={onlyView}
                                    name='voter'
                                    error=''
                                    control={control}
                                    isNoLabel
                                    label=''
                                    placeholder='Chọn phiếu'
                                    value={voter}
                                    setValue={setVoter}
                                    onChangeSearch={value => setValueTextSearchUser(value?.inputValue || '')}
                                    dataOption={isSearching ? userOptions.filter(val => listUseSelected.findIndex(user => user?.id === val?.id) === -1)
                                        : userOptionOrigins.filter(val => listUseSelected.findIndex(user => user?.id === val?.id) === -1)}
                                />
                            </Box>
                            <Box p={1} style={{ flex: '1 1 10%' }}>
                                <Box width='61px' height='36px' bgcolor='#D8D8D8' style={{ cursor: 'pointer', borderRadius: 10, textAlign: 'center', paddingTop: 8 }} onClick={() => {
                                    if(onlyView) return;
                                    const item = { level: level, voter: voter };
                                    // Data options
                                    if (voter) {
                                        setVoter('');
                                        setLevel('');
                                        const lst = [...listUseSelected, voter];
                                        setListUserSelected(lst);
                                    }
                                    //
                                    const lst = [...listDataVoters];
                                    lst.unshift(item);
                                    setListDataVoters(lst);
                                }}>
                                    Thêm
                                </Box>
                            </Box>
                        </Box>
                        {
                            listDataVoters?.length > 0 && listDataVoters.map((val, idx) => {
                                return (
                                    <Box display='flex' style={{ gap: 16 }} justifyItems='center'>
                                        <Box p={1} style={{ flex: '1 1 45%' }}>
                                            <SelectFieldSearch
                                                name={`level${idx}`}
                                                error=''
                                                control={control}
                                                isNoLabel
                                                label=''
                                                placeholder='Chọn loại phiếu'
                                                value={val?.level}
                                                setValue={val => changeLevel(val, idx)}
                                                dataOption={levels}
                                            />
                                        </Box>
                                        <Box p={1} style={{ flex: '1 1 45%' }}>
                                            <SelectFieldSearch
                                                name={`voter${idx}`}
                                                error=''
                                                control={control}
                                                isNoLabel
                                                label=''
                                                placeholder='Chọn cử tri'
                                                value={val?.voter}
                                                onChangeSearch={value => setValueTextSearchUser(value?.inputValue || '')}
                                                setValue={val => changeVoter(val, idx)}
                                                dataOption={isSearching ? userOptions.filter(val => listUseSelected.findIndex(user => user?.id === val?.id) === -1)
                                                     : userOptionOrigins.filter(val => listUseSelected.findIndex(user => user?.id === val?.id) === -1)}
                                            />
                                        </Box>
                                        <Box p={1} style={{ flex: '1 1 10%' }}>
                                            {
                                                !onlyView && 
                                                <img
                                                    src={icons.iconCarbonDelete}
                                                    alt=""
                                                    style={{ cursor: 'pointer' }} onClick={() => {
                                                        // Splice list
                                                        const lst = [...listDataVoters];
                                                        lst.splice(idx, 1);
                                                        setListDataVoters(lst);
                                                        // Data option
                                                        if (val?.voter) {
                                                            const lstUser = [...listUseSelected].filter(user => user?.id !== val?.voter?.id);
                                                            setListUserSelected(lstUser);
                                                        }
                                                    }}
                                                />
                                            }
                                        </Box>
                                    </Box>
                                )
                            })
                        }
                    </Box>

                    <Box display="flex" justifyContent="flex-end" style={{ gap: 8, paddingTop: 8 }}>
                        <ButtonContainer
                            onClick={() => setOpen(false)}
                            style={{ backgroundColor: '#DCDCDC', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px', height: 36 }}
                            title="Hủy bỏ"
                        />
                        <Button disabled={onlyView} onClick={onSave} style={{ backgroundColor: '#007FFF', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px', height: 36, borderRadius: 10 }}>
                            Lưu
                        </Button>
                        {/* <Button style={{ backgroundColor: '#007FFF', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px', height: 36 }} type="submit">
                            Lưu
                        </Button> */}
                    </Box>
                </Box>
            </form>
        );
    };

    return (
        <>
            <CustomizedDialogs open={open} setOpen={setOpen} title={title} content={<Content />} />
        </>
    )
}

export default DetailVoter