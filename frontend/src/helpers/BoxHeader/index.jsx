import React, { useEffect, useMemo } from 'react';
import {
    Box,
    Button,
    Grid,
    ListItem,
    ListItemText,
    FormControl,
    Popover,
    List,
} from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import Select from '@material-ui/core/Select';
import MenuItem from '@material-ui/core/MenuItem';
import bagIcon from '@assets/icon/bagIcon.svg';
import BoxColor from '../BoxColor';
import clsx from 'clsx';
import { dataTime } from '@constants/utils';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import folderBoldIcon from '@assets/icon/folderBoldIcon.svg';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useLocation } from 'react-router';
import {icons} from '@assets/index';
import { toastFail } from '@commons/utils';

function BoxHeader(props) {
    const classes = useStyles();
    const {
        eleType,
        eleTitle,
        eleLeft,
        eleRight,
        defaultValueSelect,
        onClick,
        isActiveTitle,
        dataOptions,
        onCLickLink,
        fontCustomer,
        headerCenter,
        noPaddingHorizontal,
        getValueRangeDate,
        styleBox,
        flex,
        hasAction,
        noBlockHeader,
        eleActionLeft,
    } = props;
    const [valueSelect, setValueSelect] = React.useState(defaultValueSelect || 'current_week');
    const handleChange = (event) => {
        setValueSelect(event.target.value);
        if (event) {
            getValueRangeDate(event);
        }
    };

    // Popover
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [dataTemplate, setDataTemplate] = React.useState([]);
    const userInfo = getUserInfoAruze();

    const handleClickPopover = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClosePopover = () => {
        setAnchorEl(null);
    };

    const handleClickClone = async (item) => {
        const result = await onCLickLink(item);
        if (result) {
            handleClosePopover();
        }
    };

    const location = useLocation();
    const getType = (type) => {
        switch (type) {
            case PATH_ROUTE.newCreateProfile:
                return 'cms';
            case PATH_ROUTE.createBusiness:
                return 'task';
            case PATH_ROUTE.createServices:
                return 'service_desk';
            case PATH_ROUTE.createSubrequest:
                return 'task';

            default:
                return '';
        }
    };
    useEffect(() => {
        const type = getType(
            location?.pathname.split('/')[2] === 'create-sub-request'
                ? PATH_ROUTE.createSubrequest
                : location?.pathname
        );
        if (type) {
            const payload = {
                data: {
                    login: userInfo?.login,
                    params: {
                        // limit:20,
                        // page:1,
                        type,
                    },
                },
                key: 'request.template',
                method: 'get_list',
            };
            commonApi(payload)
                .then((response) => {
                    const { data = {} } = response;
                    const { result = {} } = data;
                    const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                    if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                        const dataOptions = _.isEmpty(DATA?.records)
                            ? []
                            : DATA?.records.map((temp) => {
                                  const newTemp = {
                                      id: temp.request_id,
                                      text: temp.name,
                                      icon: folderBoldIcon,
                                  };
                                  return newTemp;
                              });
                        setDataTemplate(dataOptions);
                    } else {
                        toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi lấy dữ liệu phòng ban');
                    }
                })
                .catch((error) => {
                    toastFail(
                        error?.result?.MESSAGE
                            ? error.result.MESSAGE
                            : 'Đã có lỗi xảy ra khi lấy dữ liệu phòng ban'
                    );
                    console.log(error, '<<<------error');
                });
        }
    }, []);

    const open = Boolean(anchorEl);
    const id = open ? 'simple-popover' : undefined;
    return (
        <Box className={classes.rootBox} style={styleBox} flex={1}>
            <Grid
                container
                className={clsx({
                    [classes.blockHeader]: !noBlockHeader,
                    [classes.blockHeaderNoPadding]: noPaddingHorizontal,
                    [classes.blockHeaderCenter]: headerCenter,
                })}
            >
                {headerCenter ? (
                    <Box width={'100%'}>
                        <Box display='flex' alignItems='center'>
                            <Box className={classes.workAmount}>
                                <Box className={classes.blockLeft}>
                                    <img src={bagIcon} alt='' />
                                </Box>
                                <Box className={classes.blockRight}>
                                    <Box className={classes.normalText}>Số lượng công việc</Box>
                                    <BoxColor
                                        valueRight={35}
                                        valueLeft={'20%'}
                                        fontCustomer={24}
                                        valueType='Up'
                                    />
                                </Box>
                            </Box>
                        </Box>
                        {/* <Box className={classes.treeLine}>
                                <Box className={classes.treeLaf} >
                                </Box>
                                <Box display='flex' flexDirection='row'>
                                    <Box width={'50%'}>
                                        <Box width={'50%'} borderTop={'1px solid #CCCCCC'}
                                            style={{float: 'right'}}></Box>
                                        <Box className={classes.treeLaf}></Box>
                                    </Box>
                                    <Box width={'50%'}>
                                        <Box width={'50%'} borderTop={'1px solid #CCCCCC'}></Box>
                                        <Box className={classes.treeLaf}></Box>
                                    </Box>
                                </Box>
                            </Box> */}
                    </Box>
                ) : (
                    <Grid container style={{ justifyContent: flex }}>
                        {eleTitle && (
                            <Grid item xs={8} md={8} className={classes.headerLeftText}>
                                <Box
                                    className={clsx(classes.title, {
                                        [classes.titleActive]: isActiveTitle,
                                    })}
                                    fontSize={fontCustomer || 16}
                                >
                                    {eleTitle}
                                </Box>
                                {hasAction && <Box>{eleRight}</Box>}
                            </Grid>
                        )}
                        <Grid item xs={eleTitle ? 4 : 8} md={eleTitle ? 4 : 8}>
                            {eleType && eleType === 'text' && (
                                <Box className={classes.headerRightText}>{eleLeft}</Box>
                            )}
                            {eleType && eleType === 'comboPercentage' && (
                                <Box className={classes.headerRight}>{eleLeft}</Box>
                            )}
                            {eleType && eleType === 'select' && (
                                <Box className={classes.headerRight}>
                                    <Select
                                        labelId='demo-customized-select-label'
                                        id='demo-customized-select'
                                        value={valueSelect}
                                        onChange={handleChange}
                                        disableUnderline
                                    >
                                        <MenuItem value={'current_week'}>Tuần này</MenuItem>
                                        <MenuItem value={'last_week'}>Tuần trước</MenuItem>
                                        <MenuItem value={'current_month'}>Tháng này</MenuItem>
                                        <MenuItem value={'last_month'}>Tháng trước</MenuItem>
                                        <MenuItem value={'current_quarter'}>Quý này</MenuItem>
                                        <MenuItem value={'last_quarter'}>Quý trước</MenuItem>
                                        <MenuItem value={'first_six_month'}>
                                            6 Tháng đầu năm
                                        </MenuItem>
                                        <MenuItem value={'last_six_month'}>
                                            6 Tháng cuối năm
                                        </MenuItem>
                                        <MenuItem value={'year'}>Cả năm</MenuItem>
                                    </Select>
                                </Box>
                            )}
                            {eleType && eleType === 'link' && (
                                <Box className={classes.linkHelper} onClick={onClick}>
                                    {eleLeft}
                                </Box>
                            )}
                            {eleType && eleType === 'linkPopOver' && (
                                <Box className={classes.linkPopOver}>
                                    <Box className={classes.boxLinkHelper}>
                                        <Box
                                            className={classes.linkHelper}
                                            onClick={handleClickPopover}
                                            aria-describedby={id}
                                        >
                                            {eleLeft}
                                        </Box>
                                        {hasAction && <Box marginLeft={2}>{eleActionLeft}</Box>}
                                    </Box>
                                    <Popover
                                        id={id}
                                        open={open}
                                        anchorEl={anchorEl}
                                        onClose={handleClosePopover}
                                        anchorOrigin={{
                                            vertical: 'bottom',
                                            horizontal: 'right',
                                        }}
                                        transformOrigin={{
                                            vertical: 'top',
                                            horizontal: 'right',
                                        }}
                                        PaperProps={{
                                            style: {
                                                borderTopLeftRadius: 16,
                                                borderTopRightRadius: 16,
                                                borderBottomLeftRadius: 16,
                                                borderBottomRightRadius: 16,
                                            }
                                        }}
                                    >
                                        <List className={classes.listItem} >
                                             <Box style={{
                                                fontSize:20,
                                                fontWeight: 600,
                                                color: '#151515',
                                                marginBottom: 12
                                             }}>
                                                Danh sách biểu mẫu
                                            </Box>

                                            {_.isEmpty(dataTemplate) ? (
                                                <Box className={classes.iconPopover}>
                                                    Không có dữ liệu
                                                </Box>
                                            ) : (
                                                dataTemplate.map((item, index) => {
                                                    const labelId = `checkbox-list-label-${item}`;
                                                    return (
                                                        <ListItem
                                                            key={index}
                                                            role={undefined}
                                                            dense
                                                            button
                                                            onClick={() => handleClickClone(item)}
                                                            className={classes.item}
                                                            style={{
                                                                padding: '12px 0',
                                                                gap: '12px'
                                                            }}
                                                        >
                                                            <Box className={classes.iconPopoverIcon}>
                                                                <img
                                                                    className={classes.iconFilter}
                                                                    src={icons?.fileText}
                                                                />
                                                            </Box>
                                                            <ListItemText
                                                                className={classes.listText }
                                                                id={labelId}
                                                                primary={`${item?.text}`}
                                                                style={{margin: 0}}
                                                            />
                                                        </ListItem>
                                                    );
                                                })
                                            )}
                                        </List>
                                    </Popover>
                                </Box>
                            )}
                        </Grid>
                    </Grid>
                )}
            </Grid>
        </Box>
    );
}
export default compose(memo)(BoxHeader);
