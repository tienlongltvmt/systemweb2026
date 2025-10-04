import CustomizedTable from "@commons/CustomizedTable";
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from "@commons/PageComponent";
import { getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import React, { useEffect, useState } from 'react';
import { commonApi } from "@services/apis/common";
import { Box, Grid, Typography } from "@material-ui/core";
import useStyles from "./styles";
import { useParams } from "react-router";
import { getAvatarUrl } from "@constants/shared";
import TableCellIcon from "@helpers/TableCellIcon";

const DetailSummaryRating = props => {
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    const classes = useStyles();
    //Table
    const [dataSource, setDataSource] = useState([]);
    //Paging
    const [dataLoadMore, setDataLoadMore] = useState([]);
    const heightTable = 'calc(100vh - 250px)';
    const {id} = useParams();
    /////////////// Table//////////////////////////////////////////

    const columns =
        [
            {
                id: 1,
                title: 'Người đánh giá',
                key: 'user',
                minWidth: 150,
                render: (row) => {
                    return (
                        <>
                            <TableCellIcon hiddenTooltip={true} isAvatarCell contentCell={row.employee_id.name} iconCell={row.employee_id.avatar ? getAvatarUrl(row.employee_id) : null} />
                        </>
                    );
                },
            },
            {
                id: 4,
                title: 'Loại phiếu',
                key: 'groupType',
                minWidth: 150,
                render: (row) => {
                    return (
                        <Box>{row?.level ? row?.level?.string : ''}</Box>
                    );
                },
            },
            {
                id: 5,
                title: 'Điểm chất lượng',
                key: 'category',
                minWidth: 150,
                render: (row) => {
                    return (
                        <Box align='right'>{row?.score_quality ? row?.score_quality : ''}</Box>
                    );
                },
            },
            {
                id: 6,
                title: 'Điểm tốc độ',
                key: 'status',
                minWidth: 150,
                render: (row) => {
                    return (
                        <Box align='right'>{row?.score_performance ? row?.score_performance : ''}</Box>
                    );
                },
            },
            {
                id: 7,
                title: 'Điểm thái độ',
                key: 'status',
                minWidth: 150,
                render: (row) => {
                    return (
                        <Box align='right'>{row?.score_attitude ? row?.score_attitude : ''}</Box>
                    );
                },
            },
            {
                id: 8,
                title: 'Dịch vụ nội bộ yêu thích',
                key: 'status',
                minWidth: 250,
                render: (row) => {
                    return (
                        <Box>{row?.good_request_type_ids?.length > 0 ? row?.good_request_type_ids?.map(val => val.name).join("; ") : []}</Box>
                    );
                },
            },
            {
                id: 9,
                title: 'Dịch vụ nội bộ không yêu thích',
                key: 'status',
                minWidth: 250,
                render: (row) => {
                    return (
                        <Box>{row?.bad_request_type_ids?.length > 0 ? row?.bad_request_type_ids?.map(val => val.name).join("; ") : []}</Box>
                    );
                },
            },
            {
                id: 10,
                title: 'Lý do/ kiến nghị khác',
                key: 'status',
                minWidth: 250,
                render: (row) => {
                    const handleClick = (id) => {
                        setDataLoadMore([...dataLoadMore, id]);
                    }
                    return (
                    <>
                        <div style={{ width: '300px' }}>
                            <span>{row?.comment && row.comment.slice(0, 100)}</span>
                            {!dataLoadMore.includes(row.id) && String(row?.comment) && row?.comment?.length > 100 ?
                                <span style={{ color:'#4da6ff', fontWeight: 600 }} onClick={() => handleClick(row.id)}> Xem Thêm</span> : <span>{row.comment && row.comment.slice(100, row?.string?.length)}</span>
                            }
                        </div>
                    </>
                    );
                },
            },
        ];  
    useEffect(() => {
        setLoading(true)
        const param = {
            data:{
                login: userInfo?.login,
                id: +id,
                params: {} 
            },    
            key:"voc.assessment.hdr",
            method:"get_detail_assessment_hdr",
        }
        commonApi(param).then((res)=>{
            const { data = {} } = res
            const { result = {} } = data
            const { DATA  } = result
            if(res.status === 200 && result.RESULT === 'SUCCESS'){
                setDataSource(DATA)
            }
        }).finally(()=>{
            setLoading(false)
        })
    }, [])
    /////////////////////////////////////////////////////////////////////
    return (
        <>
            <PageComponent>
                <Box bgcolor="#FFFFFF" borderRadius="10px" py={1} px={2} mb={2} mt={2}>
                    <Typography className={classes.titleHead}>Chi tiết kết quả đánh giá</Typography>
                    <Grid container spacing={1} style={{ paddingTop: '5px' }}>
                            <Grid item md={12} xs={12}> 
                                <Box display={'flex'} height={'30px'}>
                                    <Typography className={classes.styleText} style={{ flexBasis: '180px' }}>Kỳ đánh giá:</Typography>
                                    <Typography style={{ fontWeight: 400, fontSize: 16, flexBasis: '50%' }}>{dataSource?.period_id?.name || false}</Typography>
                                </Box>
                                <Box display={'flex'} height={'30px'}>
                                    <Typography className={classes.styleText} style={{ flexBasis: '180px' }}>Đơn vị đánh giá:</Typography>
                                    <Typography style={{ fontWeight: 400, fontSize: 16, flexBasis: '50%' }}>{dataSource?.response_department_id?.name || false}</Typography>
                                </Box>
                                <Box display={'flex'} height={'30px'}>
                                    <Typography className={classes.styleText} style={{ flexBasis: '180px' }}>Đơn vị được đánh giá:</Typography>
                                    <Typography style={{ fontWeight: 400, fontSize: 16, flexBasis: '50%' }}>{dataSource?.target_department_id?.name || false}</Typography>
                                </Box>
                            </Grid>
                    </Grid>
                   
                </Box>
                <CustomizedTable
                    columns={columns}
                    isLoading={loading}
                    dataSource={dataSource?.details || []}
                    isHasCheckbox={false}
                    height={heightTable}
                />
            </PageComponent>
        </>
    )
}

export default DetailSummaryRating;