import ButtonContainer from "@commons/Button/ButtonContainer";
import CustomizedDialogs from "@commons/CustomizedDialogs";
import CustomizedTable from "@commons/CustomizedTable";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { getUserInfoAruze } from "@commons/storage";
import TextFieldDefault from "@commons/TextFieldDefault";
import { convertDateStringToLocal, getAvatarUrl } from "@constants/shared";
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Button, CircularProgress, Typography } from '@material-ui/core';
import { commonApi } from "@services/apis/common";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as Yup from 'yup';
import { statusEfficiencyOptions } from "./Filter";
import TableCellIcon from '@helpers/TableCellIcon';

const historyColumns =
    [
        {
            id: 1,
            title: 'Thời gian',
            key: 'create_date',
            minWidth: 150,
            isSortable: true,
            render: (row) => {
                return <>{row?.action_date ? convertDateStringToLocal(row?.action_date) : ''}</>;
            },
        },
        {
            id: 2,
            title: 'Người thao tác',
            key: 'action_from',
            minWidth: 150,
            render: (row) => {
                if (typeof row?.action_from === 'string') {
                    return (
                        <Box >
                            {row?.action_from ? row?.action_from : ''}
                        </Box>
                    )
                }
                return (
                    <>
                        <TableCellIcon hiddenTooltip={true} isAvatarCell contentCell={row.action_from.name} iconCell={row.action_from.avatar ? getAvatarUrl(row.action_from) : null} />
                    </>
                );
            },
        },
        {
            id: 3,
            title: 'Nội dung',
            key: 'description',
            minWidth: 150
        }
    ];

const validate = Yup.object().shape({
    code: Yup.string()
        .typeError('Nhập mã chi nhánh')
        .required('Nhập mã chi nhánh'),
    name: Yup.string()
        .typeError('Nhập tên chi nhánh')
        .required('Nhập tên chi nhánh'),
    investor: Yup.object()
        .typeError('Chọn chủ đầu tư')
        .required('Chọn chủ đầu tư'),
    isOnlyShow: Yup.boolean(),
    city: Yup.mixed()
        .when('isOnlyShow', {
            is: false,
            then: Yup.string()
                .typeError('Nhập tỉnh/thành phố')
                .required('Nhập tỉnh/thành phố'),
            otherwise: Yup.string().nullable(true),
        }),
    district: Yup.mixed()
        .when('isOnlyShow', {
            is: false,
            then: Yup.string()
                .typeError('Nhập quận/huyện')
                .required('Nhập quận/huyện'),
            otherwise: Yup.string().nullable(true),
        }),
    commune: Yup.mixed()
        .when('isOnlyShow', {
            is: false,
            then: Yup.string()
                .typeError('Nhập phường/xã')
                .required('Nhập phường/xã'),
            otherwise: Yup.string().nullable(true),
        }),
    address: Yup.mixed()
        .when('isOnlyShow', {
            is: false,
            then: Yup.string()
                .typeError('Nhập số nhà,đường...')
                .required('Nhập số nhà,đường...'),
            otherwise: Yup.string().nullable(true),
        }),
});

