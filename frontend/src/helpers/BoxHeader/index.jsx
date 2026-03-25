import React, { useEffect, useMemo, useRef } from 'react';
import {
    Box,
    Button,
    Grid,
    ListItem,
    ListItemText,
    FormControl,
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
    const [isOpen, setIsOpen] = React.useState(false);
    const [dataTemplate, setDataTemplate] = React.useState([]);
    const userInfo = getUserInfoAruze();
    const popoverRef = useRef(null);

    const handleClickPopover = (event) => {
        event.stopPropagation();
        setIsOpen(!isOpen);
    };
    const handleClosePopover = () => {
        setIsOpen(false);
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
                                  const rid = temp?.request_id;
                                  const ridNum = Number(rid);
                                  const resolvedId =
                                      rid != null &&
                                      rid !== '' &&
                                      !Number.isNaN(ridNum) &&
                                      ridNum > 0
                                          ? rid
                                          : temp?.id ?? rid;
                                  const newTemp = {
                                      id: resolvedId,
                                      request_id: resolvedId,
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

    // Đóng popover khi click bên ngoài
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (popoverRef.current && !popoverRef.current.contains(event.target)) {
                handleClosePopover();
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    return (
        <Box className={`root-box ${classes.rootBox}`} style={styleBox}>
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
                                <Box className={classes.linkPopOver} ref={popoverRef}>
                                    <Box className={classes.boxLinkHelper}>
                                        <Box
                                            className={classes.linkHelper}
                                            onClick={handleClickPopover}
                                        >
                                            {eleLeft}
                                        </Box>
                                        {hasAction && <Box marginLeft={2}>{eleActionLeft}</Box>}
                                    </Box>
                                    {isOpen && (
                                        <Box className={classes.popoverContainer}>
                                            <Box style={{
                                                fontSize: 20,
                                                fontWeight: 600,
                                                color: '#151515',
                                                padding: '20px 20px 0'
                                            }}>
                                                Danh sách biểu mẫu
                                            </Box>

                                            <List className={classes.listItem}>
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
                                                                    className={classes.listText}
                                                                    id={labelId}
                                                                    primary={`${item?.text}`}
                                                                    style={{ margin: 0 }}
                                                                />
                                                            </ListItem>
                                                        );
                                                    })
                                                )}
                                            </List>
                                        </Box>
                                    )}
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
