import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import CustomizedDialogs from '@commons/CustomizedDialogs';
import ButtonContainer from '@commons/Button/ButtonContainer';
import AutoSelect from '@commons/AutoSelect';
import { toastFail } from '@commons/utils';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataListDescription } from '@constants/shared';
import { commonApi } from '@services/apis/common';
import { useTranslation } from 'react-i18next';

const ExportExcelDialog = (props) => {
    const { openDialog, closeDialog, handExportExcel } = props;
    const userInfo = getUserInfoAruze();
    const {t} = useTranslation();
    const [selectedValue, setSelectedValue] = useState([]);

    const [listAttributes, setListAttributes] = useState([]);

    const [searchAttributes, setSearchAttributes] = useState({
        data: [],
        isSuccess: false,
    });

    const handleAction = () => {
        setSelectedValue([])
        closeDialog();
        handExportExcel({ attributes: selectedValue?.length > 0 ? selectedValue.map((i) => Number(i.id)) : [] });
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
        setSelectedValue([])
    }

    const dataOption = searchAttributes.data?.length > 0 && searchAttributes.isSuccess ? searchAttributes.data : listAttributes;
    return (
        <CustomizedDialogs
            open={openDialog}
            closeDialog={closeDialog}
            title={t('xuat_file_excel')}
            content={
                <Box style={{ width: 400, height: 200 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                        <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>{t('thuoc_tinh')}</Typography>
                        <AutoSelect
                            dataOption={dataOption ?? []}
                            listSelected={selectedValue}
                            setListSelected={setSelectedValue}
                            placeholder={t('chon_thuoc_tinh')}
                            handleChangeSearch={_.debounce(onChangeSearch, 700)}
                            ListboxProps={
                                {
                                    style:{
                                        maxHeight: '150px',
                                    }
                                }
                            }
                        />
                    </div>
                </Box>
            }
            action={
                <Box display="flex" justifyContent="flex-end" padding={' 0 12px 12px 12px'}>
                    <ButtonContainer
                        onClick={handleClose}
                        style={{ backgroundColor: '#D6D6D6', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px', height: 36 }}
                        title={t('huy_bo')}
                    ></ButtonContainer>
                    <ButtonContainer
                        onClick={handleAction}
                        style={{
                            backgroundColor: '#007FFF',
                            width: 86,
                            color: '#343434',
                            fontWeight: 500,
                            fontSize: '14px',
                            marginLeft: 8,
                            height: 36,
                        }}
                        title={t('xuat_file')}
                    ></ButtonContainer>
                </Box>
            }
        />
    );
};

export default ExportExcelDialog;
