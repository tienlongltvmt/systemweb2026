import React, { useState, useRef, forwardRef, useImperativeHandle, useEffect } from 'react';
import { Box, Button, Grid, Typography, Collapse } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import _ from 'lodash';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { TextFieldDefault } from '@helpers/index';

import { axiosBodyToAPI } from '@services/axiosServices';
import { API_END_POINT } from '@services/types/apiEndPoint';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataList } from '@constants/shared';

function GeneralInformation(props, ref) {
  const {
    formState: { errors },
    control,
    getValues,
  } = useForm({
    resolver: yupResolver(), // Không áp schema ở đây; nếu cần bạn add vào
    defaultValues: {
      unit: '',
      functionTask: '',
      workType: '',
      position: '',
      level: '',
      unitOfCalculation: '',
      codeTask: '',
    },
  });

  const userInfo = getUserInfoAruze();

  // --------- STATE: Chuyển từ Page 1 ----------
  // Topic (functionTask)
  const [functionTask, setFunctionTask] = useState('');
  const [functionTasks, setFunctionTasks] = useState([]);       // topics search result
  const [functionTaskOrigins, setFunctionTaskOrigins] = useState([]); // topics initial
  const [valueTextSearchFunctionTask, setValueTextSearchFunctionTask] = useState('');
  const [isSearchingFunctionTask, setIsSearchingFunctionTask] = useState(false);

  // Type Work (categories theo topic)
  const [workType, setWorkType] = useState('');
  const [workTypes, setWorkTypes] = useState([]);         // categories search result
  const [workTypeOrigins, setWorkTypeOrigins] = useState([]); // categories initial (theo topic)

  // Unit (department)
  const [unit, setUnit] = useState('');
  const [units, setUnits] = useState([]);             // departments search result
  const [unitOrigins, setUnitOrigins] = useState([]); // departments initial
  const [valueTextSearchUnit, setValueTextSearchUnit] = useState('');
  const [isSearchingUnit, setIsSearchingUnit] = useState(false);

  // Thuộc tính (attributes) theo topic
  const [attributeOrigins, setAttributeOrigins] = useState([]);     // full attributes theo topic
  const [propertyNameOptions, setPropertyNameOptions] = useState([]); // options còn lại sau khi loại trùng

  // Dòng thuộc tính (UI)
  const [propertyRows, setPropertyRows] = useState([0]);
  const nextRowIdRef = useRef(1);

  // Lưu selections cho từng dòng thuộc tính { rowId, propertyName, propertyValue, propertyValues }
  const [listPropertys, setListPropertys] = useState([]);

  // Các trường còn lại giữ nguyên
  const [isExpanded, setIsExpanded] = useState(true);
  const [selectedPriority, setSelectedPriority] = useState('');

  // ---------- Fetch init: topics + departments ----------
  const fetchInitData = () => {
    const topicParam = {
      login: userInfo.login,
      type_menu: 'cms',
      active: true,
      page: 1,
      limit: 100
    };

    const departmentParam = {
      login: userInfo.login,
      params: {
        filter_conditions: {
          keyword: valueTextSearchUnit || ''
        },
        page: 1,
        limit: 100
      }
    };

    const topicRequest = axiosBodyToAPI('POST', `${API_END_POINT}/v2/request_types/list`, topicParam);
    const departmentRequest = axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/hr.department/get_contact_department_list`, departmentParam);

    Promise.all([topicRequest, departmentRequest])
      .then(res => {
        if (res[0]?.data?.result?.RESULT === 'SUCCESS') {
          const data = res[0]?.data?.result?.DATA || [];
          const converted = convertDataList(data);
          setFunctionTasks(converted);
          setFunctionTaskOrigins(converted);
        }
        if (res[1]?.data?.result?.RESULT === 'SUCCESS') {
          const data = res[1]?.data?.result?.DATA?.records || [];
          const converted = convertDataList(data);
          setUnits(converted);
          setUnitOrigins(converted);
        }
      })
      .catch(err => console.log(err));
  };

  useEffect(() => {
    fetchInitData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Khi chọn FunctionTask (topic) → load WorkType + Attributes ----------
  useEffect(() => {
    if (!functionTask?.id) {
      setWorkType('');
      setWorkTypes([]);
      setWorkTypeOrigins([]);

      setAttributeOrigins([]);
      setPropertyNameOptions([]);
      setListPropertys([]);
      setPropertyRows([0]);
      nextRowIdRef.current = 1;
      return;
    }

    const paramTypeWork = {
      login: userInfo.login,
      type_menu: 'cms',
      filter_conditions: {
        type_id: functionTask?.id
      }
    };

    const paramAttribute = {
      login: userInfo.login,
      config_type: 'attribute',
      request_type: 'cms',
      type_id: functionTask?.id
    };

    const typeWorkRequest = axiosBodyToAPI('POST', `${API_END_POINT}/v2/request_category/list`, paramTypeWork);
    const attributeRequest = axiosBodyToAPI('POST', `${API_END_POINT}/v2/get_attribute_by_request_type`, paramAttribute);

    Promise.all([typeWorkRequest, attributeRequest])
      .then(res => {
        // WorkTypes
        if (res[0]?.data?.result?.RESULT === 'SUCCESS') {
          const data = res[0]?.data?.result?.DATA || [];
          const converted = convertDataList(data);
          setWorkTypes(converted);
          setWorkTypeOrigins(converted);
        }

        // Attributes
        if (res[1]?.data?.result?.RESULT === 'SUCCESS') {
          const data = res[1]?.data?.result?.attribute || [];
          if (data?.length > 0) {
            const atts = data.map(val => {
              const attValues = val?.attribute_value;
              let cvt = [];
              if (attValues?.length > 0) {
                cvt = attValues.map(att => ({
                  id: att?.attribute_value_id,
                  value: att?.attribute_value_id,
                  label: `[${att?.attribute_code}] - ${att?.attribute_value}`,
                }));
              }
              return {
                id: val?.attribute_id,
                value: val?.attribute_id,
                label: `[${val?.attribute_code}] - ${val?.attribute}`,
                attValues: cvt
              };
            });
            setAttributeOrigins(atts);
            setPropertyNameOptions(atts);
            // Reset selections khi đổi topic
            setListPropertys([]);
            setPropertyRows([0]);
            nextRowIdRef.current = 1;
          } else {
            setAttributeOrigins([]);
            setPropertyNameOptions([]);
            setListPropertys([]);
            setPropertyRows([0]);
            nextRowIdRef.current = 1;
          }
        }
      })
      .catch(err => console.log(err));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [functionTask]);

  // ---------- Tìm kiếm FunctionTask theo keyword (debounce ~1s) ----------
  useEffect(() => {
    const t = setTimeout(() => {
      setIsSearchingFunctionTask(Boolean(valueTextSearchFunctionTask));
      if (!valueTextSearchFunctionTask) return;

      const topicParam = {
        keyword: valueTextSearchFunctionTask,
        login: userInfo.login,
        type_menu: 'cms',
        active: true,
        page: 1,
        limit: 100
      };

      axiosBodyToAPI('POST', `${API_END_POINT}/v2/request_types/list`, topicParam)
        .then(res => {
          if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = res?.data?.result?.DATA || [];
            const converted = convertDataList(data);
            setFunctionTasks(converted);
          }
        })
        .catch(err => console.log(err));
    }, 1000);

    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valueTextSearchFunctionTask]);

  // ---------- Tìm kiếm Unit theo keyword (debounce ~1s) ----------
  useEffect(() => {
    const t = setTimeout(() => {
      setIsSearchingUnit(Boolean(valueTextSearchUnit));
      if (!valueTextSearchUnit) return;

      const departmentParam = {
        login: userInfo.login,
        params: {
          filter_conditions: {
            keyword: valueTextSearchUnit
          },
          page: 1,
          limit: 100
        }
      };

      axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/hr.department/get_contact_department_list`, departmentParam)
        .then(res => {
          const data = res?.data?.result?.DATA?.records || [];
          const converted = convertDataList(data);
          setUnits(converted);
        })
        .catch(err => console.log(err));
    }, 1000);

    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valueTextSearchUnit]);

  // ---------- UI: Thuộc tính ----------
  const handleAddProperty = () => {
    const newRowId = nextRowIdRef.current;
    nextRowIdRef.current += 1;
    setPropertyRows(prev => [...prev, newRowId]);
    setListPropertys(prev => [
      ...prev,
      { rowId: newRowId, propertyName: '', propertyValue: [], propertyValues: [] }
    ]);
  };

  const handleRemoveProperty = (rowId) => {
    setPropertyRows(prev => prev.filter(id => id !== rowId));
    const newList = listPropertys.filter(p => p.rowId !== rowId);
    setListPropertys(newList);
    // Cập nhật lại options tên thuộc tính còn lại
    const restOptions = attributeOrigins.filter(att =>
      newList.findIndex(p => p?.propertyName?.id === att.id) === -1
    );
    setPropertyNameOptions(restOptions);
  };

  const changePropertyName = (val, rowId) => {
    // Cập nhật entry theo rowId
    const idx = listPropertys.findIndex(p => p.rowId === rowId);
    const newEntry = { rowId, propertyName: val, propertyValue: [], propertyValues: val?.attValues || [] };
    let newList;
    if (idx === -1) newList = [...listPropertys, newEntry];
    else {
      newList = [...listPropertys];
      newList[idx] = newEntry;
    }
    setListPropertys(newList);

    // Loại trùng tên thuộc tính đã chọn khỏi options
    const restOptions = attributeOrigins.filter(att =>
      newList.findIndex(p => p?.propertyName?.id === att.id) === -1
    );
    setPropertyNameOptions(restOptions);
  };

  const changePropertyValue = (val, rowId) => {
    const idx = listPropertys.findIndex(p => p.rowId === rowId);
    if (idx === -1) return;
    const newList = [...listPropertys];
    newList[idx] = { ...newList[idx], propertyValue: Array.isArray(val) ? val : [] };
    setListPropertys(newList);
  };

  // ---------- Expose values ra ngoài qua ref ----------
  useImperativeHandle(ref, () => ({
    getValues: () => {
      // Chuẩn hóa attribute ids & value ids
      const attribute_ids = listPropertys
        .filter(p => p?.propertyName?.id)
        .map(p => p.propertyName.id);

      const attribute_value_ids = listPropertys.flatMap(p =>
        Array.isArray(p.propertyValue) ? p.propertyValue.map(v => v.id) : []
      );

      return {
        ...getValues(),
        unit,
        functionTask,
        workType,
        selectedPriority,
        attributes: listPropertys, // nếu cần inspect lại
        attribute_ids,
        attribute_value_ids,
      };
    },
  }));

  return (
    <Box className='general-information'>
      <Box className='wrapper-info'>
        <Box
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '17px',
          }}
        >
          <Typography
            component={'h3'}
            style={{ color: '#151515', fontWeight: 600, fontSize: '20px' }}
          >
            Thông tin chung
          </Typography>

          <Box
            className='toggle-form'
            style={{ cursor: 'pointer' }}
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <svg
              width='30'
              height='30'
              viewBox='0 0 30 30'
              fill='none'
              xmlns='http://www.w3.org/2000/svg'
              style={{
                transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.3s ease',
              }}
            >
              <path
                d='M22 12L15 18L8 12'
                stroke='#151515'
                strokeWidth='1.5'
                strokeLinecap='round'
                strokeLinejoin='round'
              />
            </svg>
          </Box>
        </Box>

        <Collapse in={isExpanded}>
          <Grid container spacing={3}>
            {/* Hàng 1 */}
            <Grid item xs={12} md={4}>
              <SelectFieldSearch
                name='unit'
                require
                error={_.get(errors, 'unit', '')}
                control={control}
                label='Đơn vị'
                placeholder='Chọn đơn vị'
                value={unit}
                setValue={setUnit}
                dataOption={isSearchingUnit ? units : unitOrigins}
                onChangeSearch={value => setValueTextSearchUnit(value?.inputValue || '')}
                // handleChangeDepartment: chỉ cần nếu bạn muốn cascade thêm; tạm không dùng
                labelMarginBottom={12}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <SelectFieldSearch
                name='functionTask'
                error={_.get(errors, 'functionTask', '')}
                control={control}
                label='Chức năng/nhiệm vụ'
                placeholder='Chọn chức năng nhiệm vụ'
                value={functionTask}
                setValue={setFunctionTask}
                dataOption={isSearchingFunctionTask ? functionTasks : functionTaskOrigins}
                onChangeSearch={value => setValueTextSearchFunctionTask(value?.inputValue || '')}
                labelMarginBottom={12}
                require
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <SelectFieldSearch
                name='workType'
                error={_.get(errors, 'workType', '')}
                control={control}
                label='Loại công việc'
                placeholder='Chọn loại công việc'
                value={workType}
                setValue={setWorkType}
                dataOption={workTypes.length ? workTypes : workTypeOrigins}
                labelMarginBottom={12}
                require
              />
            </Grid>

            {/* Hàng 2 */}
            <Grid item xs={12} md={4}>
              <SelectFieldSearch
                name='position'
                error={_.get(errors, 'position', '')}
                control={control}
                label='Vị trí'
                placeholder='Chọn vị trí'
                dataOption={[{ value: 1, label: 'Chuyên viên phân tích' }]}
                labelMarginBottom={12}
                require
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <SelectFieldSearch
                name='level'
                error={_.get(errors, 'level', '')}
                control={control}
                label='Cấp bậc chức danh'
                placeholder='Chọn chức danh'
                dataOption={[{ value: 1, label: 'Nhân viên' }]}
                labelMarginBottom={12}
                require
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <SelectFieldSearch
                name='unitOfCalculation'
                error={_.get(errors, 'unitOfCalculation', '')}
                control={control}
                label='Đơn vị tính'
                placeholder='Chọn đơn vị tính'
                dataOption={[{ value: 1, label: 'Lần/ngày' }]}
                labelMarginBottom={12}
                require
              />
            </Grid>

            {/* Hàng 3 */}
            <Grid item xs={12} md={4}>
              <TextFieldDefault
                title='Mã giao việc'
                control={control}
                name='codeTask'
                labelMarginBottom={12}
                customTitleStyle={{ fontWeight: 500, color: '#151515', fontSize: 14 }}
                textFieldStyle={{ border: '1px solid #E3E3E3', borderRadius: 8, padding: '1px 12px' }}
                error={_.get(errors, 'codeTask', '')}
                placeholder='Nhập mã'
                require
              />
            </Grid>
          </Grid>
        </Collapse>
      </Box>

      <Box className='wrapper-info'>
        <Typography
          component={'h3'}
          style={{ color: '#151515', fontWeight: 600, fontSize: '20px', marginBottom: 17 }}
        >
          Thuộc tính
        </Typography>

        <Box className='wrapper-col'>
          {/* Header hàng thuộc tính */}
          <Grid container spacing={3} style={{ marginBottom: 12 }}>
            <Grid item xs={12} md={4}>
              <Typography component={'h4'} style={{ color: '#151515', fontWeight: 600, display: 'flex', gap: '4px', marginBottom: 12 }}>
                Tên thuộc tính
                <Typography component={'span'} style={{ color: '#EE0000' }}>*</Typography>
              </Typography>

              <SelectFieldSearch
                name='priorityLevel'
                error={''}
                control={control}
                placeholder='Mức độ ưu tiên'
                dataOption={[{ value: 1, label: 'Quan trọng' }]}
              />
            </Grid>

            <Grid item xs={12} md={8}>
              <Typography component={'h4'} style={{ color: '#151515', fontWeight: 500, display: 'flex', gap: '4px', marginBottom: 12 }}>
                Giá trị
                <Typography component={'span'} style={{ color: '#EE0000' }}>*</Typography>
              </Typography>

              <Box className='wrap-level' style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                <Button className={`btn-level ${selectedPriority === 'very_high' ? 'active' : ''}`} onClick={() => setSelectedPriority('very_high')}>
                  <svg width='14' height='12' viewBox='0 0 14 12' fill='none' xmlns='http://www.w3.org/2000/svg' style={{ display: selectedPriority === 'very_high' ? 'inline' : 'none' }}>
                    <path d='M1.33008 6.9L4.47294 10.5L12.3301 1.5' stroke='#005FAF' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' />
                  </svg>
                  Rất cao
                </Button>

                <Button className={`btn-level ${selectedPriority === 'high' ? 'active' : ''}`} onClick={() => setSelectedPriority('high')}>
                  <svg width='14' height='12' viewBox='0 0 14 12' fill='none' xmlns='http://www.w3.org/2000/svg' style={{ display: selectedPriority === 'high' ? 'inline' : 'none' }}>
                    <path d='M1.33008 6.9L4.47294 10.5L12.3301 1.5' stroke='#005FAF' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' />
                  </svg>
                  cao
                </Button>

                <Button className={`btn-level ${selectedPriority === 'normal' ? 'active' : ''}`} onClick={() => setSelectedPriority('normal')}>
                  <svg width='14' height='12' viewBox='0 0 14 12' fill='none' xmlns='http://www.w3.org/2000/svg' style={{ display: selectedPriority === 'normal' ? 'inline' : 'none' }}>
                    <path d='M1.33008 6.9L4.47294 10.5L12.3301 1.5' stroke='#005FAF' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' />
                  </svg>
                  Thường
                </Button>

                <Button className={`btn-level ${selectedPriority === 'low' ? 'active' : ''}`} onClick={() => setSelectedPriority('low')}>
                  <svg width='14' height='12' viewBox='0 0 14 12' fill='none' xmlns='http://www.w3.org/2000/svg' style={{ display: selectedPriority === 'low' ? 'inline' : 'none' }}>
                    <path d='M1.33008 6.9L4.47294 10.5L12.3301 1.5' stroke='#005FAF' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' />
                  </svg>
                  Thấp
                </Button>
              </Box>

              {selectedPriority === 'very_high' && (
                <TextFieldDefault
                  control={control}
                  name='reason'
                  customTitleStyle={{ fontWeight: 500, color: '#151515', fontSize: 14 }}
                  textFieldStyle={{ border: '1px solid #E3E3E3', borderRadius: 8, padding: '1px 12px' }}
                  error={''}
                  placeholder='Nhập lý do'
                  isNoLabel
                />
              )}
            </Grid>
          </Grid>

          {/* Dòng thuộc tính động */}
          {propertyRows.map((rowId, idx) => {
            const current = listPropertys.find(p => p.rowId === rowId) || { propertyName: '', propertyValue: [], propertyValues: [] };

            return (
              <Grid key={rowId} container spacing={3} style={{ marginBottom: 18 }} className={`row-property ${rowId}`}>
                <Grid item xs={12} md={4}>
                  <SelectFieldSearch
                    name={`propertyName_${rowId}`}
                    error={''}
                    control={control}
                    placeholder='Chọn thuộc tính'
                    value={current.propertyName}
                    setValue={(val) => changePropertyName(val, rowId)}
                    dataOption={propertyNameOptions}
                  />
                </Grid>

                <Grid item xs={12} md={8}>
                  <Box style={{ display: 'flex', gap: 24, justifyContent: 'space-between' }}>
                    <SelectFieldSearch
                      name={`propertyValue_${rowId}`}
                      error={''}
                      control={control}
                      isMulti
                      placeholder='Chọn một hoặc nhiều giá trị'
                      value={current.propertyValue}
                      setValue={(val) => changePropertyValue(val, rowId)}
                      dataOption={current.propertyValues}
                    />

                    {idx > 0 && (
                      <Button className='btn-del-property' onClick={() => handleRemoveProperty(rowId)}>
                        <svg width='24' height='24' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'>
                          <path d='M18.8 7.19995H5.19995' stroke='#005FAF' strokeWidth='1.5' strokeLinecap='round' />
                          <path d='M17.4668 9.19995L17.0988 14.7192C16.9572 16.8432 16.8864 17.9051 16.1944 18.5525C15.5024 19.2 14.4381 19.2 12.3095 19.2H11.6908C9.56213 19.2 8.49781 19.2 7.8058 18.5525C7.11379 17.9051 7.043 16.8432 6.9014 14.7192L6.53345 9.19995' stroke='#005FAF' strokeWidth='1.5' strokeLinecap='round' />
                          <path d='M10 11.2L10.4 15.2' stroke='#005FAF' strokeWidth='1.5' strokeLinecap='round' />
                          <path d='M14.0001 11.2L13.6001 15.2' stroke='#005FAF' strokeWidth='1.5' strokeLinecap='round' />
                          <path d='M7.6001 7.20005C7.6448 7.20005 7.66715 7.20005 7.68742 7.19954C8.34617 7.18284 8.92732 6.76398 9.15147 6.1443C9.15837 6.12524 9.16543 6.10404 9.17957 6.06163L9.25724 5.82862C9.32354 5.62971 9.3567 5.53025 9.40067 5.44581C9.57611 5.10891 9.90069 4.87496 10.2758 4.81506C10.3698 4.80005 10.4746 4.80005 10.6843 4.80005H13.3159C13.5256 4.80005 13.6304 4.80005 13.7244 4.81506C14.0995 4.87496 14.4241 5.10891 14.5995 5.44581C14.6435 5.53025 14.6767 5.62971 14.743 5.82862L14.8206 6.06163C14.8347 6.10398 14.8418 6.12526 14.8487 6.1443C15.0729 6.76398 15.654 7.18284 16.3128 7.19954C16.333 7.20005 16.3554 7.20005 16.4001 7.20005' stroke='#005FAF' strokeWidth='1.5' />
                        </svg>
                      </Button>
                    )}
                  </Box>
                </Grid>
              </Grid>
            );
          })}

          <Button className='button-add' onClick={handleAddProperty}>
            <svg width='24' height='24' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'>
              <path d='M18.4001 12.0001L12.0001 12.0002M12.0001 12.0002H5.6001M12.0001 12.0002L12.0001 5.6001M12.0001 12.0002V18.4001' stroke='#005FAF' strokeWidth='1.5' strokeLinecap='round' />
            </svg>
            Thêm
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export default forwardRef(GeneralInformation);
