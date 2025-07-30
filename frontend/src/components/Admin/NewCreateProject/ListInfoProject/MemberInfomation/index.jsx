import React, { memo, useMemo } from 'react';
import { Box } from '@material-ui/core';
import TableForm from '../TableForm/TableForm';
import { useParams } from "react-router";

const MemberInfomation = (props) => {
  const {
    control,
    handleSearch,
    handleFocus,
    dataOption,
    isLoading,
    isSearching,
    errors,
    handleChange,
    isDisabled,
  } = props;
  const dataAppend = {
    employee_id: null,
    employee_role: null,
    department_id: null,
    email: '',
  };
  const { id } = useParams();
  const isReadOnly = id && !isDisabled 
  const dataFields = useMemo(() => {
    return [
      {
        title: 'Tên nhân viên',
        minWidth: 250,
        require:true,
        options: {
          type: 'select',
          required: true,
          requireSignal: true,
          placeholder: id ? '' : 'Chọn nhân viên',
          name: 'user_id',
          isNoLabel: false,
          dataOption: isLoading || isSearching ? [] :dataOption,
          isLoading: isLoading,
          isSearching: isSearching,
          onChangeSearch:handleSearch,
          handleFocus:()=>handleFocus('user_id'),
          handleChange:handleChange,
          isDisable:isReadOnly,
          menuPosition:"fixed"
        },
        align:'center'
      },
      {
        title: 'Email',
        minWidth: 250,
        options: {
          type: 'input',
          placeholder: id ? '' : 'Điền email nhân viên',
          isDisabled: true,
          isNoLabel:true,
          name: 'email',
          disabled:true,
        },
        align:'center'
      },
      {
        title: 'Phòng ban',
        minWidth: 250,
        options: {
          type: 'select',
          required: true,
          requireSignal: true,
          placeholder: id ? '' : 'Điền tên phòng ban',
          name: 'department_id',
          isNoLabel: false,
          isDisable:true,
        },
        align:'center'
      },
      {
        title: 'Vai trò',
        minWidth: 250,
        require:true,
        options: {
          type: 'select',
          required: true,
          requireSignal: true,
          placeholder: id ? '' : 'Chọn vai trò ',
          name: 'employee_role',
          isNoLabel: false,
          dataOption: isLoading || isSearching ? [] :dataOption,
          isLoading: isLoading,
          isSearching: isSearching,
          onChangeSearch:handleSearch,
          handleFocus:()=>handleFocus('employee_role'),
          isDisable:isReadOnly,
          menuPosition:"fixed"
        },
        align:'center'
      },
      {
        title: '',
        options: {
          type: 'delete',
          align: 'center',
        },
      },
    ];
  }, [dataOption,isReadOnly ,isLoading,isSearching]);
  return (
    <Box>
      <TableForm
        dataFields={dataFields}
        control={control}
        dataAppend={dataAppend}
        filedName="project_employees"
        handleSearch={handleSearch}
        handleFocus={handleFocus}
        errors={errors}
        dataOption ={dataOption}
        isShowAction={!isReadOnly}
        appendName="Thành viên"
      />
    </Box>
  );
};

export default memo(MemberInfomation);
