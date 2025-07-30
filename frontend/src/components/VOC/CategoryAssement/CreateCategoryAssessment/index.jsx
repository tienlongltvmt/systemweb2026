import React, { useEffect, useRef, useState } from 'react';
import { Box, FormHelperText, Typography } from '@material-ui/core';
import useStyles from './styles';
import CustomizedDialogs from '@commons/CustomizedDialogs';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { useForm } from 'react-hook-form';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import TextFieldDefault from '@commons/TextFieldDefault';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import PreiodSelection from '@components/VOC/GroupAssessment/CreateGroupAssessment/PreiodSelection';
import { commonApi } from '@services/apis/common';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataListDescription, convertDataListSelection } from '@constants/shared';
import * as _ from 'lodash';
import { toastFail, toastSuccess } from '@commons/utils';
import AutoSelect from '@commons/AutoSelect';
import { useTranslation } from 'react-i18next';

const CreateCategoryAssessment = (props) => {
    const { openDialog, closeDialog } = props;
    const classes = useStyles();
    const {
        formState: { errors },
        control,
        handleSubmit,
        setValue,
        clearErrors,
    } = useForm({
        resolver: yupResolver(validate),
    });
    const { t } = useTranslation();
    const userInfo = getUserInfoAruze();
    const [dataOptionCategoryType, setDataOptionCategoryType] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [dataOptionDepartment, setDataOptionDepartment] = useState([]);
    const [searchDepartment, setSearchDepartment] = useState({
        isSuccess: false,
        data: [],
    });
    const [dataSubmit, setDataSubmit] = useState({
        name: '',
        category_type: null,
        period_id: null,
        org_department_ids: [],
        org_level: null,
        active_month: '',
    });

    const onClickSave = (value) => {
        if (isLoading) return;
        const data = {
            ...value,
            category_type: value?.category_type?.id ?? undefined,
            period_id: value?.period_id?.id ?? undefined,
            org_department_ids: value?.org_department_ids?.map((i) => +i?.id) ?? [],
            org_level: value?.org_level ? +value?.org_level : undefined,
            active_month: value?.active_month ? +value?.active_month : undefined,
        };
        onCreate(data);
    };
    const onCreate = async (data) => {
        const payload = {
            data: {
                login: userInfo.login,
                params: {
                    data,
                },
            },
            key: 'voc.ass_category',
            method: 'create_assessment_category',
        };
        setIsLoading(true);
        const response = await commonApi(payload);

        if (response?.data?.result?.RESULT === 'SUCCESS') {
            toastSuccess(response?.data?.result?.MESSAGE ?? t('tao_moi_lop_danh_gia_thanh_cong'));
            closeDialog(true);
            setIsLoading(false);
        } else {
            toastFail(response?.data?.result?.MESSAGE ?? t('tao_moi_lop_danh_gia_that_bai'));
            setIsLoading(false);
        }
    };
    const handleChangeValue = (name, value) => {
        let data = {};
        data = {
            ...dataSubmit,
            [name]: value,
        };
        setDataSubmit(data);
        setValue(name, value);
        clearErrors(name);
    };

    const onChangeSearch = (params) => {
        if (!_.isEmpty(params)) {
            getDepartment(params);
        }
        if (_.isEmpty(params)) {
            setSearchDepartment({
                isSuccess: false,
                data: [],
            });
        }
    };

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

    const optionDepartment =
        searchDepartment.isSuccess && searchDepartment.data
            ? searchDepartment.data
            : dataOptionDepartment;
    const isErrorDepartment = _.get(errors, `org_department_ids`, '');
    return (
        <CustomizedDialogs
            open={openDialog}
            closeDialog={closeDialog}
            title={t('tao_moi_lop_danh_gia')}
            content={
                <form
                    autoComplete="off"
                    role="presentation"
                    onSubmit={handleSubmit && handleSubmit(onClickSave)}
                    onKeyPress={(e) => {
                        if (e.key === 'Enter') e.preventDefault();
                    }}
                >
                    <Box
                        width={576}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 20,
                        }}
                    >
                        <Box>
                            <TextFieldDefault
                                name="name"
                                error={_.get(errors, `name`, '')}
                                control={control}
                                title={t('ten_lop_danh_gia')}
                                placeholder={t('ten_lop_danh_gia')}
                                value={dataSubmit.name}
                                require
                                handleOnChange={handleChangeValue}
                            />
                        </Box>
                        <Box>
                            <SelectFieldSearch
                                name={`category_type`}
                                error={_.get(errors, `category_type`, '')}
                                control={control}
                                label={t('loai_lop_danh_gia')}
                                placeholder={t('loai_lop_danh_gia')}
                                value={dataSubmit.category_type}
                                dataOption={dataOptionCategoryType}
                                handleChange={(val) => handleChangeValue('category_type', val)}
                                require
                                styles={showError(errors, 'category_type')}
                            />
                        </Box>
                        <Box>
                            <PreiodSelection
                                value={dataSubmit.period_id}
                                handleChangeValue={handleChangeValue}
                                control={control}
                                errors={_.get(errors, `period_id`, '')}
                                state={['new', 'setting', 'in_progess']}
                            />
                        </Box>
                        <Box>
                            <div
                                style={{ display: 'flex', flexDirection: 'column', width: '100%' }}
                            >
                                <Typography className={classes.titleField}>
                                    {t('don_vi')}{' '}
                                    <span className={classes.requireText}>&nbsp;*</span>
                                </Typography>
                                <AutoSelect
                                    dataOption={optionDepartment}
                                    listSelected={dataSubmit?.org_department_ids ?? []}
                                    setListSelected={(val) =>
                                        handleChangeValue('org_department_ids', val)
                                    }
                                    placeholder={t('chon_don_vi')}
                                    handleChangeSearch={_.debounce(onChangeSearch, 700)}
                                    error={Boolean(isErrorDepartment)}
                                />
                            </div>
                            {isErrorDepartment && (
                                <FormHelperText className={classes.textErrorForm}>
                                    {t(isErrorDepartment?.message) ?? t('chon_don_vi')}
                                </FormHelperText>
                            )}
                        </Box>
                        <Box>
                            <TextFieldDefault
                                name={`org_level`}
                                error={_.get(errors, `org_level`, '')}
                                control={control}
                                title={t('cap_don_vi')}
                                placeholder={t('cap_don_vi')}
                                value={dataSubmit.org_level}
                                handleOnChange={handleChangeValue}
                                require
                                isTel={true}
                                type="number"
                            />
                        </Box>
                        <Box>
                            <TextFieldDefault
                                name="active_month"
                                error={_.get(errors, `active_month`, '')}
                                control={control}
                                title={t('so_thang_hoat_dong')}
                                placeholder={t('so_thang_hoat_dong')}
                                value={dataSubmit.active_month}
                                require
                                handleOnChange={handleChangeValue}
                                isTel={true}
                                type="number"
                            />
                        </Box>
                    </Box>
                </form>
            }
            action={
                <Box display="flex" justifyContent="flex-end" padding={' 0 12px 12px 12px'}>
                    <ButtonContainer
                        onClick={() => closeDialog()}
                        style={{
                            backgroundColor: '#D6D6D6',
                            width: 80,
                            color: '#343434',
                            fontWeight: 500,
                            fontSize: '14px',
                            height: 36,
                        }}
                        title={t('huy')}
                    ></ButtonContainer>
                    <ButtonContainer
                        style={{
                            backgroundColor: '#007FFF',
                            width: 80,
                            color: '#343434',
                            fontWeight: 500,
                            fontSize: '14px',
                            marginLeft: 8,
                            height: 36,
                        }}
                        title={t('luu')}
                        onClick={!isLoading && handleSubmit(onClickSave)}
                        isLoading={isLoading}
                    ></ButtonContainer>
                </Box>
            }
        />
    );
};

export default CreateCategoryAssessment;
