import { Table, TableCell, TableContainer, TableHead, TableRow, TableBody, Typography, Box, Paper, CircularProgress } from '@material-ui/core';
import React, { useState, useEffect } from 'react';
import useStyles from './stylesTable';
import CustomizePagination from '@commons/CustomizePagination';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import * as _ from 'lodash';
import { checkTypeFile, convertDataListDescription, convertDateStringToLocal, handlePreviewFile } from '@constants/shared';
import { downloadFileRequest } from '@services/apis/work';
import DOMPurify from 'dompurify';
import LockIcon from '@material-ui/icons/Lock';
import { useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
const defaultNewRow = {
    name: '',
    group_ids: [],
};

const colunmsAttributeValues = [
    {
        title: 'thoi_gian',
        minWidth: 150,
        align: 'left',
    },
    {
        title: 'noi_dung_y_kien',
        minWidth: 400,
        align: 'left',
    },
    {
        title: 'file_dinh_kem',
        minWidth: 250,
        align: 'left',
    },
];

const TableHistory = (props) => {
    const classes = useStyles();
    const { control, id } = props;
    const [dataShow, setDataShow] = useState([]);
    const [totalRecord, setTotalRecord] = useState(0);
    const userInfo = getUserInfoAruze();
    const [limit, setLimit] = useState(20);
    const [page, setPage] = useState(1);
    const [isLoading,setIsLoading] = useState(false);
    const location = useLocation();
    const isCheckProfilePage = location?.pathname?.split("/")[2] === "view-check-profile"  ? true : false;
    const {t} = useTranslation();
    // danh sách nhân viên
    useEffect(() => {
        fetchListHistory();
    }, [page, limit]);

    const fetchListHistory = async () => {
        const data = {
            data: {
                login: userInfo.login,
                id: +id,
                params: {
                    limit: limit,
                    page: page,
                    keyword:'',
                },
            },
            key: 'request.request',
            method: isCheckProfilePage ? 'get_request_action_reason_for_inspecting' : 'get_request_action_reason',
        };
        setIsLoading(true)
        const result = await commonApi(data);

        if (result?.data?.result?.RESULT === 'SUCCESS') {
            setDataShow(result?.data?.result?.DATA?.records ?? []);
            setTotalRecord(result?.data?.result?.DATA?.total_record ?? 0);
            setIsLoading(false)
        } else {
            toastFail(result?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách lịch sử');
            setIsLoading(false)
        }
    };

    async function handleDownloadFile(attachmentID) {
        const data = await downloadFileRequest({
          request_id:+id,
          attachment_ids: [attachmentID],
        });
        const result = data?.data?.result;
        if (
          result?.RESULT == 'SUCCESS' &&
          result?.list_file &&
          result?.list_file.length > 0
        ) {
          result?.list_file.map((item) => {
            // eslint-disable-next-line no-undef
            var a = window.document.createElement('a');
            a.href = 'data:application/octet-stream;base64,' + item?.b64_file;
            a.download = `${item?.file_name}`;
            a.click(); 
          });
        }
      }

    return (
        <Box sx={{ width: '100%' }} className={classes.rootTable}>
            <Paper sx={{ width: '100%' }}>
                
                    <TableContainer>
                    <Table stickyHeader aria-label="sticky table">
                        <TableHead className={classes.TableHead}>
                            <TableRow>
                                {colunmsAttributeValues.map((column, index) => {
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
                                            {<Typography style={{ fontSize: 14 }}>{typeof column.title === 'string' ? t(column.title) : column.title}</Typography>}
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        </TableHead>
                    {!isLoading &&
                        <>
                        {Array.isArray(dataShow) && dataShow?.length > 0 ? (
                            <TableBody className={classes.bodyRow}>
                                {dataShow.map((row, index) => {
                                    return (
                                        <>
                                            <TableRow className={classes.tableRow}>
                                                <TableCell align="left">{convertDateStringToLocal(row?.action_date)}</TableCell>
                                                <TableCell align="left">
                                                    {row?.protected_reason ? <div style={{ display: 'flex', alignItems: 'center' }}>
                                                    <LockIcon style={{ width: '18px' }}></LockIcon>
                                                    <Typography style={{ fontSize: 14, color: '#ccccb3' }}>Nội dung bảo mật</Typography>
                                                    </div> :
                                                    <div className={classes.divReason} dangerouslySetInnerHTML={{__html: DOMPurify.sanitize(row?.reason)}}></div>}
                                                </TableCell>
                                                <TableCell align="left">
                                                    {
                                                        row?.attachments?.map((att) => {
                                                            const typeFile = checkTypeFile(att && att?.name ? att?.name : '')
                                                            const accpetPreview = ['jpg','jpge','png','pdf'];
                                                            const isAccpetPreView = accpetPreview.includes(typeFile)
                                                            return(
                                                                <div className={classes.divFile} >
                                                                    <div style={{ display: 'flex', alignItems: 'center', paddingTop: '5px' }}>
                                                                        <div style={{wordBreak:'break-word'}}>
                                                                        {att?.name ?? ''}
                                                                        </div>
                                                                        {att?.protected &&
                                                                        <div><LockIcon style={{ width: '18px' }}></LockIcon></div>
                                                                        }
                                                                    </div>
                                                                    <div className={classes.groupAction}>
                                                                {
                                                                    isAccpetPreView &&
                                                                    <Typography className={classes.titleDowndload} style={{ background: '#D8D8D8', color: att?.protected ? '#b7b795' : '' }} onClick={()=>handlePreviewFile(att?.id,typeFile,id)}>
                                                                        Preview
                                                                    </Typography>
                                                                }
                                                              
                                                                <Typography className={classes.titleDowndload} style={{ background:att?.protected ? '#d8d8d8' : '#007FFF', color: att?.protected ? '#b7b795' : ''}} onClick={()=>handleDownloadFile(att?.id)}>
                                                                    Tải file
                                                                </Typography>
                                                                </div>
                                                            </div>
                                                            )
                                                        })
                                                    }
                                                   
                                                </TableCell>
                                            </TableRow>
                                        </>
                                    );
                                })}
                            </TableBody>
                        ) : (
                            <></>
                        )}
                        </>
                    }
                    </Table>
                </TableContainer>
                {!isLoading && dataShow?.length <= 0 && (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            width: '100%',
                            height:200,
                            alignItems: 'center',
                        }}
                    >
                        {t('khong_co_lich_su_y_kien')}
                    </Box>
                )}
                {isLoading && (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            width: '100%',
                            height:200,
                            alignItems: 'center',
                        }}
                    >
                        <CircularProgress />
                    </Box>
                )}
                <CustomizePagination limit={limit} setLimit={setLimit} setPage={setPage} page={page} total={totalRecord} />
            </Paper>
        </Box>
    );
};

export default TableHistory;
