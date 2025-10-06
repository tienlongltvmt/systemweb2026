import React, { useState, useEffect } from 'react';
import { Box } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

import CommonDialog from '@newCommon/Dialog';
import { TextFieldDefault } from '@helpers/index';

// ===================== SCHEMA VALIDATE =====================
const schema = yup.object().shape({
  assign_ratio: yup
    .number()
    .typeError('Trọng số phải là số')
    .required('Trọng số là bắt buộc')
    .test(
      'max-length',
      'Trọng số không được vượt quá 255 ký tự',
      (value) => (value !== undefined && value !== null ? String(value).length <= 255 : true)
    ),
  assign_amount: yup
    .string()
    .trim()
    .required('Chỉ tiêu giao là bắt buộc')
    .max(255, 'Chỉ tiêu giao không được vượt quá 255 ký tự'),
  note: yup
    .string()
    .trim()
    .nullable()
    .max(500, 'Ghi chú không được vượt quá 500 ký tự'),
});

export default function PopupViewDetail({
  open,
  onClose,
  onCacelDelivery,   // giữ nguyên tên prop như hiện có
  onSave,
  selectedPerson,
  selectedKPI,
  detailKPI,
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
    },
  });

  // ===================== HANDLERS =====================
  const onAbandonDelivery = () => {
    onCacelDelivery && onCacelDelivery();
  };

  const handleEdit = () => setIsEditing(true);

  const handleSave = handleSubmit((data) => {
    onSave && onSave({ selectedPerson, selectedKPI, formData: data });
    setIsEditing(false);
    onClose && onClose();
  });

  const handleCancel = () => {
    if (detailKPI) {
      reset({
        assign_ratio: detailKPI.assign_ratio || '',
        assign_amount: detailKPI.assign_amount || '',
        note: detailKPI.note || '',
      });
    } else {
      reset({ assign_ratio: '', assign_amount: '', note: '' });
    }
    setIsEditing(false);
    onClose && onClose();
  };

  // ===================== RESET FORM KHI MỞ POPUP =====================
  useEffect(() => {
    if (open) {
      setIsEditing(false);
      if (detailKPI) {
        reset({
          assign_ratio: detailKPI.assign_ratio || '',
          assign_amount: detailKPI.assign_amount || '',
          note: detailKPI.note || '',
        });
      } else {
        reset({ assign_ratio: '', assign_amount: '', note: '' });
      }
    }
  }, [open, detailKPI, reset]);

  // ===================== RENDER =====================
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
      // KHÔNG dùng reverseActions để đúng thứ tự: secondary (trái), primary (phải)
      secondaryButton={{
        text: isEditing ? 'Hủy' : 'Chỉnh sửa',
        variant: 'outlined',
        onClick: isEditing ? handleCancel : handleEdit,
        width: '138px',
        height: '44px',
      }}
      primaryButton={{
        text: isEditing ? 'Giao' : 'Bỏ giao',
        variant: 'contained',
        onClick: isEditing ? handleSave : onAbandonDelivery,
        width: '138px',
        height: '44px',
      }}
    >
      <Box style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <Box style={{ display: 'flex', gap: 20 }}>
          <Box flex={1}>
            <TextFieldDefault
              title="Trọng số"
              placeholder="Nhập trọng số"
              control={control}
              name="assign_ratio"
              labelMarginBottom={8}
              error={errors.assign_ratio}
              defaultValue={detailKPI?.assign_ratio || ''}
              disabled={!isEditing}
              require
            />
          </Box>
          <Box flex={1}>
            <TextFieldDefault
              title="Chỉ tiêu giao"
              placeholder="Nhập chỉ tiêu giao"
              control={control}
              name="assign_amount"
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
            title="Ghi chú"
            placeholder="Nội dung ghi chú"
            control={control}
            name="note"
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
