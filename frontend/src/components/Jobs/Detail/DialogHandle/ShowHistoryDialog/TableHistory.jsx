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
import icons from '@assets/icon';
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
    const [isLoading, setIsLoading] = useState(false);
    const location = useLocation();
    const isCheckProfilePage = location?.pathname?.split('/')[2] === 'view-check-profile' ? true : false;
    const { t } = useTranslation();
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
                    // limit: limit,
                    // page: page,
                    keyword: '',
                },
            },
            key: 'request.request',
            method: isCheckProfilePage ? 'get_request_action_reason_for_inspecting' : 'get_request_action_reason',
        };
        setIsLoading(true);
        const result = await commonApi(data);

        if (result?.data?.result?.RESULT === 'SUCCESS') {
            setDataShow(result?.data?.result?.DATA?.records ?? []);
            setTotalRecord(result?.data?.result?.DATA?.total_record ?? 0);
            setIsLoading(false);
        } else {
            toastFail(result?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách lịch sử');
            setIsLoading(false);
        }
    };

    // async function handleDownloadFile(attachmentID) {
    //     const data = await downloadFileRequest({
    //         request_id: +id,
    //         attachment_ids: [attachmentID],
    //     });
    //     const result = data?.data?.result;
    //     if (
    //         result?.RESULT == 'SUCCESS' &&
    //         result?.list_file &&
    //         result?.list_file.length > 0
    //     ) {
    //         result?.list_file.map((item) => {
    //             // eslint-disable-next-line no-undef
    //             var a = window.document.createElement('a');
    //             a.href = 'data:application/octet-stream;base64,' + item?.b64_file;
    //             a.download = `${item?.file_name}`;
    //             a.click();
    //         });
    //     }
    // }

    return (
        <Box sx={{ width: '100%' }} className={classes.rootTable}>
            {!isLoading &&
                <>
                    {Array.isArray(dataShow) && dataShow?.length > 0 ? (
                        dataShow.map((row, index) => {
                            return (
                                <div className={classes.rowHistory}>
                                    <div className={classes.groupInfo}>
                                        <div className={classes.groupInfoAvatar}>
                                            <img src={row?.user?.avatar} />
                                        </div>
                                        <div className={classes.groupInfoContent}>
                                            <div className={classes.groupInfoContentName}>
                                                {row?.user?.name}
                                            </div>
                                            <div className={classes.groupInfoContentContainer}>
                                                <img src={icons.iconQuote} width={16} height={16} />
                                                <div
                                                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(row?.reason) }}
                                                />
                                            </div>
                                            <ul className={classes.groupInfoContentAttachments}>
                                                {
                                                    row?.attachments?.map((att) => {
                                                        const typeFile =
                                                            checkTypeFile(att && att?.name ? att?.name : '');
                                                        return (
                                                            <li
                                                                className={classes.divFile}
                                                                onClick={() => handlePreviewFile(att?.id, typeFile, id)}
                                                            >
                                                                <div
                                                                    style={{
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        paddingTop: '5px',
                                                                        cursor: 'pointer'
                                                                    }}
                                                                >
                                                                    <div style={{ wordBreak: 'break-word' }}>
                                                                        {att?.name ?? ''}
                                                                    </div>
                                                                    {att?.protected &&
                                                                        <div><LockIcon style={{ width: '18px' }}></LockIcon></div>
                                                                    }
                                                                </div>
                                                            </li>
                                                        );
                                                    })
                                                }
                                            </ul>
                                        </div>
                                    </div>
                                    <div className={classes.groupInfoContentDate}>
                                        {row?.action_date ? convertDateStringToLocal(row?.action_date) : ''}
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <></>
                    )}
                </>
            }
            {!isLoading && dataShow?.length <= 0 && (
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        width: '100%',
                        height: 200,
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
                        height: 200,
                        alignItems: 'center',
                    }}
                >
                    <CircularProgress />
                </Box>
            )}
        </Box>
    );
};

export default TableHistory;
