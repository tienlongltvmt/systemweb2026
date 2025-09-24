import React, { useEffect, useState } from 'react';
import { Box, Typography, Grid } from '@material-ui/core';
import CommonDialog from '@newCommon/Dialog';
import Button from '@newCommon/Button';
import AutoSelect from '@commons/AutoSelect';
import { toastFail } from '@commons/utils';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataListDescription } from '@constants/shared';
import { commonApi } from '@services/apis/common';
import { useTranslation } from 'react-i18next';
import * as _ from 'lodash';
import clsx from 'clsx';
import useStyles from './styles';
import { formatDataValueToId } from '@constants/shared';

const ExportExcelDialog = (props) => {
    const { openDialog, closeDialog, handExportExcel } = props;
    const userInfo = getUserInfoAruze();
    const {t} = useTranslation();
    const classes = useStyles();
    const [selectedValue, setSelectedValue] = useState([]);

    const [listAttributes, setListAttributes] = useState([]);

    const [searchAttributes, setSearchAttributes] = useState({
        data: [],
        isSuccess: false,
    });

    const handleAction = () => {
        setSelectedValue([]);
        closeDialog();
        handExportExcel({ attributes: selectedValue?.length > 0 ? selectedValue.map((i) => Number(i.id)) : [] });
    };

    // flexible attribute values
    const handleAttributes = (value, item, options) => {
        const valueIds = formatDataValueToId(value.filter((i) => i.id !== 0));
        const dataIds = formatDataValueToId(options);
        const isEqual = _.isEqual(valueIds,dataIds);

        if(item?.id === 0 && !isEqual){
            return setSelectedValue(options);
        }

        if(item?.id === 0 && isEqual){
            return setSelectedValue([]);
        }

        setSelectedValue(value);
    };

    useEffect(() => {
        getListAttributes();
    }, []);

    const getListAttributes = () => {
        const data = {
            data: {
                login: userInfo?.login,
                params: {
                    limit: 20,
                    page: 1,
                    sort: 'create_date desc',
                    filter_conditions: {},
                },
            },
            key: 'bas.attribute',
            method: 'get_list',
        };
        commonApi(data)
            .then((response) => {
                const { result = {} } = response?.data;
                const { DATA = {}, RESULT = '', MESSAGE = '' } = result;
                const { records = [] } = DATA;
                if (RESULT === 'SUCCESS') {
                    setListAttributes(convertDataListDescription(records));
                } else {
                    toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi lấy danh sách thuộc tính');
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : 'Đã có lỗi xảy ra khi lấy danh sách thuộc tính');
                console.error(error);
            });
    };

    const onChangeSearch = (keyword) => {
        if (!_.isEmpty(keyword)) {
            const data = {
                data: {
                    login: userInfo?.login,
                    params: {
                        limit: 20,
                        page: 1,
                        sort: 'create_date desc',
                        filter_conditions: {
                            keyword: keyword,
                        },
                    },
                },
                key: 'bas.attribute',
                method: 'get_list',
            };
            commonApi(data)
                .then((response) => {
                    const { result = {} } = response?.data;
                    const { DATA = {}, RESULT = '', MESSAGE = '' } = result;
                    const { records = [] } = DATA;
                    if (RESULT === 'SUCCESS') {
                        setSearchAttributes((att) => {
                            return {
                                ...att,
                                data: convertDataListDescription(records),
                                isSuccess: true,
                            };
                        });
                    } else {
                        toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi lấy danh sách thuộc tính');
                    }
                })
                .catch((error) => {
                    toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : 'Đã có lỗi xảy ra khi lấy danh sách thuộc tính');
                    console.error(error);
                });
        }
        if (_.isEmpty(keyword)) {
            setSearchAttributes((att) => {
                return {
                    ...att,
                    data: [],
                    isSuccess: false,
                };
            });
        }
    };
    const handleClose = () => {
        closeDialog();
        setSelectedValue([]);
    };

    const dataOption = searchAttributes.data?.length > 0 && searchAttributes.isSuccess ? searchAttributes.data : listAttributes;
    return (
        <CommonDialog
            open={openDialog}
            onClose={handleClose}
            title=''
            maxWidth={'md'}
            nameDialog={'Xuất file'}
            paddingTitle={'24px'}
            appendDialogContentStyle={classes.overFlowVisible}
            appendPaperStyle={classes.overFlowVisible}
        >

            <Box className={classes.dialogContainer}>
                <Grid className={classes.gridContainer}>
                    <Grid item xs={12} sm={12} md={12} lg={12}>
                        <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>{'Thuộc tính'}</Typography>
                        <AutoSelect
                            dataOption={dataOption}
                            listSelected={selectedValue}
                            setListSelected={(value, item, options) => handleAttributes(value, item, options)}
                            placeholder={'Chọn thuộc tính'}
                            handleChangeSearch={_.debounce(onChangeSearch, 700)}
                            ListboxProps={
                                {
                                    style:{
                                        maxHeight: '300px',
                                    }
                                }
                            }
                        />
                    </Grid>
                </Grid>

                {/* Button */}
                <Grid className={clsx(classes.buttonContainer, classes.paddingButton)}>
                    <Button size='small'
                            variant='outline'
                            width={118}
                            height={44}
                            onClick={handleClose}
                    >
                        <p className={classes.textSearchButton}>Hủy</p>
                    </Button>
                    <Box>
                        <Button
                            size='small'
                            width={118}
                            height={44}
                            onClick={handleAction}
                        >
                            <p className={classes.textSearchButton}>Đồng ý</p>
                        </Button>
                    </Box>
                </Grid>
            </Box>
        </CommonDialog>
    );
};

export default ExportExcelDialog;
