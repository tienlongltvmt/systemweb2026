import {
    Table,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TableBody,
    Typography,
    Box,
    Paper,
} from '@material-ui/core';
import React, { useEffect, useMemo, useState } from 'react';
import useStyles from './stylesTable';
import ButtonContainer from '@commons/Button/ButtonContainer';
import icons from '@assets/icon';
import CustomizePagination from '@commons/CustomizePagination';
import { useParams } from 'react-router';
import TextFieldDefault from '@commons/TextFieldDefault';
import { colunmsApprover, colunmsDetailApprover } from '../data';
import SelectionPersonCharge from '../TablePersonCharge/SelectionPersonCharge';
import { checkSearch, handlePagingDataList } from '@components/MasterData/CreateProfileType/handle';
import InputSearchComponent from '@commons/InputSearchComponent';
import { convertDataListDescription, convertDateStringToLocal } from '@constants/shared';
import DOMPurify from 'dompurify';
import ApproveStepDialog from '../ApproveStepDialog';
import RejectStepDialog from '../RejectStepDialog';
import { commonApi } from '@services/apis/common';
import SelectionApprover from './SelectionApprover';
import { BoxStatus } from '../StatusRequestCheck';
import AddCircleOutlineIcon from '@material-ui/icons/AddCircleOutline';

