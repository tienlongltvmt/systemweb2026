import { Box, MenuItem, Popover, Typography } from '@material-ui/core';
import * as React from 'react';
import clsx from 'clsx';
import arrowRightIcon from '@assets/icon/arrowRightIcon.svg';
import iconLeader from '@assets/icon/iconLeader.svg';
import iconMember from '@assets/icon/iconMember.svg';
import iconDate from '@assets/icon/iconDate.svg';
import iconPM from '@assets/icon/iconPM.svg';
import iconCategory from '@assets/icon/iconCategory.svg';
import iconChart from '@assets/icon/iconChart.svg';
import iconComplete from '@assets/icon/iconComplete.svg';
import iconNoComplete from '@assets/icon/iconNoComplete.svg';
import iconDueDate from '@assets/icon/iconDueDate.svg';
import iconEmergency from '@assets/icon/iconEmergency.svg';
import iconWarning from '@assets/icon/iconWarning.svg';
import iconProgess from '@assets/icon/iconProgess.svg';
import useStyles from './styles';
import { withStyles, makeStyles } from '@material-ui/core/styles';
import Tooltip from '@material-ui/core/Tooltip';

const useStylesToolTip = makeStyles((theme) => ({
    arrow: {
        color: theme.palette.common.black,
    },
    tooltip: {
        backgroundColor: theme.palette.common.white,
    },
}));
function ToolTipCustom(props) {
    const classes = useStylesToolTip();

    return <Tooltip arrow classes={classes} {...props} />;
}
function ProcessDetailProject(props) {
    const {
        width, value, textLeft, textRight, isCustom, dataItem,
        titleBox
    } = props;
    const classes = useStyles();
    return (
        <div className={classes.processContainer} style={{ width: '100%' }}>
            
            <Box style={{width: '100%'}}>
                <div
                    className={classes.processInside}

                    style={{ width: `${dataItem?.value}%` }}>
                </div>
                <Box className={classes.boxCustom}>
                    <Box className={classes.titleBox}>
                        {titleBox}
                    </Box>
                    <Box className={classes.listItem}>
                        <Box className={classes.item}>
                            <Box className={classes.groupIcon}>
                                <ToolTipCustom title = 'Tổng hạng mục'>
                                    <Box>
                                        <img src={iconCategory} className={classes.iconLeft} alt="" />
                                    </Box>
                                </ToolTipCustom>
                                <Box className={classes.groupRight}>
                                    {dataItem?.member}
                                </Box>
                            </Box>
                        </Box>
                        <Box className={classes.item}>
                            <Box className={classes.groupIcon}>
                                <ToolTipCustom title = 'Tổng CV thực hiện'>
                                    <Box>
                                        <img src={iconChart}  className={classes.iconLeft} alt="" />
                                    </Box>
                                </ToolTipCustom>
                                <Box className={classes.groupRight}>
                                    {dataItem?.chart}
                                </Box>
                            </Box>
                        </Box>
                        <Box className={classes.item}>
                            <Box className={classes.groupIcon}>
                                <ToolTipCustom title = 'Tiến độ dự án'>
                                    <Box>
                                        <img src={iconProgess}  className={classes.iconLeft} alt="" />
                                    </Box>
                                </ToolTipCustom>
                                <Box className={classes.groupRight}>
                                    {dataItem?.process}
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                    {/* *** */}
                    <Box className={classes.listItemSecond}>
                        <Box className={classes.item}>
                            <Box className={classes.groupIcon}>
                                <ToolTipCustom title = 'CV chưa hoàn thành'>
                                    <Box>
                                        <img src={iconNoComplete} className={classes.iconLeft} alt="" />
                                    </Box>
                                </ToolTipCustom>
                                <Box className={classes.groupRight}>
                                    {dataItem?.noComplete}
                                </Box>
                            </Box>
                        </Box>
                        <Box className={classes.item}>
                            <Box className={classes.groupIcon}>
                                <ToolTipCustom title = 'CV quá hàn'>
                                    <Box>
                                        <img src={iconDueDate}  className={classes.iconLeft} alt="" />
                                    </Box>
                                </ToolTipCustom>
                                <Box className={classes.groupRight}>
                                    {dataItem?.dueDate}
                                </Box>
                            </Box>
                        </Box>
                        <Box className={classes.item}>
                            <Box className={classes.groupIcon}>
                                <ToolTipCustom title = 'CV hoàn thành'>
                                    <Box>
                                        <img src={iconComplete}  className={classes.iconLeft} alt="" />
                                    </Box>
                                </ToolTipCustom>
                                <Box className={classes.groupRight}>
                                    {dataItem?.complete}
                                </Box>
                            </Box>
                        </Box>
                        <Box className={classes.item}>
                            <Box className={classes.groupIcon}>
                                <ToolTipCustom title = 'CV khẩn'>
                                    <Box>
                                        <img src={iconEmergency}  className={classes.iconLeft} alt="" />
                                    </Box>
                                </ToolTipCustom>
                                <Box className={classes.groupRight}>
                                    {dataItem?.emergency}
                                </Box>
                            </Box>
                        </Box>
                        <Box className={classes.item}>
                            <Box className={classes.groupIcon}>
                                <ToolTipCustom title = 'CV quan trọng'>
                                    <Box>
                                        <img src={iconWarning}  className={classes.iconLeft} alt="" />
                                    </Box>
                                </ToolTipCustom>
                                <Box className={classes.groupRight}>
                                    {dataItem?.waning}
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                </Box>
                

            </Box>
           

        </div>
    );
}

export default ProcessDetailProject;
