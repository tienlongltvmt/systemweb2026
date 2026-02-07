import { FORM_MODE } from './formMode';
import { Box, Grid, Typography } from '@material-ui/core';
import React, { useState, useEffect } from 'react';
import useStyles from './styles';
import { LoadingHelper } from '@helpers/index';
import Button from '@newCommon/Button';
import { TextFieldDefault, SelectFieldDefault } from '@helpers/index';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import CommonDialog from '@newCommon/Dialog';
import * as _ from 'lodash';
import clsx from 'clsx';
import { toastFail, toastSuccess } from '@commons/utils';
import { getUserInfoAruze } from '@commons/storage';
import dayjs from 'dayjs';
import { commonApi } from '@apis/common';
import { activeOptions } from './activeOptions';
import { typeKpiOptions } from './typeKpiOptions';
import { colors } from '@constants/colors';
import { checkValidateString } from '@constants/shared';

// init form
const initForm = () => ({
    kpi_category: null,
    kpi_code: '',
    kpi_name: '',
    kpi_unit: null,
    kpi_type: typeKpiOptions[0] || null,
    formula: '',
    frequency: '',
    ratio: '',
});

const validate = Yup.object().shape({
    kpi_category: Yup.object()
        .typeError('Chọn nhóm KPI')
        .required('Chọn nhóm KPI'),
    kpi_code: Yup.string()
        .trim('Nhập mã KPI')
        .typeError('Nhập mã KPI')
        .required('Nhập mã KPI')
        .max(50, 'Nhập mã KPI trong 50 kí tự')
        .test('manual','Chỉ cho phép nhập chữ cái và số',(text)=>{
            return !checkValidateString(text);
        }),
    kpi_name: Yup.string()
        .trim('Nhập tên KPI')
        .typeError('Nhập tên KPI')
        .required('Nhập tên KPI')
        .max(255, 'Nhập tên KPI trong 255 kí tự'),
    kpi_unit: Yup.object()
        .typeError('Chọn đơn vị tính')
        .required('Chọn đơn vị tính'),

    // formula: Yup.string()
    //     .trim()
    //     .required('Nhập cách đo lường'),

    kpi_type: Yup.object()
        .nullable()
        .typeError('Chọn loại KPI')
        .required('Chọn loại KPI'),

    frequency: Yup.string()
        .trim()
        .required('Nhập tần suất'),

    ratio: Yup.mixed()
        .when('kpi_category', {
            is: (kpi_category) => ['employee', 'management'].includes(kpi_category?.category_type),
            then: () => Yup.number()
                .transform((value, originalValue) => {
                    return originalValue === '' || originalValue === null ? undefined : Number(originalValue);
                })
                .typeError('Tỉ trọng mẫu phải là số')
                .required('Nhập tỉ trọng mẫu')
                .integer('Tỉ trọng mẫu phải là số nguyên')
                .max(100, 'Tỉ trọng mẫu không được lớn hơn 100'),
            otherwise: () => Yup.mixed().notRequired(),
        }),
});

