import SelectFieldSearch from '@commons/SelectFieldSearch';
import TextareaAutosizeCustom from '@commons/TextFieldArea';
import TextFieldDefault from '@commons/TextFieldDefault';
import { toastFail, toastSuccess } from '@commons/utils';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid } from '@material-ui/core';
import { t } from 'i18next';
import { get } from 'lodash';
import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router';
import { modifySystemOwner } from '../service';
import useStyles from './styles';
import validate from './validate';
import CustomizedDialogs from '@commons/CustomizedDialogs';
import ButtonContainer from '@commons/Button/ButtonContainer';
import SelectOwner from '../SelectOwner/SelectOwner';
import SelectUnitOwner from '../SelectUnitOwner/SelectUnitOwner';
export const dataOptionsBo = [
    { id: undefined, label: 'Tất cả', value: undefined },
    { id: 1, label: 'Đang hoạt động', value: 1 },
    { id: 0, label: 'Không hoạt động', value: 0 },
];

export const dataCreateOptionsBo = [
    { id: 1, label: 'Đang hoạt động', value: 1 },
    { id: 0, label: 'Không hoạt động', value: 0 },
];

const ModifyBusinessOwner = ({ onRefresh }, ref) => {
    const [open, setOpen] = useState();
    const [dataView, setDataView] = useState(undefined);
    const [viewMode, setViewMode] = useState(undefined);

    const {
        formState: { errors },
        control,
        handleSubmit,
        watch,
        reset,
    } = useForm({ resolver: yupResolver(validate) });
    const classes = useStyles();

    const [isLoadingPage, setIsLoadingPage] = useState(false);
    const onSubmit = async (values) => {
        setIsLoadingPage(true);
        // todo
        const payload = {
            ...values,
            status: values?.status?.value,
            unitCode: values?.unitCode?.value,
            ownerCode: values?.ownerCode?.value,
            id: dataView?.id ?? undefined,
        };

        delete payload.createdAt;
        delete payload.updatedAt;

        const res = await modifySystemOwner(payload);
        if (res?.status === 200) {
            const message = dataView?.id
                ? 'Chỉnh sửa chủ sở hữu hệ thống CNTT thành công'
                : 'Tạo mới chủ sở hữu hệ thống CNTT thành công';
            toastSuccess(message);
            onRefresh(dataView);
            setIsLoadingPage(false);
            closeDialog();
        } else {
            const message = dataView?.id
                ? 'Chỉnh sửa chủ sở hữu hệ thống CNTT thất bại'
                : 'Tạo mới chủ sở hữu hệ thống CNTT thất bại';
            toastFail(message);
            setIsLoadingPage(false);
        }
    };

    const showMessage = () => {
        if (dataView?.id) {
            return 'Chỉnh sửa chủ sở hữu hệ thống CNTT';
        }
        return 'Tạo mới chủ sở hữu hệ thống CNTT';
    };

    const closeDialog = () => {
        setOpen(false);
        reset({});
        setViewMode(undefined);
        setDataView(undefined);
    };
    const onOpen = (dataView, type) => {
        setOpen(true);
        setViewMode(type);
        if (dataView) {
            setDataView(dataView);
            reset({
                name: dataView.name,
                code: dataView.code,
                description: dataView.description,
                status: dataCreateOptionsBo.find((e) => dataView.status === e.value),
                unitCode: {
                    label:
                        dataView?.unitCode && dataView?.unitName
                            ? `[${dataView?.unitCode}] - ${dataView?.unitName}`
                            : dataView?.unitName,
                    id: dataView?.unitCode,
                    value: dataView?.unitCode,
                },
                ownerCode: {
                    label:
                        dataView?.ownerCode && dataView?.ownerName
                            ? `[${dataView?.ownerCode}] - ${dataView?.ownerName}`
                            : dataView?.ownerName,
                    id: dataView?.ownerCode,
                    value: dataView?.ownerCode,
                },
            });
        } else {
            reset({});
            setDataView(undefined);
        }
    };
    useImperativeHandle(
        ref,
        () => ({
            onOpen,
            closeDialog,
        }),
        []
    );
    return (
        <CustomizedDialogs
            open={open}
            closeDialog={closeDialog}
            title={showMessage()}
            content={
                <form autoComplete='off' role='presentation' style={{ maxWidth: 600 }}>
                    <Grid container spacing={2} className={classes.main}>
                        <Grid item md={6}>
                            <TextFieldDefault
                                title='Mã hệ thống/dự án'
                                isNoLabel={false}
                                placeholder='Nhập mã hệ thống/dự án'
                                name='code'
                                idError='code'
                                control={control}
                                requireSignal
                                require
                                error={get(errors, 'code', '')}
                                disabled={viewMode === 'view'}
                            />
                        </Grid>
                        <Grid item md={6}>
                            <TextFieldDefault
                                title='Tên hệ thống/ dự án'
                                isNoLabel={false}
                                placeholder='Nhập tên hệ thống/ dự án'
                                name='name'
                                idError='name'
                                control={control}
                                requireSignal
                                require
                                error={get(errors, 'name', '')}
                                disabled={viewMode === 'view'}
                            />
                        </Grid>

                        <Grid item md={6}>
                            <SelectFieldSearch
                                label='Trạng thái'
                                placeholder='Chọn trạng thái'
                                name='status'
                                dataOption={dataCreateOptionsBo}
                                control={control}
                                require
                                error={get(errors, 'status', '')}
                                value={watch('status')}
                                isDisable={viewMode === 'view'}
                            />
                        </Grid>
                        <Grid item md={6}>
                            <SelectUnitOwner
                                label='Đơn vị chủ sở hữu'
                                placeholder='Nhập đơn vị chủ sở hữu'
                                name='unitCode'
                                idError='unitCode'
                                control={control}
                                require
                                error={get(errors, 'unitCode', '')}
                                value={watch('unitCode')}
                                isDisable={viewMode === 'view'}
                            />
                        </Grid>
                        <Grid item md={6}>
                            <SelectOwner
                                label='CBNV phụ trách'
                                placeholder='Nhập CBNV phụ trách'
                                name='ownerCode'
                                idError='ownerCode'
                                control={control}
                                require
                                error={get(errors, 'ownerCode', '')}
                                value={watch('ownerCode')}
                                isDisable={viewMode === 'view'}
                            />
                        </Grid>
                        <Grid item md={12}>
                            <TextareaAutosizeCustom
                                title='Ghi chú'
                                isNoLabel={false}
                                placeholder='Nhập ghi chú'
                                name='description'
                                control={control}
                                rows={5}
                                disabled={viewMode === 'view'}
                            />
                        </Grid>
                    </Grid>
                </form>
            }
            action={
                <Box display='flex' justifyContent='flex-end' padding={' 0 12px 12px 12px'}>
                    <ButtonContainer
                        onClick={closeDialog}
                        style={{
                            backgroundColor: '#D6D6D6',
                            width: 80,
                            color: '#343434',
                            fontWeight: 500,
                            fontSize: '14px',
                            height: 36,
                        }}
                        title={t('huy')}
                    />
                    {viewMode !== 'view' && (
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
                            onClick={!isLoadingPage && handleSubmit(onSubmit)}
                            isLoading={isLoadingPage}
                        />
                    )}
                </Box>
            }
        />
    );
};

export default forwardRef(ModifyBusinessOwner);
