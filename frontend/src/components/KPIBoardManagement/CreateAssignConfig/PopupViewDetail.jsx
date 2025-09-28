import React, { useState, useEffect } from 'react';
import { Box } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

import CommonDialog from '@newCommon/Dialog';
import { TextFieldDefault } from '@helpers/index';

// Schema validate
const schema = yup.object().shape({
  assign_ratio: yup
    .number()
    .typeError('Trọng số phải là số')
    .required('Trọng số là bắt buộc'),
  assign_amount: yup
    .string()
    .required('Chỉ tiêu giao là bắt buộc'),
  note: yup.string().nullable(),
});

export default function PopupViewDetail({
  open,
  onClose,
  onCacelDelivery,
  onSave,
  selectedPerson,
  selectedKPI,
  detailKPI
}) {
  const [isEditing, setIsEditing] = useState(false);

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
    }
  });

  const onAbandonDelivery = () => {
    onCacelDelivery && onCacelDelivery();
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = handleSubmit((data) => {
    onSave && onSave({
      selectedPerson,
      selectedKPI,
      formData: data,
    });
    setIsEditing(false);
  });

  const handleCancel = () => {
    reset();
    setIsEditing(false);
  };

  // 🔑 Reset form và isEditing khi mở popup
  useEffect(() => {
    if (open) {
      setIsEditing(false);   // luôn reset về false khi mở popup
      if (detailKPI) {
        reset({
          assign_ratio: detailKPI.assign_ratio || "",
          assign_amount: detailKPI.assign_amount || "",
          note: detailKPI.note || "",
        });
      } else {
        reset({
          assign_ratio: "",
          assign_amount: "",
          note: "",
        });
      }
    }
  }, [open, detailKPI, reset]);

  return (
    <CommonDialog
      open={open}
      onClose={onClose}
      nameDialog='Bổ sung thông tin'
      title=''
      maxWidth='md'
      paddingTitle='40px 44px 16px 44px'
      contentPadding='16px 44px'
      actionsPadding='0 44px 20px 44px'
      primaryButton={{
        text: 'Bỏ giao',
        variant: 'contained',
        onClick: onAbandonDelivery,
        width: '138px',
        height: '44px'
      }}
      secondaryButton={{
        text: isEditing ? 'Lưu' : 'Chỉnh sửa',
        variant: 'outlined',
        onClick: isEditing ? handleSave : handleEdit,
        width: '138px',
        height: '44px'
      }}
    >
      <Box style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <Box style={{ display: 'flex', gap: 20 }}>
          <Box flex={1}>
            <TextFieldDefault
              title='Trọng số'
              control={control}
              name='assign_ratio'
              labelMarginBottom={8}
              error={errors.assign_ratio}
              defaultValue={detailKPI?.assign_ratio || ''}
              disabled={!isEditing}
              require
            />
          </Box>
          <Box flex={1}>
            <TextFieldDefault
              title='Chỉ tiêu giao'
              control={control}
              name='assign_amount'
              labelMarginBottom={8}
              error={errors.assign_amount}
              defaultValue={detailKPI?.assign_amount || ''}
              disabled={!isEditing}
              require
            />
          </Box>
        </Box>

        <Box flex={1}>
          <TextFieldDefault
            title='Ghi chú'
            control={control}
            name='note'
            labelMarginBottom={8}
            error={errors.note}
            defaultValue={detailKPI?.note || ''}
            disabled={!isEditing}
            multiline
            rows={4}
          />
        </Box>
      </Box>
    </CommonDialog>
  );
}