const DetailDialog = props => {
    const { open, setOpen, onSave, id } = props;
    const [isOnlyShow, setIsOnlyShow] = useState(true);

    const Content = props => {
        const { id } = props;
        const {
            formState: { errors },
            handleSubmit,
            setValue,
            control,
        } = useForm({
            resolver: yupResolver(validate),
        });
        const [data, setData] = useState(null);
        const [dataHistory, setDataHistory] = useState([]);
        const [isLoading, setIsLoading] = useState(false);
        const userInfo = getUserInfoAruze();
        const [isSearching, setIsSearching] = useState(false);
        const [code, setCode] = useState('');
        const [name, setName] = useState('');
        const [investor, setInvestor] = useState('');
        const [listInvestor, setListInvestor] = useState([]);
        const [listInvestorOrigin, setListInvestorOrigin] = useState([]);
        const [valueTextSearchInvestor, setValueTextSearchInvestor] = useState('');
        const [efficiency, setEfficiency] = useState('');

        const [city, setCity] = useState('');
        const [district, setDistrict] = useState('');
        const [commune, setCommune] = useState('');
        const [address, setAddress] = useState('');

        const [order, setOrder] = useState();
        const [orderBy, setOrderBy] = useState();

        const handleAction = () => {
            setIsOnlyShow(true);
            setValue('isOnlyShow', true);
            setOpen(false);
            onSave({});
        }

        const getHistory = (id) => {
            const param = {
                data: {
                    login: userInfo?.login,
                    id,
                    params: {
                        limit: 20,
                        page: 1,
                        sort: order ? `${orderBy} ${order}` : "create_date desc",
                        filter_conditions: {
                            branch_investor_id: id
                        }
                    }
                },
                key: "project.history",
                method: "get_list_history",
            }
            commonApi(param).then(res => {
                if (res?.data?.result.RESULT === 'SUCCESS') {
                    setDataHistory(res?.data?.result?.DATA?.records || []);
                }
            }).finally(() => {
            })
        }

        useEffect(() => {
            setIsLoading(true);
            const paramDetail = {
                data: {
                    login: userInfo?.login,
                    id,
                    params: {}
                },
                key: "project.branch.investor",
                method: "get_detail_branch_investor",
            }
            const detailRes = commonApi(paramDetail);

            const paramHistory = {
                data: {
                    login: userInfo?.login,
                    id,
                    params: {
                        limit: 20,
                        page: 1,
                        sort: "create_date desc", 
                        filter_conditions: {
                            branch_investor_id: id
                        }
                    }
                },
                key: "project.history",
                method: "get_list_history",
            }
            const historyRes = commonApi(paramHistory);

            Promise.all([detailRes, historyRes]).then(res => {
                if (res[0]?.data?.result.RESULT === 'SUCCESS') {
                    setData(res[0]?.data?.result?.DATA || []);
                }
                if (res[1]?.data?.result.RESULT === 'SUCCESS') {
                    setDataHistory(res[1]?.data?.result?.DATA?.records || []);
                }
            })
            .finally(() => setIsLoading(false))
        }, [id])

        useEffect(() => {
            getHistory(id);
        },[orderBy, order])

        useEffect(() => {
            setCode(data?.code);
            setName(data?.name);
            setInvestor({ ...data?.investor, label: data?.investor?.name, value: data?.investor?.name });
            setEfficiency(data?.active ? statusEfficiencyOptions[1] : statusEfficiencyOptions[2]);
        }, [data])

        const handleClickRow = () => { }

        return (
            <>
                {isLoading ?
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            width: 800,
                            height: 420,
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
                        <Box height='420px' width='800px'>
                            <Box height='420px' overflow='auto'>
                                <Box display='flex' alignItems='flex-start' style={{ gap: 16 }} pt={1} px={1}>
                                    <Box width={385}>
                                        <TextFieldDefault
                                            disabled={isOnlyShow}
                                            require
                                            title="Mã chi nhánh"
                                            placeholder="Nhập mã chi nhánh"
                                            control={control}
                                            name="code"
                                            error={_.get(errors, 'code', '')}
                                            value={code}
                                            setValue={setCode}
                                        />
                                    </Box>
                                    <Box width={385}>
                                        <TextFieldDefault
                                            disabled={isOnlyShow}
                                            require
                                            title="Tên chi nhánh"
                                            placeholder="Nhập tên chi nhánh"
                                            control={control}
                                            name="name"
                                            error={_.get(errors, 'name', '')}
                                            value={name}
                                            setValue={setName}
                                        />
                                    </Box>
                                </Box>

                                <Box display='flex' alignItems='flex-start' style={{ gap: 16 }} pt={1} px={1}>
                                    <Box width={385}>
                                        <SelectFieldSearch
                                            isDisable={isOnlyShow}
                                            require
                                            name='investor'
                                            error={_.get(errors, 'investor', '')}
                                            control={control}
                                            label='Chủ đầu tư'
                                            placeholder='Chọn chủ đầu tư'
                                            value={investor}
                                            setValue={setInvestor}
                                            dataOption={isSearching ? listInvestor : listInvestorOrigin}
                                            onChangeSearch={value => setValueTextSearchInvestor(value?.inputValue || '')}
                                        />
                                    </Box>
                                    <Box width={385}>
                                        {
                                            isOnlyShow ? <TextFieldDefault
                                                disabled={isOnlyShow}
                                                require
                                                title="Trạng thái hiệu lực"
                                                placeholder=""
                                                control={control}
                                                name="city"
                                                error={''}
                                                value={efficiency?.label}
                                                setValue={(val) => { }}
                                            /> :
                                                <SelectFieldSearch
                                                    isDisable={isOnlyShow}
                                                    require
                                                    name='efficiency'
                                                    error={_.get(errors, 'efficiency', '')}
                                                    control={control}
                                                    label='Trạng thái hiệu lực'
                                                    placeholder='Chọn trạng thái hiệu lực'
                                                    value={efficiency}
                                                    setValue={setEfficiency}
                                                    dataOption={statusEfficiencyOptions}
                                                />
                                        }
                                    </Box>
                                </Box>

                                {
                                    isOnlyShow ? <Box width={'100%'} pt={1} px={1}>
                                        <TextFieldDefault
                                            disabled={isOnlyShow}
                                            require
                                            title="Địa chỉ"
                                            placeholder=""
                                            control={control}
                                            name="city"
                                            error={''}
                                            value={data?.address}
                                            setValue={(val) => { }}
                                        />
                                    </Box> : <Box pt={1} px={1}>
                                        <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400, paddingLeft: 8 }}>Địa chỉ</Typography>
                                        <Box display='flex' alignItems='flex-start' style={{ gap: 16 }} pt={1} px={1}>
                                            <Box width={385}>
                                                <TextFieldDefault
                                                    isNoLabel={true}
                                                    require
                                                    title="Tỉnh/Thành phố"
                                                    placeholder="Nhập tỉnh/thành phố"
                                                    control={control}
                                                    name="city"
                                                    error={_.get(errors, 'city', '')}
                                                    value={city}
                                                    setValue={setCity}
                                                />
                                            </Box>
                                            <Box width={385}>
                                                <TextFieldDefault
                                                    isNoLabel={true}
                                                    require
                                                    title="Quận/Huyện"
                                                    placeholder="Nhập quận/huyện"
                                                    control={control}
                                                    name="district"
                                                    error={_.get(errors, 'district', '')}
                                                    value={district}
                                                    setValue={setDistrict}
                                                />
                                            </Box>
                                        </Box>

                                        <Box display='flex' alignItems='flex-start' style={{ gap: 16 }} pt={1} px={1}>
                                            <Box width={385}>
                                                <TextFieldDefault
                                                    isNoLabel={true}
                                                    require
                                                    title="Phường/Xã"
                                                    placeholder="Nhập phường/xã"
                                                    control={control}
                                                    name="commune"
                                                    error={_.get(errors, 'commune', '')}
                                                    value={commune}
                                                    setValue={setCommune}
                                                />
                                            </Box>
                                            <Box width={385}>
                                                <TextFieldDefault
                                                    isNoLabel={true}
                                                    require
                                                    title="Địa chỉ"
                                                    placeholder="Số nhà,đường,..."
                                                    control={control}
                                                    name="address"
                                                    error={_.get(errors, 'address', '')}
                                                    value={address}
                                                    setValue={setAddress}
                                                />
                                            </Box>
                                        </Box>
                                    </Box>
                                }
                                <Box display='flex' alignItems='flex-start' style={{ gap: 16 }} py={1} px={1}>
                                    <Box width={385}>
                                        <TextFieldDefault
                                            disabled={true}
                                            title="Ngày đồng bộ gần nhất"
                                            placeholder=""
                                            control={control}
                                            name="synchronizedDate"
                                            error={''}
                                            value={convertDateStringToLocal(data?.last_sync_sap_date)}
                                            setValue={val => { }}
                                        />
                                    </Box>
                                </Box>
                                <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 600, paddingLeft: 8 }}>Lịch sử</Typography>
                                <Box px={1}>
                                    <CustomizedTable
                                        defaultCollapse
                                        handleClickRow={handleClickRow}
                                        columns={historyColumns}
                                        dataSource={dataHistory}
                                        order={order}
                                        orderBy={orderBy}
                                        setOrderBy={setOrderBy}
                                        setOrder={setOrder}
                                    />
                                </Box>
                            </Box>
                            {/* {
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
                            } */}

                        </Box>
                    </form>
                }
            </>
        );
    };

    return (
        <CustomizedDialogs open={open} setOpen={setOpen}
            title={isOnlyShow ? 'Chi tiết chi nhánh chủ đầu tư' : 'Chỉnh sửa chi nhánh chủ đầu tư'} content={<Content id={id} />} />
    )
}

export default DetailDialog;