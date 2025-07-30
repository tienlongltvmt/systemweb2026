import AutoSelect from '@commons/AutoSelect';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import TextFieldDefault from '@commons/TextFieldDefault';
import PreiodSelection from '@components/VOC/GroupAssessment/CreateGroupAssessment/PreiodSelection';
import { convertDataListSelection, convertDataListDescription } from '@constants/shared';
import { Box, FormHelperText, Grid, Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useStyles from './styles';
import * as _ from 'lodash'

const InfoDetailEdit = (props) => {
    const { dataEdit, errors, control, handleChangeValue } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const { t } = useTranslation();
    const [dataOptionCategoryType, setDataOptionCategoryType] = useState([]);
    const [dataOptionDepartment, setDataOptionDepartment] = useState([]);
    const [searchDepartment, setSearchDepartment] = useState({
        isSuccess: false,
        data: [],
    });

    const getCategoryType = async () => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: { field: 'category_type' },
            },
            key: 'voc.ass_category',
            method: 'get_selection_field_info',
        };

        const response = await commonApi(payload);
        if (response?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataListSelection(response?.data?.result?.DATA);
            setDataOptionCategoryType(data);
        } else {
            setDataOptionCategoryType([]);
        }
    };
    const getDepartment = async (keyword) => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: { filter_conditions: { key_word: keyword ?? '' } },
            },
            key: 'hr.department',
            method: 'get_list',
        };
        const response = await commonApi(payload);
        if (response?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataListDescription(response?.data?.result?.DATA.records);
            if (keyword) {
                setSearchDepartment({
                    isSuccess: true,
                    data,
                });
            } else {
                setDataOptionDepartment(data ?? []);
            }
        } else {
            setDataOptionDepartment([]);
        }
    };

    useEffect(() => {
        getDepartment();
        getCategoryType();
    }, []);

    const onChangeSearch = (params) => {
        if(!_.isEmpty(params)){
            getDepartment(params)
        }
        if(_.isEmpty(params)){
            setSearchDepartment({
                isSuccess: false,
                data: [],
            });
        }
    };

    const optionDepartment =
        searchDepartment.isSuccess && searchDepartment.data
            ? searchDepartment.data
            : dataOptionDepartment;
    const showError = (errors, name) => {
        return {
            control: (provided) => ({
                ...provided,
                minHeight: 36,
                borderRadius: 10,
                borderColor: _.get(errors, name, '') ? '#F64E60' : '#D8D8D8 !important',
                boxShadow: 'none !important',
                cursor: 'pointer',
                '&:hover': {
                    border: '1px solid #D8D8D8',
                },
            }),
        };
    };
    const isErrorDepartment = _.get(errors, `org_department_ids`, '');

    return (
        <Box>
            <Grid container spacing={1}>
                <Grid item md={6} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Box style={{ fontWeight: 500, flexBasis: '60%', maxWidth: '400px' }}>
                            <TextFieldDefault
                                name="name"
                                error={_.get(errors, `name`, '')}
                                control={control}
                                title={t('ten_lop_danh_gia')}
                                placeholder={t('ten_lop_danh_gia')}
                                value={dataEdit?.name}
                                require
                                handleOnChange={handleChangeValue}
                            />
                        </Box>
                    </Box>
                </Grid>
                <Grid item md={6} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Box style={{ fontWeight: 500, flexBasis: '60%', maxWidth: '400px' }}>
                            <SelectFieldSearch
                                name={`category_type`}
                                error={_.get(errors, `category_type`, '')}
                                control={control}
                                label={t('loai_lop_danh_gia')}
                                placeholder={t('loai_lop_danh_gia')}
                                value={dataEdit?.category_type}
                                dataOption={dataOptionCategoryType}
                                handleChange={(val) => handleChangeValue('category_type', val)}
                                // onChangeSearch={_.debounce(onChangeSearch, 700)}
                                require
                                styles={showError(errors, 'category_type')}
                            />
                        </Box>
                    </Box>
                </Grid>
                <Grid item md={6} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Box style={{ fontWeight: 500, flexBasis: '60%', maxWidth: '400px' }}>
                            <PreiodSelection
                                value={dataEdit?.period_id}
                                handleChangeValue={handleChangeValue}
                                control={control}
                                errors={_.get(errors, `period_id`, '')}
                                state={['new', 'setting', 'in_progess']}
                            />
                        </Box>
                    </Box>
                </Grid>
                <Grid item md={6} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Box style={{ fontWeight: 500, flexBasis: '60%', maxWidth: '400px' }}>
                            <TextFieldDefault
                                name={`org_level`}
                                error={_.get(errors, `org_level`, '')}
                                control={control}
                                title={t('cap_don_vi')}
                                placeholder={t('cap_don_vi')}
                                value={dataEdit?.org_level}
                                handleOnChange={handleChangeValue}
                                require
                                isTel={true}
                                type="number"
                            />
                        </Box>
                    </Box>
                </Grid>
                <Grid item md={6} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Box style={{ fontWeight: 500, flexBasis: '60%', maxWidth: '400px' }}>
                            <div
                                style={{ display: 'flex', flexDirection: 'column', width: '100%' }}
                            >
                                <Typography className={classes.titleField}>
                                    {t('don_vi')}{' '}
                                    <span className={classes.requireText}>&nbsp;*</span>
                                </Typography>
                                <AutoSelect
                                    dataOption={optionDepartment}
                                    listSelected={dataEdit?.org_department_ids ?? []}
                                    setListSelected={(val) =>
                                        handleChangeValue('org_department_ids', val)
                                    }
                                    placeholder={t('chon_don_vi')}
                                    handleChangeSearch={_.debounce(onChangeSearch, 700)}
                                />
                            </div>
                            {isErrorDepartment && (
                                <FormHelperText className={classes.textErrorForm}>
                                    {t(isErrorDepartment?.message) ?? t('chon_don_vi')}
                                </FormHelperText>
                            )}
                        </Box>
                    </Box>
                </Grid>
                <Grid item md={6} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Box style={{ fontWeight: 500, flexBasis: '60%', maxWidth: '400px' }}>
                            <TextFieldDefault
                                name={`active_month`}
                                error={_.get(errors, `active_month`, '')}
                                control={control}
                                title={t('so_thang_hoat_dong')}
                                placeholder={t('so_thang_hoat_dong')}
                                value={dataEdit?.active_month}
                                handleOnChange={handleChangeValue}
                                require
                                isTel={true}
                                type="number"
                            />
                        </Box>
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
};

export default InfoDetailEdit;
