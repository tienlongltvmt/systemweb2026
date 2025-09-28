import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Box } from '@material-ui/core';

import CommonDialog from '@newCommon/Dialog';
import { TextFieldDefault } from '@helpers/index';

// ===================== SCHEMA =====================
const schema = yup.object().shape({
  assign_ratio: yup
    .number()
    .typeError('Trọng số phải là số')
    .required('Vui lòng nhập trọng số'),
  assign_amount: yup
    .string()
    .required('Chỉ tiêu giao là bắt buộc'),
  note: yup.string().nullable(),
});

export default function PopupDeliverKPI({
  open,
  onClose,
  onSave,
  selectedPerson,
  selectedKPI,
}) {
  const {
    formState: { errors },
    control,
    handleSubmit,
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      assign_ratio: '',
      assign_amount: '',
      note: '',
    },
  });

  // 🔑 Reset form về rỗng khi mở popup
  useEffect(() => {
    if (open) {
      reset({
        assign_ratio: '',
        assign_amount: '',
        note: '',
      });
    }
  }, [open, reset]);

  const handleDelivery = () => {
    handleSubmit((formData) => {
      onSave &&
        onSave({
          selectedPerson,
          selectedKPI,
          formData,
        });
      onClose && onClose();
    })();
  };

  const handleCancel = () => {
    reset(); // Reset về defaultValues
    onClose && onClose();
  };

  return (
    <CommonDialog
      open={open}
      onClose={onClose}
      nameDialog="Bổ sung thông tin"
      title=""
      maxWidth="md"
      paddingTitle="40px 44px 16px 44px"
      contentPadding="16px 44px"
      actionsPadding="0 44px 20px 44px"
      primaryButton={{
        text: 'Giao',
        variant: 'contained',
        onClick: handleDelivery,
        width: '118px',
        height: '44px',
      }}
      secondaryButton={{
        text: 'Hủy',
        variant: 'outlined',
        onClick: handleCancel,
        width: '118px',
        height: '44px',
      }}
    >
      <Box style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <Box style={{ display: 'flex', gap: 20 }}>
          <Box flex={1}>
            <TextFieldDefault
              title="Trọng số"
              control={control}
              name="assign_ratio"
              labelMarginBottom={8}
              customTitleStyle={{
                fontWeight: 500,
                color: '#151515',
                fontSize: 14,
              }}
              textFieldStyle={{
                border: '1px solid #E3E3E3',
                borderRadius: 8,
                padding: '1px 12px',
              }}
              titleWrapperStyle={{ marginBottom: 8 }}
              error={errors.assign_ratio}
              require
            />
          </Box>
          <Box flex={1}>
            <TextFieldDefault
              title="Chỉ tiêu giao"
              control={control}
              name="assign_amount"
              labelMarginBottom={8}
              customTitleStyle={{
                fontWeight: 500,
                color: '#151515',
                fontSize: 14,
              }}
              textFieldStyle={{
                border: '1px solid #E3E3E3',
                borderRadius: 8,
                padding: '1px 12px',
              }}
              titleWrapperStyle={{ marginBottom: 8 }}
              error={errors.assign_amount}
              require
            />
          </Box>
        </Box>

        <Box flex={1}>
          <TextFieldDefault
            title="Ghi chú"
            control={control}
            name="note"
            labelMarginBottom={8}
            customTitleStyle={{
              fontWeight: 500,
              color: '#151515',
              fontSize: 14,
            }}
            textFieldStyle={{
              border: '1px solid #E3E3E3',
              borderRadius: 8,
              padding: '1px 12px',
            }}
            titleWrapperStyle={{ marginBottom: 8 }}
            error={errors.note}
            defaultValue=""
            multiline
            rows={4}
          />
        </Box>
      </Box>
    </CommonDialog>
  );
}
