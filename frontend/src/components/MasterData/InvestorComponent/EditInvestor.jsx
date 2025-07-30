import { toastFail, toastSuccess } from "@commons/utils";
import { axiosBodyToAPI } from "@services/axiosServices";
import { useForm } from "react-hook-form";
import React, { useEffect, useState } from "react";
import { API_END_POINT } from "@services/types/apiEndPoint";
import { Box, Button, CircularProgress, Typography } from "@material-ui/core";
import TextFieldDefault from "@commons/TextFieldDefault";
import ButtonContainer from "@commons/Button/ButtonContainer";
import CustomizedDialogs from "@commons/CustomizedDialogs";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from 'yup';
import { getUserInfoAruze } from "@commons/storage";
import { commonApi } from "@services/apis/common";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import CustomizedTable from "@commons/CustomizedTable";
import CustomizedCheckedLabel from "@commons/Checked/CustomizedCheckedLabel";
import { convertDateStringToLocal, getAvatarUrl } from "@constants/shared";
import TableCellIcon from "@helpers/TableCellIcon";

const validate = Yup.object().shape({
    codeInvestor: Yup.string()
    .typeError('Nhập mã công ty')
    .required('Nhập mã công ty'),
    nameInvestor: Yup.string()
    .typeError('Nhập tên công ty')
    .required('Nhập tên công ty'),
});

const listOptionAction = [
    {
      value: 'all',
      label: 'Tất cả',
    },
    {
      value: 'true',
      label: 'Hiệu lực',
    },
    {
      value: 'false',
      label: 'Hết hiệu lực',
    },
  ];

