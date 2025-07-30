import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import TextField from '@material-ui/core/TextField';
import Dialog from '@material-ui/core/Dialog';
import DialogActions from '@material-ui/core/DialogActions';
import DialogContent from '@material-ui/core/DialogContent';
import DialogTitle from '@material-ui/core/DialogTitle';
import * as assginCodeAction from '@actions/assignCode';
import { useDispatch } from 'react-redux';
import { Typography } from '@material-ui/core';
import Box from '@mui/material/Box';
import { CircularProgress } from '@material-ui/core';
import FormControl from '@material-ui/core/FormControl';
import {  axiosBodyToAPI } from '@services/axiosServices';
import {  getUserInfoAruze } from '@commons/storage';
import { toastFail, toastSuccess } from '@commons/utils';
import Autocomplete from '@material-ui/lab/Autocomplete';
import useStyles from './styles';
import GroupButton from '@helpers/GroupButton';

export default function FormDialog({
  open,
  handleClose,
  currentAssign,
  staff,
  receptionDepartment,
  setDataGetStaff,
  dataGetStaff,
  setSelected,
  getListStaff
}) {
  const classes = useStyles();
  const { register, handleSubmit, setValue, getValues, control } = useForm();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (currentAssign && open) {
      setValueForm(currentAssign);
    }
  }, [currentAssign, open]);

  const setValueForm = (currentAssign) => {
    if (currentAssign) {
      setValue('code', currentAssign ? currentAssign.code : '', {
        shouldValidate: true,
      });
    }
    if (currentAssign) {
      setValue('department_id', currentAssign ? currentAssign.department : '', {
        shouldValidate: true,
      });
    }
    if (currentAssign) {
      setValue(
        'parent_department',
        currentAssign ? currentAssign.parent_department.name : '',
        {
          shouldValidate: true,
        }
      );
    }
    if (currentAssign) {
      setValue('employee_id', currentAssign ? currentAssign.employee : '', {
        shouldValidate: true,
      });
    }
    if (currentAssign) {
      setValue(
        'email',
        currentAssign && currentAssign.employee.email !== false
          ? currentAssign.employee.email
          : '',
        {
          shouldValidate: true,
        }
      );
    }
    if (currentAssign) {
      setValue(
        'note',
        currentAssign && currentAssign.note !== false
          ? currentAssign?.note
          : '',
        {
          shouldValidate: true,
        }
      );
    }
  };

  const dispatch = useDispatch();

  const onSubmit = async (data) => {
    setIsLoading(true);

    delete data.email;
    delete data.code;
    delete data.parent_department;

    const { employee_id, department_id } = data;
    const payload = {
      ...data,
      department_id: department_id?.id,
      employee_id: employee_id?.id,
    };

    const username = getUserInfoAruze() ? getUserInfoAruze() : '';

    const result = await axiosBodyToAPI(
      'POST',
      `${process.env.URL_API}/v2/assignment_rule_codes/update`,
      { login: username, data: { ...payload }, ids: [currentAssign.id] }
    );
    if (result.data.result.RESULT === 'ERROR') {
      toastFail(result.data.result.MESSAGE);
      setIsLoading(false);
    } else {
      dispatch(assginCodeAction.getListCodeAction({ login: username ,filter_condition:{active:true}}));
      handleClose();
      toastSuccess(result.data.result.MESSAGE);
      setIsLoading(false);
      setSelected([])
    }
  };

  const callBackSetMail = (e, data) => {
    const { work_email } = data;
    setValue('email', work_email ? work_email : '', { shouldValidate: true });
  };

  const callBackSetParentDepartment = async (e, data) => {
    const { name_parent } = data;
    const { code } = data;
    setValue('parent_department', `[${code}]${name_parent}`, {
      shouldValidate: true,
    });
    const newListStaff = await getListStaff({ ...dataGetStaff, department_id: data?.id });
    
      const isExistedEmployee = newListStaff?.filter(item => item.id === currentAssign.employee.id);
      if (isExistedEmployee.length > 0) {
        setValue('employee_id', currentAssign ? currentAssign.employee : '', {
          shouldValidate: true,
        });
        setValue(
          'email',
          currentAssign && currentAssign.employee.email !== false
            ? currentAssign.employee.email
            : '',
          {
            shouldValidate: true,
          }
        );
      } else {
        setValue('employee_id', '', {
          shouldValidate: true,
        });
        setValue(
          'email', '',
          {
            shouldValidate: true,
          });
      }

  };
  const { ButtonOutLine, ButtonAccept } = GroupButton;

  const styleCustom = {
    button: {
      background: 'rgb(255, 194, 14)',
      paddingRight: 4,
      marginBottom: 20,
    },
    title: {
      color: '#ffffff',
    },
  };
  const styleCustomOutline = {
    button: {
      paddingRight: 4,
      marginBottom: 20,
    },
  };
  const renderGroupButton = () => {
    return (
      <>
        <ButtonOutLine
          title="Hủy bỏ"
          styleCustom={styleCustomOutline}
          onClick={handleClose}
        />
        <ButtonAccept title="Lưu" styleCustom={styleCustom} type="submit" />
      </>
    );
  };
  const onChangeFilterSearch = () =>{
    
  }
  return (
    <div>
      <Dialog
        fullWidth="md"
        maxWidth="md"
        open={open}
        onClose={handleClose}
        disableBackdropClick
        aria-labelledby="form-dialog-title"
        className={classes.diaLogForm}
      >
        {isLoading === true ? (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              width: '100%',
              height: 200,
              alignItems: 'center',
              flexDirection: 'column',
              gap: '24px',
            }}
          >
            <CircularProgress style={{ zIndex: 10000 }} />
            <Typography>
              Đang xử lí dữ liệu vui lòng đợi trong giây lát !...
            </Typography>
          </Box>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            <DialogTitle
              style={{
                fontSize: '24px',
                fontWeight: '700',
                display: 'flex',
                justifyContent: 'center',
                marginTop: 10,
                marginRight: 25,
              }}
              id="form-dialog-title"
            >
              Chỉnh sửa Mã giao việc
            </DialogTitle>
            <DialogContent>
              <Typography>Mã giao việc</Typography>
              <TextField
                {...register('code')}
                style={{ marginBottom: '20px', background: '#F5F5F5' }}
                variant="outlined"
                disabled
                autoFocus
                id="name"
                fullWidth
              />
              <FormControl variant="outlined">
                <Typography>Bộ phận tiếp nhận</Typography>
                <Controller
                  name="department_id"
                  control={control}
                  render={({ field: { value, onChange } }) => (
                    <Autocomplete
                      id="combo-box-demo"
                      options={
                        Array.isArray(receptionDepartment) &&
                        receptionDepartment?.length > 0
                          ? receptionDepartment
                          : []
                      }
                      value={value ? value : ''}
                      onChange={(e, data) => {
                        callBackSetParentDepartment(e, data);
                        onChange(data);
                      }}
                      getOptionLabel={(option) => {
                        if (option?.code) {
                          return `[${option?.code}]${option?.name}`;
                        }
                        return option?.name || '';
                      }}
                      style={{ width: '835px', marginBottom: '20px' }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          // {...register('department_id')}

                          variant="outlined"
                        />
                      )}
                    />
                  )}
                />
              </FormControl>
              <Typography>Bộ phận cha</Typography>
              <TextField
                {...register('parent_department')}
                style={{ marginBottom: '20px', background: '#F5F5F5' }}
                disabled
                variant="outlined"
                autoFocus
                id="name"
                fullWidth
              />
              <FormControl variant="outlined">
                <Typography>Nhân viên</Typography>
                <Controller
                  name="employee_id"
                  control={control}
                  render={({ field: { value, onChange } }) => {
                    return (
                      <Autocomplete
                        id="combo-box-demo"
                        options={Array.isArray(staff)&& staff?.length > 0  ? staff : []}
                        value={value ? value : ''}
                        onChange={(e, data) => {
                          callBackSetMail(e, data);
                          onChange(data);
                        }}
                        getOptionLabel={(option) => {
                          if (option?.barcode && option?.name) {
                            return `[${option?.barcode}]${option?.name}`;
                          }
                          return option?.name;
                        }}
                        style={{ width: '835px', marginBottom: '20px' }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            variant="outlined"
                            onChange={onChangeFilterSearch}
                          />
                        )}
                      />
                    );
                  }}
                />
              </FormControl>
              <Typography>Email</Typography>
              <TextField
                {...register('email')}
                style={{ marginBottom: '20px', background: '#F5F5F5' }}
                variant="outlined"
                disabled
                autoFocus
                id="name"
                type="email"
                fullWidth
              />
              <Typography>Ghi chú</Typography>
              <TextField
                {...register('note')}
                style={{ marginBottom: '20px' }}
                placeholder="Thêm ghi chú"
                variant="outlined"
                autoFocus
                id="name"
                fullWidth
              />
            </DialogContent>
            <DialogActions>{renderGroupButton()}</DialogActions>
          </form>
        )}
      </Dialog>
    </div>
  );
}
