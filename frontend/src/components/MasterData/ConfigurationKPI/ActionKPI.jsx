import icons from '@assets/icon';
import { Box, Grid, FormHelperText, Typography, CircularProgress } from '@material-ui/core';
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import useStyles from './styles';
import { LoadingHelper } from '@helpers/index';
import Button from '@newCommon/Button';
import CustomizedDialogs from '@commons/CustomizedDialogs';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { TextFieldDefault } from '@helpers/index';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import TextareaAutosizeCustom from '@commons/TextFieldArea';
import CustomizedCheckedLabel from '@commons/Checked/CustomizedCheckedLabel';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import { axiosBodyToAPI } from '@services/axiosServices';
import { convertDataList } from '@constants/shared';
import { API_END_POINT } from '@services/types/apiEndPoint';
import { toastFail, toastSuccess } from '@commons/utils';
import CommonDialog from '@newCommon/Dialog';
import InputSearchComponent from '@commons/InputSearchComponent';
import * as _ from 'lodash';
import { RangeDateCustomize } from '@commons/RangeDateSelect';

const validate = Yup.object().shape({
    kpiCode: Yup.string()
    .typeError('Nhập mã chủ đề')
    .required('Nhập mã chủ đề'),
    kpiName: Yup.string()
    .typeError('Nhập tên chủ đề')
    .required('Nhập tên chủ đề'),
    groupFunction: Yup.object()
    .typeError('Chọn nhóm chức năng')
    .required('Chọn nhóm chức năng')
});

const ActionKPI = (props) => {
    const { kpiUomDataList, kpiCategoryDataList, onChangeSearch, isSearching } = props;
    const classes = useStyles();

    const [openCreate, setOpenCreate] = React.useState(false);

    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    // open Create new
    const openDialog = () => {
        setOpenCreate(true);
    };

    // close create new
    const closeDialog = () => {
        setOpenCreate(false);
    };

    // init form
    const initForm = () => ({
        kpi_category: '',
        kpi_code: '',
        kpi_name: '',
        kpi_unit: '',
        effectiveDate: [],
    });

    // state form
    const [form, setForm] = useState(initForm);
    const updateForm = (key, value) => {
        setForm(prev => ({ ...prev, [key]: value }));
    };

    return (
        <Box style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 20, paddingBottom:20 }}>
            <Box style={{ display: 'flex', gap: 5, alignItems: 'center'}}>
                <Typography style={{ fontSize: 20, color: '#151515', fontWeight: 600 }}>Danh mục KPI</Typography>
            </Box>
            <Box>
                <Button
                    size='small'
                    width={124}
                    height={44}
                    backgroundColor={'#005FAF'}
                    onClick={openDialog}
                >
                    <p className={classes.textSearchButton}>Thêm mới</p>
                </Button>
            </Box>
            <CommonDialog
                open={openCreate}
                onClose={closeDialog}
                title=''
                maxWidth={'lg'}
                nameDialog='Thêm mới KPI'
                primaryButton={{
                    width: '118px',
                    height: '44px',
                    text: 'Lưu',
                    variant: 'fill',
                    disabled: false
                }}
                secondaryButton={{
                    width: '118px',
                    height: '44px',
                    text: 'Hủy',
                    variant: 'outline',
                    disabled: false
                }}
            >
                <Box className={classes.dialogContainer}>
                    <Grid className={classes.gridContainer}>
                        <Grid item xs={12} sm={6} md={6} lg={4}>
                            <SelectFieldSearch
                                require
                                name='kpi_category'
                                control={control}
                                label={'Nhóm KPI'}
                                placeholder={'Chọn nhóm KPI'}
                                error={_.get(errors, 'kpi_category', '')}
                                value={form.kpi_category}
                                setValue={(val) => updateForm('kpi_category', val)}
                                dataOption={kpiCategoryDataList}
                                onChangeSearch={_.debounce(onChangeSearch, 700)}
                                isSearching={isSearching}
                                labelMarginBottom={12}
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
                                value={form.kpi_code}
                                setValue={(val) => updateForm('kpi_code', val)}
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
                                value={form.kpi_name}
                                setValue={(val) => updateForm('kpi_name', val)}
                            />
                        </Grid>
                    </Grid>
                    <Grid className={classes.gridContainer}>
                        <Grid item xs={12} sm={6} md={6} lg={4}>
                            <SelectFieldSearch
                                require
                                name='kpi_unit'
                                control={control}
                                label={'Đơn vị tính'}
                                placeholder={'Chọn đơn vị tính'}
                                error={_.get(errors, 'kpi_unit', '')}
                                value={form.kpi_unit}
                                setValue={(val) => updateForm('kpi_unit', val)}
                                dataOption={kpiUomDataList}
                                onChangeSearch={_.debounce(onChangeSearch, 700)}
                                isSearching={isSearching}
                                labelMarginBottom={12}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={6} lg={8}>
                            <Box>
                                <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>{'Hiệu lực'}</Typography>
                                <RangeDateCustomize
                                    value={form.effectiveDate}
                                    onChange={(val) => updateForm('effectiveDate', val)}
                                    placeHolder={'dd/mm/yyyy - dd/mm/yyyy'}
                                />
                            </Box>
                        </Grid>
                    </Grid>
                </Box>
            </CommonDialog>
        </Box>
    );
};

export default ActionKPI;