import CollapseDetail from '@newCommon/CollapseDetail'
import React from 'react'
import useStyles from './styles';
import { Box, Grid, Typography } from '@material-ui/core';
import { convertDateStringToLocal, formatDotVN } from '@constants/shared';

function OtherInfo({ dataSource }) {
    const classes = useStyles();
    return (
        <div className={classes.root}>
            {
                dataSource?.type?.code == 'task' ? (
                    <>
                        {
                            dataSource?.project_id?.code || dataSource?.project_id?.name ? (
                                <CollapseDetail defaultShow={true} title='Giao việc theo dự án'>
                                    <Grid className={classes.gridContainer} container>
                                        <Grid item xs={12} md={12}>
                                            <Box className={classes.containerItem}>
                                                <Typography className={classes.titleItem}>
                                                    Dự án
                                                </Typography>
                                                <Typography classNames={classes.valueItem}>
                                                    {dataSource?.project_id?.code} - {dataSource?.project_id?.name}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </CollapseDetail>
                            ) : <></>
                        }
                        {
                            dataSource?.author_department_id?.code || dataSource?.create_uid?.name ? (
                                <CollapseDetail defaultShow={true} title='Giao việc hộ'>
                                    <Grid className={classes.gridContainer} container>
                                        <Grid item xs={12} md={6}>
                                            <Box className={classes.containerItem}>
                                                <Typography className={classes.titleItem}>
                                                    Phòng ban chủ trì:
                                                </Typography>
                                                <Typography classNames={classes.valueItem}>
                                                    {`[${dataSource?.author_department_id?.code}] ${dataSource?.author_department_id?.name}`}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <Box className={classes.containerItem}>
                                                <Typography className={classes.titleItem}>
                                                    Người chủ trì:
                                                </Typography>
                                                <Typography classNames={classes.valueItem}>
                                                    {dataSource &&
                                                        dataSource?.create_uid &&
                                                        dataSource?.create_uid?.name}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </CollapseDetail>
                            ) : <></>
                        }
                        {
                            dataSource?.bas_from_date ? (
                                <CollapseDetail defaultShow={true} title='Giao việc theo kế hoạch'>
                                    <Grid className={classes.gridContainer} container>
                                        <Grid item xs={12} md={12}>
                                            <Box className={classes.containerItem}>
                                                <Typography className={classes.titleItem}>
                                                    Nngày bắt đầu công việc
                                                </Typography>
                                                <Typography classNames={classes.valueItem}>
                                                    {dataSource?.bas_from_date ?
                                                        convertDateStringToLocal(dataSource?.bas_from_date) :
                                                        ''}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </CollapseDetail>
                            ) : <></>
                        }
                    </>
                ) : dataSource?.type?.code == 'cms' ? (
                    <>
                        {
                            dataSource?.create_uid?.user_department_id?.name ?
                                <CollapseDetail defaultShow={true} title='Trình hộ'>
                                    <Grid className={classes.gridContainer} container>
                                        <Grid item xs={12} md={6}>
                                            <Box className={classes.containerItem}>
                                                <Typography className={classes.titleItem}>
                                                    Phòng ban chủ trì:
                                                </Typography>
                                                <Typography classNames={classes.valueItem}>
                                                    {dataSource &&
                                                        dataSource?.create_uid?.user_department_id &&
                                                        dataSource?.create_uid?.user_department_id?.name}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <Box className={classes.containerItem}>
                                                <Typography className={classes.titleItem}>
                                                    Người chủ trì:
                                                </Typography>
                                                <Typography classNames={classes.valueItem}>
                                                    {dataSource &&
                                                        dataSource?.create_uid &&
                                                        dataSource?.create_uid?.name}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </CollapseDetail>
                                : <></>
                        }
                        {/* <CollapseDetail defaultShow={true} title='Trình vượt cấp'>
                <Grid className={classes.gridContainer} container>
                    <Grid item xs={12} md={12}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>
                                Lý do vượt cấp
                            </Typography>
                            <Typography classNames={classes.valueItem}>
                                chưa biết
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
            </CollapseDetail> */}
                        {
                            dataSource?.fund_lines?.length > 0 && (
                                <CollapseDetail defaultShow={true} title='Bổ sung ngân sách'>
                                    <Grid className={classes.gridContainer} container>
                                        <Grid item xs={12} md={6}>
                                            <Box className={classes.containerItem}>
                                                <Typography className={classes.titleItem}>
                                                    Lí do trình ngân sách
                                                </Typography>
                                                <Typography classNames={classes.valueItem}>
                                                    {dataSource?.fund_reason_id?.name}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                        <Grid item xs={12} md={6}>
                                            <Box className={classes.containerItem}>
                                                <Typography className={classes.titleItem}>
                                                    Nội dung
                                                </Typography>
                                                <Typography classNames={classes.valueItem}>
                                                    {dataSource?.short_name}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                    {
                                        dataSource?.fund_lines?.map(item => <Grid className={classes.gridContainer} container spacing={2}>
                                            <Grid item xs={12} md={12}>
                                                <Box className={classes.containerItem}>
                                                    <p style={{ fontWeight: 600 }}>Chi tiết ngân sách</p>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <Box className={classes.containerItem}>
                                                    <Typography className={classes.titleItem}>
                                                        Đơn vị nhận ngân sách
                                                    </Typography>
                                                    <Typography classNames={classes.valueItem}>
                                                        {item?.fund_center_id?.name}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <Box className={classes.containerItem}>
                                                    <Typography className={classes.titleItem}>
                                                        Nhóm phí
                                                    </Typography>
                                                    <Typography classNames={classes.valueItem}>
                                                        {item?.commitment_group_id?.name}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <Box className={classes.containerItem}>
                                                    <Typography className={classes.titleItem}>
                                                        Nguồn
                                                    </Typography>
                                                    <Typography classNames={classes.valueItem}>
                                                        {item?.excluded ? 'Ngoài ngân sách' : 'Trong ngân sách'}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <Box className={classes.containerItem}>
                                                    <Typography className={classes.titleItem}>
                                                        Đơn vị chịu chi phí
                                                    </Typography>
                                                    <Typography classNames={classes.valueItem}>
                                                        {item?.fund_id?.name}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <Box className={classes.containerItem}>
                                                    <Typography className={classes.titleItem}>
                                                        Giá trị ngân sách
                                                    </Typography>
                                                    <Typography classNames={classes.valueItem}>
                                                        {formatDotVN(item?.amount_fund)}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <Box className={classes.containerItem}>
                                                    <Typography className={classes.titleItem}>
                                                        Tạm ứng
                                                    </Typography>
                                                    <Typography classNames={classes.valueItem}>
                                                        {formatDotVN(item?.amount_advance)}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <Box className={classes.containerItem}>
                                                    <Typography className={classes.titleItem}>
                                                        Giá trị ngân sách đã duyệt
                                                    </Typography>
                                                    <Typography classNames={classes.valueItem}>
                                                        {formatDotVN(item?.amount_related_fund)}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <Box className={classes.containerItem}>
                                                    <Typography className={classes.titleItem}>
                                                        Giá trị tạm ứng đã duyệt
                                                    </Typography>
                                                    <Typography classNames={classes.valueItem}>
                                                        {formatDotVN(item?.amount_related_advance)}
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                        </Grid>
                                        )}
                                    <div className={classes.totalBudget} style={{
                                        marginTop: 16
                                    }}>
                                        <p className={classes.totalBudgetTitle}>Tổng giá trị ngân sách</p>
                                        <p className={classes.totalBudgetValue}>{formatDotVN(dataSource?.total_fund_exclude)}</p>
                                    </div>
                                    <div className={classes.totalBudget} style={{
                                        marginBottom: 16,
                                        paddingBottom: 6,
                                        borderBottom: '1px solid #E3E3E3'
                                    }}>
                                        <p className={classes.totalBudgetTitle}>Tổng giá trị Ngoài ngân sách</p>
                                        <p className={classes.totalBudgetValue}>{formatDotVN(dataSource?.total_fund_exclude)}</p>
                                    </div>
                                    <div className={classes.totalBudget}>
                                        <p className={classes.totalBudgetTitle}>Tổng giá trị cần chi</p>
                                        <p className={classes.totalBudgetFinalValue}>{formatDotVN(dataSource?.total_fund)}</p>
                                    </div>
                                    <div className={classes.totalBudget}>
                                        <p className={classes.totalBudgetTitle}>Giá trị tạm ứng</p>
                                        <p className={classes.totalBudgetFinalValue}>{formatDotVN(dataSource?.total_fund_advance)}</p>
                                    </div>
                                </CollapseDetail>
                            )
                        }
                    </>
                ) : <></>
            }
        </div>
    )
}

export default OtherInfo