const TableApprover = (props) => {
    const classes = useStyles();
    const { dataSubmit, control, setDataSubmit, isEdit, getDataDetail } = props;
    const { id } = useParams();
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [dataOptionUser, setDataOptionUser] = useState([]);
    const [filterSearchView, setFilterSearchView] = useState({
        data: [],
        keyword: '',
        isSuccess: false,
    });
    const [openDialog, setOpenDialog] = useState(false);
    const [typeDialog, setTypeDialog] = useState('');
    const [currentStepId, setCurrentStepId] = useState(null);

    const handleAddNew = () => {
        const arr = [...dataSubmit.steps];
        const newData = { ...dataSubmit };
        if (Array.isArray(dataSubmit?.steps) && dataSubmit?.steps?.length > 0) {
            arr.unshift({
                step: '',
                approve_uid: null,
            });
            newData.steps = arr;

            setDataSubmit(newData);
        }
    };
    const handleEditTable = (position, name, value) => {
        const currentData = { ...dataSubmit };

        if (name === 'deleteFileds') {
            currentData.steps.splice(position, 1);
            setDataSubmit(currentData);
            return;
        }
        currentData.steps[position][name] = value;
        setDataSubmit({
            ...currentData,
            steps:currentData?.steps?.map((i) => { 
                delete i.errors 
                return i
            })
        });
    };

    // data list
    const handleSearch = (keyword) => {
        setFilterSearchView((data) => {
            return {
                ...data,
                keyword,
            };
        });
    };

    // reject

    useEffect(() => {
        if (currentStepId) {
            setOpenDialog(true);
        }
    }, [currentStepId]);
    const handleReject = (item) => {
        setTypeDialog('reject');
        setCurrentStepId(item?.id);
    };

    const handleApprover = (item) => {
        setTypeDialog('approve');
        setCurrentStepId(item?.id);
    };

    const closeDialog = (action) => {
        setOpenDialog(false);
        setTypeDialog('');
        setCurrentStepId(null);
        if (action) {
            getDataDetail(+id);
        }
    };

    const onClickSearch = () => {
        const { keyword } = filterSearchView;
        if (page !== 1) {
            setPage(1);
        }
        if (!_.isEmpty(keyword)) {
            const data =
                dataSubmit.steps?.filter(
                    (i) =>
                        checkSearch(i?.step, keyword) || checkSearch(i?.approve_uid?.label, keyword)
                ) || [];
            setFilterSearchView((d) => {
                return { ...d, data, isSuccess: true };
            });
        }
        if (_.isEmpty(keyword)) {
            setFilterSearchView({ data: [], keyword: '', isSuccess: false });
        }
    };

    const dataShow = useMemo(() => {
        return filterSearchView.isSuccess
            ? handlePagingDataList(filterSearchView?.data, limit, page)
            : handlePagingDataList(dataSubmit.steps, limit, page);
    }, [() => dataSubmit.steps, () => filterSearchView, limit, page]);

    // option selection user

    useEffect(() => {
        fetchDataUser();
    }, []);

    const fetchDataUser = async (keyword = '') => {
        const payload = {
            data: {
                params: {
                    limit: 100,
                    page: 1,
                    filter_conditions: {
                        keyword,
                    },
                },
            },
            key: 'res.users',
            method: 'get_list_approve_uid_for_tracking_profile',
        };

        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataListDescription(res?.data?.result?.DATA?.records, true);
            if (dataOptionUser?.length <= 0) {
                setDataOptionUser(data.map((i) => {
                    return {
                        ...i,
                        label:i?.label && i?.data?.work_email ? `${i?.label} (${i?.data?.work_email})` : i?.label
                    }
                }));
            }
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? `Lấy danh sách ${label} thất bại`);
        }
    };

    // Total Record Table

    const total = useMemo(() => {
        const lengthSubmit = dataSubmit.steps?.length ?? 0;
        const lengthSearch = filterSearchView?.data?.length ?? 0;
        const totalRecord = filterSearchView.isSuccess ? lengthSearch : lengthSubmit;
        return totalRecord;
    }, [() => dataSubmit.steps, () => filterSearchView]);
    //
    //

    const columns =
        id && !isEdit && dataSubmit?.status?.code !== 'draft'
            ? colunmsDetailApprover
            : colunmsApprover;
    return (
        <Box sx={{ width: '100%' }} className={classes.rootTable}>
            <Box
                width={'100%'}
                style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12, gap: 16 }}
            >
                <Box style={{ justifySelf: 'flex-end' }} sx={{ width: '300px' }}>
                    <InputSearchComponent
                        placeholder="Nhập tên người phê duyệt"
                        value={filterSearchView.keyword}
                        handleOnChange={(event) => handleSearch(event)}
                        isNoLabel={true}
                        handleSearch={onClickSearch}
                    />
                </Box>
                <Box>
                    <ButtonContainer
                        onClick={onClickSearch}
                        style={{
                            backgroundColor: 'rgb(247, 194, 69)',
                            width: 96,
                            color: 'rgb(255, 255, 255)',
                            fontWeight: 500,
                            fontSize: '14px',
                        }}
                        title="Tìm kiếm"
                    ></ButtonContainer>
                </Box>
            </Box>
            <Paper sx={{ width: '100%' }}>
                <TableContainer>
                    <Table stickyHeader aria-label="sticky table">
                        <TableHead className={classes.TableHead}>
                            <TableRow>
                                {columns.map((column, index) => {
                                    return (
                                        <TableCell
                                            align={column?.align ?? 'left'}
                                            key={`${column}-${index}`}
                                            style={{
                                                minWidth: column.minWidth ? column.minWidth : '',
                                                height: 40,
                                            }}
                                            colSpan={column?.colSpan ?? ''}
                                            width={column.width ? column.width : ''}
                                        >
                                            {
                                                <Typography style={{ fontSize: 14 }}>
                                                    {column.title}
                                                    {column.require && (
                                                        <span style={{ color: '#F64E60' }}>
                                                            &nbsp;*
                                                        </span>
                                                    )}
                                                </Typography>
                                            }
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        </TableHead>
                        <TableBody className={classes.bodyRow}>
                            {Array.isArray(dataShow) &&
                                dataShow?.length > 0 &&
                                dataShow.map((row, index) => {
                                    return (
                                        <>
                                            <TableRow className={classes.tableRow}>
                                                <TableCell align="left">
                                                    <TextFieldDefault
                                                        isNoLabel={true}
                                                        placeholder="Nhập bước"
                                                        name={`step-${index}`}
                                                        idError={`step-${index}`}
                                                        control={control}
                                                        handleOnChange={(name, value) =>
                                                            handleEditTable(index, 'step', value)
                                                        }
                                                        value={row?.step}
                                                        maxLength={10}
                                                        isCountLength
                                                        disabled={!isEdit}
                                                        isTel={true}
                                                        type={'number'}
                                                        error={_.get(row?.errors, 'step', '')}
                                                    />
                                                </TableCell>
                                                <TableCell align="left">
                                                    <SelectionApprover
                                                        isNoLabel={true}
                                                        label="Người phê duyệt"
                                                        placeholder="Chọn người phê duyệt"
                                                        handleChange={(value) =>
                                                            handleEditTable(
                                                                index,
                                                                'approve_uid',
                                                                value
                                                            )
                                                        }
                                                        value={row?.approve_uid}
                                                        control={control}
                                                        name={`approve_uid-${index}`}
                                                        isDisable={!isEdit}
                                                        dataOption={dataOptionUser}
                                                        idError={`approve_uid-${index}`}
                                                        error={_.get(
                                                            row?.errors,
                                                            'approve_uid',
                                                            ''
                                                        )}
                                                    />
                                                </TableCell>
                                                {id &&
                                                    !isEdit &&
                                                    dataSubmit?.status?.code !== 'draft' && (
                                                        <>
                                                            <TableCell align="left">
                                                                <BoxStatus status={row?.status} />
                                                            </TableCell>
                                                            <TableCell align="left">
                                                                {row?.process_date
                                                                    ? convertDateStringToLocal(
                                                                          row?.process_date
                                                                      )
                                                                    : ''}
                                                            </TableCell>
                                                            <TableCell align="left">
                                                                <div
                                                                    dangerouslySetInnerHTML={{
                                                                        __html: DOMPurify.sanitize(
                                                                            row?.action_reason
                                                                        ),
                                                                    }}
                                                                    style={{
                                                                        wordBreak: 'break-word',
                                                                    }}
                                                                />
                                                            </TableCell>
                                                        </>
                                                    )}
                                                {dataShow.length > 0 ? (
                                                    <TableCell align="left">
                                                        {isEdit && (
                                                            <div
                                                                style={{
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: 8,
                                                                    justifyContent: 'center',
                                                                }}
                                                            >
                                                                <AddCircleOutlineIcon
                                                                    style={{
                                                                        color: '#2068F5',
                                                                        width: 20,
                                                                        height: 20,
                                                                    }}
                                                                    onClick={() => handleAddNew()}
                                                                />
                                                                {dataShow?.length > 1 && (
                                                                    <img
                                                                        src={icons.iconCarbonDelete}
                                                                        alt=""
                                                                        onClick={() =>
                                                                            handleEditTable(
                                                                                index,
                                                                                'deleteFileds'
                                                                            )
                                                                        }
                                                                        style={{
                                                                            cursor: 'pointer',
                                                                        }}
                                                                    />
                                                                )}
                                                            </div>
                                                        )}
                                                        {row?.action_button && (
                                                            <Box
                                                                sx={{
                                                                    display: 'flex',
                                                                    gap: 4,
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                }}
                                                            >
                                                                <Box
                                                                    sx={{
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        bgcolor: '#007fff',
                                                                        color: '#fff',
                                                                        fontSize: 14,
                                                                        lineHeight: '16px',
                                                                        padding: 8,
                                                                        borderRadius: 8,
                                                                        minWidth: 84,
                                                                        cursor: 'pointer',
                                                                    }}
                                                                    onClick={() =>
                                                                        handleApprover(row)
                                                                    }
                                                                >
                                                                    Phê duyệt
                                                                </Box>
                                                                <Box
                                                                    sx={{
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        bgcolor: '#ff095c',
                                                                        color: '#fff',
                                                                        fontSize: 14,
                                                                        lineHeight: '16px',
                                                                        padding: 8,
                                                                        borderRadius: 8,
                                                                        minWidth: 84,
                                                                        cursor: 'pointer',
                                                                    }}
                                                                    onClick={() =>
                                                                        handleReject(row)
                                                                    }
                                                                >
                                                                    Từ chối
                                                                </Box>
                                                            </Box>
                                                        )}
                                                    </TableCell>
                                                ) : (
                                                    <TableCell></TableCell>
                                                )}
                                            </TableRow>
                                        </>
                                    );
                                })}
                        </TableBody>
                    </Table>
                </TableContainer>
                {!isLoading && dataShow?.length <= 0 && !isEdit && (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            width: '100%',
                            height: 200,
                            alignItems: 'center',
                        }}
                    >
                        Không có người phê duyệt
                    </Box>
                )}
                <CustomizePagination
                    limit={limit}
                    setLimit={setLimit}
                    setPage={setPage}
                    page={page}
                    total={total}
                />
            </Paper>
            {typeDialog === 'approve' && (
                <ApproveStepDialog
                    id={currentStepId}
                    openDialog={openDialog}
                    closeDialog={closeDialog}
                />
            )}
            {typeDialog === 'reject' && (
                <RejectStepDialog
                    id={currentStepId}
                    openDialog={openDialog}
                    closeDialog={closeDialog}
                />
            )}
        </Box>
    );
};

export default TableApprover;
