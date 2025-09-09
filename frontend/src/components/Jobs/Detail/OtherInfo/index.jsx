import CollapseDetail from '@newCommon/CollapseDetail'
import React from 'react'
import useStyles from './styles';
import { Box, Grid, Typography } from '@material-ui/core';

function OtherInfo({ dataSource }) {
    const classes = useStyles();
    return (
        <div className={classes.root}>
            <CollapseDetail defaultShow={true} title='Trình hộ'>
                <Grid className={classes.gridContainer} container>
                    <Grid item xs={12} md={6}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>
                                Phòng ban chủ trì:
                            </Typography>
                            <Typography classNames={classes.valueItem}>
                                {dataSource &&
                                    dataSource?.partner_department_id &&
                                    dataSource?.partner_department_id?.name}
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
                                    dataSource?.s_user_id &&
                                    dataSource?.s_user_id?.name}
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
            </CollapseDetail>
            <CollapseDetail defaultShow={true} title='Trình vượt cấp'>
                <Grid className={classes.gridContainer} container>
                    <Grid item xs={12} md={12}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>
                                Lý do vượt cấp:
                            </Typography>
                            <Typography classNames={classes.valueItem}>
                                chưa biết
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
            </CollapseDetail>
            <CollapseDetail defaultShow={true} title='Bổ sung ngân sách'>
                <Grid className={classes.gridContainer} container>
                    <Grid item xs={12} md={6}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>
                                Lí do:
                            </Typography>
                            <Typography classNames={classes.valueItem}>
                                Chưa biết
                            </Typography>
                        </Box>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>
                                Nội dung:
                            </Typography>
                            <Typography classNames={classes.valueItem}>
                                Chưa biết
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
            </CollapseDetail>
            <CollapseDetail defaultShow={true} title='Tạm ứng'>
                <Grid className={classes.gridContainer} container>
                    <Grid item xs={12} md={4}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>
                                Đơn vị nhận Ngân sách:
                            </Typography>
                            <Typography classNames={classes.valueItem}>
                                Chưa biết
                            </Typography>
                        </Box>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>
                                Nhóm phí:
                            </Typography>
                            <Typography classNames={classes.valueItem}>
                                Chưa biết
                            </Typography>
                        </Box>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>
                                Đơn vị chịu chi phí:
                            </Typography>
                            <Typography classNames={classes.valueItem}>
                                Chưa biết
                            </Typography>
                        </Box>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>
                                Giá trị ngân sách (đ):
                            </Typography>
                            <Typography classNames={classes.valueItem}>
                                Chưa biết
                            </Typography>
                        </Box>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>
                                Giá trị tạm ứng:
                            </Typography>
                            <Typography classNames={classes.valueItem}>
                                Chưa biết
                            </Typography>
                        </Box>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>
                                Giá trị còn lại:
                            </Typography>
                            <Typography classNames={classes.valueItem}>
                                Chưa biết
                            </Typography>
                        </Box>
                    </Grid>
                </Grid>
            </CollapseDetail>
            <div className={classes.totalBudget}>
                <p className={classes.totalBudgetTitle}>Tổng giá trị ngân sách</p>
                <p className={classes.totalBudgetValue}>0đ</p>
            </div>
        </div>
    )
}

export default OtherInfo