const EditInvestor = props => {
    const {openEdit, setOpenEdit, id} = props;
    const [isEdit, setIsEdit] = useState(false);

    const Content = () => {
        const {
            formState: { errors },
            handleSubmit,
            setValue,
            control,
        } = useForm({
            resolver: yupResolver(validate),
        });
        const userInfo = getUserInfoAruze();
        const [codeInvestor, setCodeInvestor] = useState('');
        const [businessPlaceCode, setBusinessPlaceCode] = useState('');
        const [nameInvestor, setNameInvestor] = useState('');
        const [SynchonizDate, setSynchonizDate] = useState('');
        const [active, setActive] = useState('');
        const [isLoading, setIsLoading] = useState(false);
        const [dataSource, setDataSource] = useState([]);
        const [dataDetail, setDataDetail] = useState({});
        const [checkedBidding, setCheckedBidding] = useState();
        const [order, setOrder] = useState();
        const [orderBy, setOrderBy] = useState();

        const columns =
        [
            {
                id: 1,
                title: 'Thời gian',
                key: 'create_date',
                minWidth: 100,
                isSortable: true,
                render: (row) => {
                    return <>{row?.action_date ? convertDateStringToLocal(row?.action_date) : ''}</>;
                },
            },
            {
                id: 2,
                title: 'Người thao tác',
                key: ' user',
                minWidth: 100,
                render: (row) => {
                    if (typeof row?.action_from === 'string') {
                        return (
                            <Box>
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
                minWidth: 100,
            },
        ];

        const getListHistory = (payload) => {
            const param = {
                data:{
                    login: userInfo?.login,
                    ...payload,
                },    
                key:"project.history",
                method:"get_list_history",
            }
            commonApi(param).then((res)=>{
                const { data = {} } = res
                const { result = {} } = data
                const { DATA  } = result
                if(res.status === 200 && result.RESULT === 'SUCCESS'){
                    setDataSource(DATA?.records);
                }
            }).finally(()=>{
                setIsLoading(false);
            })
        }

        const getDetail = () => {
            const param = {
                data:{
                    login: userInfo?.login,
                    id: +id,
                    params: {}
                },    
                key:"project.investor",
                method:"get_detail_investor",
            }
            commonApi(param).then((res)=>{
                const { data = {} } = res
                const { result = {} } = data
                const { DATA  } = result
                if(res.status === 200 && result.RESULT === 'SUCCESS'){
                    setDataDetail(DATA);
                }
            }).finally(()=>{
                setIsLoading(false);
            });
        }

        useEffect(() => {
            setIsLoading(true);
            if(openEdit) {
                getDetail();
                const payload = {
                    params: {
                        sort: "create_date desc",
                        filter_conditions: {
                            investor_id: +id,
                        }
                    }
                }
                getListHistory(payload);
            }
        }, [openEdit])

        useEffect(() => {
            if (order && orderBy) {
                const payload = {
                    params: {
                        sort: `${orderBy} ${order}`,
                        filter_conditions: {
                            investor_id: +id,
                        }
                    }
                };
                getListHistory(payload);
            }
        }, [order, orderBy]);

        useEffect(() => {
           if(dataDetail) {
             setSynchonizDate(dataDetail?.last_sync_systemz_date ? convertDateStringToLocal(dataDetail?.last_sync_systemz_date) : '');
             setNameInvestor(dataDetail?.name);
             setBusinessPlaceCode(dataDetail?.business_place_code);
             setCodeInvestor(dataDetail?.company_code);
             setActive(dataDetail?.active === true ? { value: 'true', label: 'Hiệu lực' } : { value: 'false', label: 'Hết hiệu lực' });
             setCheckedBidding(dataDetail?.is_contractor)
           }
        }, [dataDetail])

        const handleAction = () => {
            const param = {
                login: userInfo.login,
                params: {
                    values: {
                        codeInvestor: codeInvestor || undefined,
                        nameInvestor: nameInvestor || undefined,
                        active: active?.value || undefined,
                    }
                }
            }
            axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/abc/abc`, param).then(res => {
                if(res?.data?.result?.RESULT === 'SUCCESS') {
                    toastSuccess(res?.data?.result?.MESSAGE?.length > 0 ? res?.data?.result?.MESSAGE[0] : 'Tạo mới công ty thành công')
                    setOpenCreate(false);
                    setReloadCreate(true);
                }
                else {
                    toastFail(res?.data?.result?.MESSAGE?.length > 0 ? res?.data?.result?.MESSAGE[0] : 'Đã có lỗi xảy ra')
                }
            }).catch(err => {
                toastFail('Đã có lỗi xảy ra')
            })
            .finally(() => {
            })
        }
        
        return (
            <>
            {isLoading ?  <Box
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
            <Box height='500px' width='800px'>
                <Box height='467px' overflow='auto' pl={'1px'}>
                    <Box display='flex' style={{ gap: 20, marginBottom: 16 }} alignItems='center' pt={1}>
                        <Box width={250}>
                            <TextFieldDefault
                                // require
                                isNoLabel={false}
                                title="Mã chi nhánh"
                                placeholder="Nhập mã chi nhánh"
                                control={control}
                                name="businessPlaceCode"
                                error={_.get(errors, 'businessPlaceCode', '')}
                                value={businessPlaceCode}
                                setValue={setBusinessPlaceCode}
                                disabled={!isEdit}
                            />
                        </Box>
                        <Box width={250}>
                            <TextFieldDefault
                                // require
                                isNoLabel={false}
                                title="Mã công ty"
                                placeholder="Nhập mã công ty"
                                control={control}
                                name="codeInvestor"
                                error={_.get(errors, 'codeInvestor', '')}
                                value={codeInvestor}
                                setValue={setCodeInvestor}
                                disabled={!isEdit}
                            />
                        </Box>
                        <Box width={250}>
                            <TextFieldDefault
                                // require
                                isNoLabel={false}
                                title="Tên công ty"
                                placeholder="Nhập tên công ty"
                                control={control}
                                name="nameInvestor"
                                error={_.get(errors, 'nameInvestor', '')}
                                value={nameInvestor}
                                setValue={setNameInvestor}
                                disabled={!isEdit}
                            />
                        </Box>
                    </Box>   
                    <Box display='flex' style={{ gap: 20, marginBottom: 16 }} alignItems='center' pt={1}>
                        <Box width={250}>
                            <SelectFieldSearch
                                name={'active'}
                                placeholder="Trạng thái hiệu lực"
                                label="Trạng thái hiêu lực"
                                control={control}
                                error=''
                                dataOption={listOptionAction}
                                value={active}
                                setValue={setActive}
                                isClearable={false}
                                isDisable={!isEdit}
                            />
                        </Box>
                        <Box width={250}>
                            <TextFieldDefault
                                // require
                                isNoLabel={false}
                                title="Ngày đồng bộ gần nhất"
                                control={control}
                                name="SynchonizDate"
                                error={_.get(errors, 'SynchonizDate', '')}
                                value={SynchonizDate}
                                setValue={setSynchonizDate}
                                disabled={true}
                            />
                        </Box>
                        <Box pt={2}>
                        <CustomizedCheckedLabel
                                label="Là tổng thầu"
                                checked={checkedBidding ? true : false}
                                setChecked={setCheckedBidding}
                                readOnly={true}
                            />
                        </Box>
                    </Box>
                    <Typography style={{ fontSize: 16, fontWeight: 700 }}>Lịch sử</Typography>
                    <Box style={{ paddingRight: 5 }}>
                    <CustomizedTable
                        columns={columns}
                        dataSource={dataSource}
                        isHasCheckbox={false}
                        isLoading={isLoading}
                        setOrder={setOrder}
                        order={order}
                        setOrderBy={setOrderBy}
                        orderBy={orderBy}
                        height={'260px'}
                    />
                    </Box>
                </Box>

                {/* <Box display="flex" justifyContent="flex-end" padding={' 0 12px 12px 12px'}>
                    { isEdit ?
                    <><ButtonContainer
                        onClick={() => setIsEdit(false)}
                        style={{ backgroundColor: '#D6D6D6', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px',height:36}}
                        title="Hủy bỏ"
                    />
                    <Button
                        style={{ backgroundColor: '#007FFF', width: 90, color: '#343434', fontWeight: 500, fontSize: '14px', marginLeft: 8 , height:36, borderRadius: 10}}
                        type="submit">Lưu
                    </Button></> :
                    <Button
                        style={{ width: 90, fontWeight: 500, fontSize: '14px', marginLeft: 8 , height:36, borderRadius: 10, border: '1px solid rgb(47, 128, 237)'}}
                        onClick={() => setIsEdit(true)}
                    >
                            Chỉnh sửa
                   </Button>
                    }
                </Box> */}
            </Box>
            </form>
            }
            </>
        );
    };

    return (
        <>
           <CustomizedDialogs open={openEdit} setOpen={setOpenEdit} title={isEdit? 'Chỉnh sửa công ty' : 'Chi tiết công ty'} content={<Content />} />
        </>
    )
    
};

export default EditInvestor;