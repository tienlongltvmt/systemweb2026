import ButtonContainer from "@commons/Button/ButtonContainer";
import CustomizedDialogs from "@commons/CustomizedDialogs";
import CustomizedTable from "@commons/CustomizedTable";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { getUserInfoAruze } from "@commons/storage";
import TextFieldDefault from "@commons/TextFieldDefault";
import { convertDateStringToLocal } from "@constants/shared";
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Button, CircularProgress, Typography } from '@material-ui/core';
import { commonApi } from "@services/apis/common";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as Yup from 'yup';
import { statusEfficiencyOptions } from "./Filter";

const historyColumns =
    [
        {
            id: 1,
            title: 'Thời gian',
            key: 'time',
            minWidth: 150,
        },
        {
            id: 2,
            title: 'Người thao tác',
            key: 'people',
            minWidth: 150,
        },
        {
            id: 3,
            title: 'Nội dung',
            key: 'content',
            minWidth: 150
        }
    ];

const validate = Yup.object().shape({
    personCharge: Yup.object()
        .typeError('Chọn người phụ trách')
        .required('Chọn người phụ trách')
});

const Content = props => {
    const { id, isOnlyShow, setIsOnlyShow, setOpen, onSave } = props;
    const {
        formState: { errors },
        handleSubmit,
        setValue,
        control,
    } = useForm({
        resolver: yupResolver(validate),
    });

    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const userInfo = getUserInfoAruze();
    const [isSearching, setIsSearching] = useState(false);
    const [personCharge, setPersonCharge] = useState('');
    const [listPersonCharge, setListPersonCharge] = useState([]);
    const [listPersonChargeOrigin, setListPersonChargeOrigin] = useState([]);
    const [valueTextPersonCharge, setValueTextPersonCharge] = useState('');
    const [efficiency, setEfficiency] = useState('');
    const [createDate, setCreateDate] = useState('');
    const [email, setEmail] = useState('');

    const handleAction = () => {
        setIsOnlyShow(true);
        setValue('isOnlyShow', true);
        setOpen(false);
        onSave({ user_id: personCharge?.id, active: efficiency?.key, email });
    }

    const getUsers = filter => {
        // User
        const payloadUsers = {
            data: {
                login: userInfo.login,
                params: {
                    limit: 100,
                    page: 1,
                    name: filter?.name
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
                    label: val?.name && val?.email ? `${val.name} (${val.email})` : val.name,
                    email: val?.email
                }
                return temp;
            });
            setListPersonCharge(lstUsers);
            if (!filter?.isSearching) setListPersonChargeOrigin(lstUsers);
        })
    }

    useEffect(() => {
        getUsers({});
    }, [])

    useEffect(() => {
        if (personCharge) setEmail(personCharge?.email)
    }, [personCharge])

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if (valueTextPersonCharge) setIsSearching(true);
            else setIsSearching(false);
            if (valueTextPersonCharge) {
                getUsers({ name: valueTextPersonCharge, isSearching: true })
            }
        }, 1000);
        return () => clearTimeout(timeOutId);
    }, [valueTextPersonCharge]);

    useEffect(() => {
        setIsLoading(true);
        const param = {
            data: {
                login: userInfo?.login,
                id,
                params: {}
            },
            key: "person.in.charge",
            method: "get_detail_person_in_charge",
        }
        commonApi(param).then((res) => {
            const { data = {} } = res
            const { result = {} } = data
            const { DATA } = result
            if (res.status === 200 && result.RESULT === 'SUCCESS') {
                setData(DATA);
            }
        }).finally(() => {
            setIsLoading(false);
        })
    }, [id])

    useEffect(() => {
        const temp = {
            id: data?.user?.id,
            value: data?.user?.id,
            label: data?.user?.name && data?.user?.email ? `${data?.user?.name} (${data?.user?.email})` : data?.user?.name,
            email: data?.user?.email
        }
        setPersonCharge(temp);
        setValue('personCharge', temp);
        setCreateDate(convertDateStringToLocal(data?.create_date));
        setEfficiency(data?.active ? statusEfficiencyOptions[1] : statusEfficiencyOptions[2])
    }, [data])

    return (
        <>
            {isLoading ?
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        width: 715,
                        height: 370,
                        alignItems: 'center',
                    }}
                >
                    <CircularProgress />
                </Box> :
                <form
                    autoComplete="off"
                    role="presentation"
                    onSubmit={handleSubmit && handleSubmit(handleAction)}
                    onKeyPress={(e) => {
                        if (e.key === 'Enter') e.preventDefault();
                    }}
                >
                    <Box height='370px' width='715px'>
                        <Box height='335px' overflow='auto'>
                            <Box display='flex' alignItems='flex-start' style={{ gap: 16 }} pt={1}>
                                <Box width={350}>
                                    <SelectFieldSearch
                                        isDisable={isOnlyShow}
                                        require
                                        name='personCharge'
                                        error={_.get(errors, 'personCharge', '')}
                                        control={control}
                                        label='Người phụ trách'
                                        placeholder='Chọn người phụ trách'
                                        value={personCharge}
                                        setValue={setPersonCharge}
                                        dataOption={isSearching ? listPersonCharge : listPersonChargeOrigin}
                                        onChangeSearch={value => setValueTextPersonCharge(value?.inputValue || '')}
                                    />
                                </Box>
                                <Box width={350}>
                                    <TextFieldDefault
                                        disabled
                                        title="Email"
                                        placeholder="Chọn email"
                                        control={control}
                                        name="email"
                                        error={''}
                                        value={email}
                                        setValue={setEmail}
                                    />
                                </Box>
                            </Box>
                            <Box display='flex' alignItems='flex-start' style={{ gap: 16 }} py={1}>
                                <Box width={350}>
                                    <SelectFieldSearch
                                        isClearable={false}
                                        isDisable={isOnlyShow}
                                        name='efficiency'
                                        error={_.get(errors, 'efficiency', '')}
                                        control={control}
                                        label='Trạng thái hiệu lực'
                                        placeholder='Chọn trạng thái hiệu lực'
                                        value={efficiency}
                                        setValue={setEfficiency}
                                        dataOption={statusEfficiencyOptions.filter(item => item?.id !== 1 )}
                                    />
                                </Box>
                                <Box width={350}>
                                    <TextFieldDefault
                                        disabled
                                        title="Ngày tạo"
                                        placeholder=""
                                        control={control}
                                        name="createDate"
                                        error={''}
                                        value={createDate}
                                        setValue={setCreateDate}
                                    />
                                </Box>
                            </Box>
                        </Box>
                        {
                            isOnlyShow ?
                                <Box display="flex" style={{ gap: 8 }} alignItems='center' justifyContent="flex-end" pt={1}>
                                    <ButtonContainer
                                        onClick={() => {
                                            setIsOnlyShow(false);
                                            setValue('isOnlyShow', false);
                                        }}
                                        style={{ backgroundColor: '#D6D6D6', width: 120, color: '#343434', fontWeight: 500, fontSize: '14px', height: 36 }}
                                        title="Chỉnh sửa"
                                    />
                                </Box> :
                                <Box display="flex" style={{ gap: 8 }} alignItems='center' justifyContent="flex-end" pt={1}>
                                    <ButtonContainer
                                        onClick={() => {
                                            setIsOnlyShow(true);
                                            setValue('isOnlyShow', true);
                                            setOpen(false);
                                        }}
                                        style={{ backgroundColor: '#D6D6D6', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px', height: 36 }}
                                        title="Hủy bỏ"
                                    />
                                    <Button
                                        style={{ backgroundColor: '#007FFF', width: 90, color: '#343434', fontWeight: 500, fontSize: '14px', marginLeft: 8, height: 36, borderRadius: 10 }}
                                        type="submit">Lưu
                                    </Button>
                                </Box>
                        }

                    </Box>
                </form>
            }
        </>
    );
};

const DetailDialog = props => {
    const { open, setOpen, id, onSave } = props;
    const [isOnlyShow, setIsOnlyShow] = useState(true);
    
    return (
        <CustomizedDialogs open={open} setOpen={setOpen}
            title={isOnlyShow ? 'Chi tiết người phụ trách' : 'Chỉnh sửa người phụ trách'} content={<Content id={id} isOnlyShow={isOnlyShow} setIsOnlyShow={setIsOnlyShow} setOpen={setOpen} onSave={onSave} />} />
    )
}

export default DetailDialog;