const ActionKPI = (props) => {
    const {
        kpiUomDataList,
        kpiCategoryDataList,
        onChangeSearch,
        isSearching,
        setReloadCreate,
        openDialog,
        setOpenDialog,
        mode,
        setMode,
        editData,
        openCreateDialog,
        handlePopupOpenActive,
        handlePopupOpenUnActive,
        openActiveDialog,
        setOpenActiveDialog,
        isActive,
        selected,
    } = props;
    const userInfo = getUserInfoAruze();
    const classes = useStyles();

    const [isLoading, setIsLoading] = useState(false);

    const {
        formState: { errors },
        handleSubmit,
        control,
        reset,
        watch,
    } = useForm({
        defaultValues: initForm(),
        resolver: yupResolver(validate),
        mode: 'onChange',
    });

    // Lấy giá trị kpi_category được chọn
    const selectedKpiCategory = watch('kpi_category');
    // Lấy category_type từ object được chọn
    const categoryType = selectedKpiCategory?.category_type;
    // Hiển thị trường Tỉ trọng mẫu khi categoryType là 'employee' hoặc 'management'
    const showRatioField = ['employee', 'management'].includes(categoryType);

    useEffect(() => {
        if ((mode === FORM_MODE.EDIT || mode === FORM_MODE.VIEW) && editData) {
            reset({
            ...editData,
            kpi_type: typeKpiOptions?.find(o => o.value === editData.kpi_type) ?? null,
            });
        } else {
            reset(initForm());
        }
    }, [mode, editData, reset]);

    // close dialog
    const closeDialog = () => {
        setOpenDialog(false);
        reset(initForm());
    };

    // close active dialog
    const closeActiveDialog = () => {
        setOpenActiveDialog(false);
    };

    const handleAction = async (data) => {
        try {
            setIsLoading(true);

            const isCreate = mode === FORM_MODE.CREATE;
            const isEdit = mode === FORM_MODE.EDIT;

            const activeValue = data?.active?.value;
            const valid_from = isCreate ? dayjs().format('YYYY-MM-DD') : undefined;
            const valid_to = isCreate
                ? '9999-12-30'
                : !activeValue
                    ? dayjs().subtract(1, 'day').format('YYYY-MM-DD')
                    : undefined;
            const kpi_category_id = isCreate ? data?.kpi_category?.id : undefined;
            const kpi_code = isCreate ? data?.kpi_code : undefined;
            const kpi_unit_id = isCreate ? data?.kpi_unit?.id : undefined;
            const kpi_type = data?.kpi_type?.value || typeKpiOptions[0]?.value;
            const frequency = data?.frequency || '';
            const formula = data?.formula || '';
            const ratio = +data?.ratio || undefined;
            const payload = {
                data: {
                    login: userInfo?.login,
                    params: {
                        ...(isEdit && { id: editData?.id }),
                        data: {
                            ...(kpi_category_id && { kpi_category_id }),
                            ...(kpi_code && { kpi_code }),
                            kpi_name: data?.kpi_name,
                            ...(kpi_unit_id && { kpi_unit_id }),
                            ...(valid_from && { valid_from }),
                            ...(valid_to && { valid_to }),
                            ...(isEdit && { active: activeValue }),
                            formula,
                            frequency,
                            ratio,
                            kpi_type,
                        },
                    },
                },
                key: 'kpi.masterdata.kpi',
                method: isCreate ? 'create_kpi' : 'update_kpi',
            };

            const res = await commonApi(payload);
            if(res?.data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(
                    res?.data?.result?.MESSAGE?.[0] ||
                    (mode === FORM_MODE.CREATE
                        ? 'Tạo mới danh mục KPI thành công'
                        : 'Cập nhật danh mục KPI thành công')
                );
                setOpenDialog(false);
                setReloadCreate(true);
                if(isCreate){
                    reset(initForm());
                }
            }
        } catch (err) {
            toastFail(
                mode === FORM_MODE.CREATE
                    ? 'Đã có lỗi xảy ra khi tạo mới danh mục KPI'
                    : 'Đã có lỗi xảy ra khi cập nhật danh mục KPI'
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdateActive = async() => {
        try {
            setIsLoading(true);

            const valid_to = isActive
                ? '9999-12-30'
                : dayjs().subtract(1, 'day').format('YYYY-MM-DD');

            const payload = {
                data: {
                    login: userInfo?.login,
                    params: {
                        ids: selected ? selected : [],
                        active: isActive,
                        ...(valid_to && { valid_to }),
                    },
                },
                key: 'kpi.masterdata.kpi',
                method: 'batch_update_status',
            };

            const res = await commonApi(payload);
            if(res?.data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(
                    res?.data?.result?.MESSAGE?.[0] ||
                    (isActive
                        ? 'Mở hiệu lực KPI thành công'
                        : 'Hết hiệu lực KPI thành công')
                );
                setReloadCreate(true);
            }
        } catch (err) {
            toastFail(
                isActive
                    ? 'Đã có lỗi xảy ra khi mở hiệu lực KPI'
                    : 'Đã có lỗi xảy ra khi hết hệu lực KPI'
            );
        } finally {
            setOpenActiveDialog(false);
            setIsLoading(false);
        }
    };

    return (
        <Box style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 20, paddingBottom:20 }}>
            <Box style={{ display: 'flex', gap: 5, alignItems: 'center'}}>
                <Typography style={{ fontSize: 20, color: '#151515', fontWeight: 600 }}>Danh mục KPI</Typography>
                {
                    selected.length > 0 && <>
                        <Button
                            size='small'
                            variant='outline'
                            backgroundColor={'#515E71'}
                            textColor={colors.white}
                            onClick={handlePopupOpenUnActive}
                            width={124}
                            height={44}
                            style={{ borderColor: '#515E71'}}
                        >
                            <p className={classes.textSearchButton}>Hết hiệu lực</p>
                        </Button>

                        <Button
                            size='small'
                            width={124}
                            height={44}
                            backgroundColor={'#005FAF'}
                            onClick={handlePopupOpenActive}
                        >
                            <p className={classes.textSearchButton}>Mở hiệu lực</p>
                        </Button>
                    </>
                }
            </Box>
            <Box>
                <Button
                    size='small'
                    width={124}
                    height={44}
                    backgroundColor={'#005FAF'}
                    onClick={openCreateDialog}
                >
                    <p className={classes.textSearchButton}>Thêm mới</p>
                </Button>
            </Box>

            {/* Dialog create/update */}
            <CommonDialog
                open={openDialog}
                onClose={closeDialog}
                title=''
                maxWidth={'lg'}
                nameDialog={mode === FORM_MODE.CREATE ? 'Thêm mới KPI' : mode === FORM_MODE.EDIT ? 'Chỉnh sửa KPI' : ''}
                paddingTitle={'24px'}
                appendDialogContentStyle={classes.overFlowVisible}
                appendPaperStyle={classes.overFlowVisible}
            >
                <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />
                <form
                    autoComplete="off"
                    role="presentation"
                    onSubmit={handleSubmit && handleSubmit(handleAction)}
                    onKeyPress={(e) => {
                        if (e.key === 'Enter') e.preventDefault();
                    }}
                >
                    <Box className={classes.dialogContainer}>
                        {/* Line 1 */}
                        <Grid className={classes.gridContainer}>
                            {mode === FORM_MODE.CREATE ?
                                <>
                                    <Grid item xs={12} sm={6} md={6} lg={6}>
                                        <SelectFieldDefault
                                            require
                                            name='kpi_category'
                                            control={control}
                                            label={'Nhóm KPI'}
                                            placeholder={'Chọn nhóm KPI'}
                                            error={_.get(errors, 'kpi_category', '')}
                                            dataOption={kpiCategoryDataList}
                                            onChangeSearch={_.debounce(onChangeSearch, 700)}
                                            isSearching={isSearching}
                                            styles={{
                                                control: (base, state) => ({
                                                    ...base,
                                                    marginTop: 12,
                                                    borderRadius: 8,
                                                    minHeight: 40
                                                }),
                                            }}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6} md={6} lg={6}>
                                        <TextFieldDefault
                                            require
                                            requireSignal
                                            isNoLabel={false}
                                            title="Mã KPI"
                                            placeholder="Nhập mã KPI"
                                            control={control}
                                            name="kpi_code"
                                            error={_.get(errors, 'kpi_code', '')}
                                        />
                                    </Grid>
                                </>
                                :
                                <>
                                    <Grid item xs={12} sm={6} md={6} lg={4}>
                                        <SelectFieldDefault
                                            require
                                            name='kpi_category'
                                            control={control}
                                            label={'Nhóm KPI'}
                                            placeholder={'Chọn nhóm KPI'}
                                            error={_.get(errors, 'kpi_category', '')}
                                            dataOption={kpiCategoryDataList}
                                            onChangeSearch={_.debounce(onChangeSearch, 700)}
                                            isSearching={isSearching}
                                            isDisable={true}
                                            styles={{
                                                control: (base, state) => ({
                                                    ...base,
                                                    marginTop: 12,
                                                    borderRadius: 8,
                                                    minHeight: 40
                                                }),
                                            }}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6} md={6} lg={4}>
                                        <TextFieldDefault
                                            require
                                            requireSignal
                                            isNoLabel={false}
                                            title="Mã KPI"
                                            placeholder="Nhập mã KPI"
                                            control={control}
                                            name="kpi_code"
                                            error={_.get(errors, 'kpi_code', '')}
                                            disabled={true}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6} md={6} lg={4}>
                                        <TextFieldDefault
                                            require
                                            requireSignal
                                            isNoLabel={false}
                                            title="Tên KPI"
                                            placeholder="Nhập tên KPI"
                                            control={control}
                                            name="kpi_name"
                                            error={_.get(errors, 'kpi_name', '')}
                                            disabled={mode === FORM_MODE.VIEW}
                                        />
                                    </Grid>
                                </>
                            }
                        </Grid>

                        {/* Line 2 */}
                        <Grid className={classes.gridContainer}>
                            {mode === FORM_MODE.CREATE ?
                                <>
                                    <Grid item xs={12} sm={6} md={6} lg={6}>
                                        <TextFieldDefault
                                            require
                                            requireSignal
                                            isNoLabel={false}
                                            title="Tên KPI"
                                            placeholder="Nhập tên KPI"
                                            control={control}
                                            name="kpi_name"
                                            error={_.get(errors, 'kpi_name', '')}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6} md={6} lg={6}>
                                        <SelectFieldDefault
                                            require
                                            name='kpi_unit'
                                            control={control}
                                            label={'Đơn vị tính'}
                                            placeholder={'Chọn đơn vị tính'}
                                            error={_.get(errors, 'kpi_unit', '')}
                                            dataOption={kpiUomDataList}
                                            onChangeSearch={_.debounce(onChangeSearch, 700)}
                                            isSearching={isSearching}
                                            styles={{
                                                control: (base, state) => ({
                                                    ...base,
                                                    marginTop: 12,
                                                    borderRadius: 8,
                                                    minHeight: 40
                                                }),
                                            }}
                                        />
                                    </Grid>
                                </>
                                :
                                <>
                                    <Grid item xs={12} sm={6} md={6} lg={6}>
                                        <SelectFieldDefault
                                            require
                                            name='kpi_unit'
                                            control={control}
                                            label={'Đơn vị tính'}
                                            placeholder={'Chọn đơn vị tính'}
                                            error={_.get(errors, 'kpi_unit', '')}
                                            dataOption={kpiUomDataList}
                                            onChangeSearch={_.debounce(onChangeSearch, 700)}
                                            isSearching={isSearching}
                                            styles={{
                                                control: (base, state) => ({
                                                    ...base,
                                                    marginTop: 12,
                                                    borderRadius: 8,
                                                    minHeight: 40
                                                }),
                                            }}
                                            isDisable={true}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6} md={6} lg={6}>
                                        <SelectFieldDefault
                                            name='active'
                                            error=''
                                            control={control}
                                            label={'Trạng thái'}
                                            dataOption={activeOptions}
                                            hideClearIndicator
                                            isDisable={mode === FORM_MODE.VIEW}
                                            styles={{
                                                control: (base, state) => ({
                                                    ...base,
                                                    marginTop: 12,
                                                    borderRadius: 8,
                                                    minHeight: 40
                                                }),
                                            }}
                                        />
                                    </Grid>
                                </>
                            }
                        </Grid>

                        {/* Line 3 */}
                        <Grid className={classes.gridContainer}>
                            {mode === FORM_MODE.CREATE ?
                                <>
                                    <Grid item xs={12} sm={6} md={6} lg={6}>
                                        <TextFieldDefault
                                            isNoLabel={false}
                                            title="Cách đo lường"
                                            placeholder="Nhập cách đo lường"
                                            control={control}
                                            name="formula"
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6} md={6} lg={6}>
                                        <SelectFieldDefault
                                            require
                                            name='kpi_type'
                                            error=''
                                            control={control}
                                            label={'Loại KPI'}
                                            dataOption={typeKpiOptions}
                                            hideClearIndicator
                                            styles={{
                                                control: (base, state) => ({
                                                    ...base,
                                                    marginTop: 12,
                                                    borderRadius: 8,
                                                    minHeight: 40
                                                }),
                                            }}
                                        />
                                    </Grid>
                                </>
                                :
                                <>
                                    <Grid item xs={12} sm={6} md={6} lg={6}>
                                        <TextFieldDefault
                                            isNoLabel={false}
                                            title="Cách đo lường"
                                            placeholder="Nhập cách đo lường"
                                            control={control}
                                            name="formula"
                                            error={_.get(errors, 'formula', '')}
                                            disabled={mode === FORM_MODE.VIEW}
                                        />
                                    </Grid>

                                    <Grid item xs={12} sm={6} md={6} lg={6}>
                                        <SelectFieldDefault
                                            require
                                            name='kpi_type'
                                            error=''
                                            control={control}
                                            label={'Loại KPI'}
                                            dataOption={typeKpiOptions}
                                            hideClearIndicator
                                            isDisable={mode === FORM_MODE.VIEW}
                                            styles={{
                                                control: (base, state) => ({
                                                    ...base,
                                                    marginTop: 12,
                                                    borderRadius: 8,
                                                    minHeight: 40
                                                }),
                                            }}
                                        />
                                    </Grid>
                                </>
                            }
                        </Grid>


                        {/* Line 4 */}
                        <Grid className={classes.gridContainer}>
                            {mode === FORM_MODE.CREATE ?
                                <>
                                    <Grid item xs={12} sm={6} md={6} lg={6}>
                                        <TextFieldDefault
                                            require
                                            requireSignal
                                            isNoLabel={false}
                                            title="Tần suất"
                                            placeholder="Nhập tần suất"
                                            control={control}
                                            name="frequency"
                                            error={_.get(errors, 'frequency', '')}
                                        />
                                    </Grid>

                                    {showRatioField && (
                                        <Grid item xs={12} sm={6} md={6} lg={6}>
                                            <TextFieldDefault
                                                require
                                                requireSignal
                                                isNoLabel={false}
                                                title="Tỉ trọng mẫu"
                                                placeholder="Nhập tỉ trọng"
                                                control={control}
                                                name="ratio"
                                                error={_.get(errors, 'ratio', '')}
                                                onKeyPress={(e) => {
                                                    if (!/[0-9]/.test(e.key)) {
                                                        e.preventDefault();
                                                    }
                                                }}
                                            />
                                        </Grid>
                                    )}
                                </>
                                :
                                <>
                                    <Grid item xs={12} sm={6} md={6} lg={6}>
                                        <TextFieldDefault
                                            require
                                            requireSignal
                                            isNoLabel={false}
                                            title="Tần suất"
                                            placeholder="Nhập tần suất"
                                            control={control}
                                            name="frequency"
                                            error={_.get(errors, 'frequency', '')}
                                            disabled={mode === FORM_MODE.VIEW}
                                        />
                                    </Grid>

                                    {showRatioField && (
                                        <Grid item xs={12} sm={6} md={6} lg={6}>
                                            <TextFieldDefault
                                                require
                                                requireSignal
                                                isNoLabel={false}
                                                title="Tỉ trọng mẫu"
                                                placeholder="Nhập tỉ trọng"
                                                control={control}
                                                name="ratio"
                                                error={_.get(errors, 'ratio', '')}
                                                disabled={mode === FORM_MODE.VIEW}
                                                onKeyPress={(e) => {
                                                    if (!/[0-9]/.test(e.key)) {
                                                        e.preventDefault();
                                                    }
                                                }}
                                            />
                                        </Grid>
                                    )}
                                </>
                            }
                        </Grid>

                        {/* Button */}
                        {mode === FORM_MODE.VIEW ? (
                        <Grid className={clsx(classes.buttonContainer, classes.paddingButton)}>
                            <Button
                                size='small'
                                variant='outline'
                                width={118}
                                height={44}
                                onClick={closeDialog}
                            >
                                <p className={classes.textSearchButton}>Hủy</p>
                            </Button>
                            <Button
                                size='small'
                                width={118}
                                height={44}
                                onClick={() => setMode(FORM_MODE.EDIT)}
                            >
                                <p className={classes.textSearchButton}>Chỉnh sửa</p>
                            </Button>
                        </Grid>
                        ) : (
                        <Grid className={clsx(classes.buttonContainer, classes.paddingButton)}>
                            <Button size='small'
                                    variant='outline'
                                    width={118}
                                    height={44}
                                    onClick={closeDialog}
                            >
                                <p className={classes.textSearchButton}>Hủy</p>
                            </Button>
                            <Box>
                                <Button
                                    size='small'
                                    width={118}
                                    height={44}
                                    type={'submit'}
                                >
                                    <p className={classes.textSearchButton}>
                                        {mode === FORM_MODE.CREATE ? 'Lưu' : 'Cập nhật'}
                                    </p>
                                </Button>
                            </Box>
                        </Grid>
                        )}
                    </Box>
                </form>
            </CommonDialog>


            {/* Dialog active/inactive */}
            <CommonDialog
                open={openActiveDialog}
                onClose={closeActiveDialog}
                title=''
                maxWidth={'md'}
                nameDialog={isActive ? 'Mở hiệu lực' : 'Hết hiệu lực'}
                paddingTitle={'24px'}
                primaryButton={{
                    text: 'Đồng ý',
                    variant: 'fill',
                    onClick: handleUpdateActive,
                    disabled: false
                }}
                secondaryButton={{
                    text: 'Hủy',
                    variant: 'outline',
                    onClick: closeActiveDialog,
                    disabled: false
                }}
            >
                <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />
                <div className={classes.warning}>
                    <Typography className={classes.warningText}>
                        {'Bạn có thực sự muốn ' + (isActive ? 'mở hiệu lực' : 'hết hiệu lực') + ' những KPI này không?'}
                    </Typography>
                </div>
            </CommonDialog>
        </Box>
    );
};

export default ActionKPI;