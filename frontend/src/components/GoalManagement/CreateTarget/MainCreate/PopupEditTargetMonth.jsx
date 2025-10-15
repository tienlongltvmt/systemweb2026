import { icons } from '@assets/index';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import CommonDialog from '@newCommon/Dialog';
import { Box, Typography } from '@material-ui/core';
import { TextFieldDefault } from '@helpers/index';
import React from 'react';
import { getUserInfoAruze } from '@commons/storage';
import { addTargetForMonthAction, getTargetMonth } from '@services/actions/targetList';
import { useDispatch } from 'react-redux';
import { toastSuccess } from '@commons/utils';

const PopupEditTargetMonth = ({openPopupEdit, setOpenPopupEdit, monthInfoToEdit, selectedTargetYearId})=>{
    
    const schema = Yup.object().shape({
        targetName: Yup.string().required('Tên mục tiêu là bắt buộc')
                        .max(250, 'Tên mục tiêu không được vượt quá 250 ký tự'),
    });

    const {
        formState: { errors },
        handleSubmit,
        control,
        getValues,
        setValue,
        clearErrors,
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: { targetName: monthInfoToEdit?.month_objective_name },
    });

    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();

    const handleConfirmEditTask = ()=>{
        const params = {
            login: userInfo.login,
            params: {
                item_id: monthInfoToEdit?.id,
                data: {
                   month_objective_name: getValues('targetName'),
                },
            },
        };
        const callback = () => {
            toastSuccess('Sửa mục tiêu tháng thành công!');
            setOpenPopupEdit();
            const params = {
                login: userInfo.login,
                params: {
                    objective_year_id: selectedTargetYearId,
                },
            };
            dispatch(getTargetMonth(params));
        };
        dispatch(addTargetForMonthAction({ params, callback }));
    };

    return (
        <CommonDialog
            open={openPopupEdit}
            onClose={setOpenPopupEdit}
            nameDialog={`Chỉnh sửa mục tiêu tháng ${monthInfoToEdit?.month}`}
            title=''
            maxWidth='sm'
            paddingTitle='24px 24px 16px 24px'
            contentPadding='16px 28px'
            actionsPadding='0 24px 20px 24px'
            primaryButton={{
                text: 'Lưu',
                variant: 'contained',
                onClick: handleSubmit(handleConfirmEditTask),
                width: '128px',
            }}
            secondaryButton={{
                text: 'Hủy',
                variant: 'outlined',
                onClick: setOpenPopupEdit,
                width: '128px',
            }}
        >
            <Box>
                <Typography
                    style={{
                        color: '#151515',
                        fontSize: '16px',
                        fontWeight: 500,
                        marginBottom: '16px',
                    }}
                >
                    Mục tiêu
                </Typography>

                <Box>
                    <Box
                        display='flex'
                        alignItems='center'
                        style={{ gap: 8, marginBottom: 12 }}
                        >
                            <Box style={{ flex: 1 }}>
                                <TextFieldDefault
                                    title='Tên mục tiêu'
                                    placeholder='Tên mục tiêu'
                                    control={control}
                                    name='targetName'
                                    labelMarginBottom={8}
                                    maxLength={250}
                                    require
                                    error={_.get(errors, 'targetName', '')}
                                    customTitleStyle={{ fontWeight: 500, color: '#151515', fontSize: 14 }}
                                    textFieldStyle={{
                                        border: '1px solid #E3E3E3',
                                        borderRadius: 8,
                                        padding: '1px 12px',
                                    }}
                                    titleWrapperStyle={{ marginBottom: 8 }}
                                />
                            </Box>
                        </Box>
                </Box>
            </Box>
        </CommonDialog>
    );
}

export default PopupEditTargetMonth