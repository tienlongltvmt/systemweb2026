import icons from "@assets/icon";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import InputSearchComponent from "@commons/InputSearchComponent";
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import React, { useEffect, useState } from "react";
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import Button from '@newCommon/Button';
import { commonApi } from "@services/apis/common";
import { getUserInfoAruze } from "@commons/storage";
import { convertDataList, formatDataValueToId } from "@constants/shared";
import CheckListField from '@newCommon/CheckListField';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import NewTopicTreeSelect from '@commons/NewTopicTreeSelect';
import * as _ from 'lodash';
import { getConfigInfoApi } from '@services/apis/config';

      const listClassifyOptions =
      [
          {
              id: 1,
              value: 'is_fund',
              label: 'Có ngân sách',
          },
          {
              id: 2,
              value: "key_topic",
              label: 'Chức năng nhiệm vụ trọng tâm',
          },
          {
              id: 3,
              value: "protected",
              label: 'Dành cho hồ sơ mật',
          },
      ]

const FilterTopic = (props) => {
    const { onClickSearch, service, active, contentSearch, setService, setContentSearch, setActive , classify, setClassify, } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze()?.login;

    const {
        formState: { errors },
        handleSubmit,
        control,
        watch,
        setValue,
    } = useForm({
        resolver: yupResolver({}),
        defaultValues: {
            service_ids: service || null,
            type_id: contentSearch || null,
        },
    });

    useEffect(() => {
        setValue('service_ids', service || null);
    }, [service, setValue]);

    useEffect(() => {
        setValue('type_id', contentSearch || null);
    }, [contentSearch, setValue]);

    const listOptionAction = [
        {
          value: 'none',
          label: 'Tất cả',
        },
        {
          value: 'true',
          label: 'Hiệu lực',
        },
        {
          value: 'false',
          label: 'Hết hiệu lực',
        },
      ];


    const handleChangeClassify = (value, item) => {
      const valueIds = formatDataValueToId(value.filter((i) => i.id !== 0));
      const dataIds = formatDataValueToId(listClassifyOptions);
      const isEqual = _.isEqual(valueIds,dataIds);

      if(item?.id === 0 && !isEqual){
         return setClassify(listClassifyOptions);
      }

      if(item?.id === 0 && isEqual){
          return setClassify([]);
      }
      setClassify(value);
  };

    return (
        <Box>
                <Grid container className={classes.container}>
                    <Box width={250}>
                        <CheckListField
                            options={listClassifyOptions}
                            value={classify}
                            onApply={(vals) => {
                                setClassify(vals);
                                onClickSearch({ classify: vals, service, active });
                            }}
                            hasSelectAll={true}
                            isLoading={false}
                            label='Phân loại'
                            placeholder='Chọn phân loại'
                            labelProps={{ marginBottom: 12 }}
                        />
                    </Box>
                    <Box width={250}>
                        <SelectWithPagination
                            name={'service_ids'}
                            placeholder="Chọn nhóm chức năng"
                            label="Nhóm chức năng"
                            control={control}
                            error=''
                            value={service}
                            setValue={(val) => { 
                                const serviceValue = val || null;
                                setService(serviceValue); 
                                setValue('service_ids', serviceValue);
                                setValue('type_id', null);
                                setContentSearch(null);
                                onClickSearch({ service: serviceValue, classify }); 
                            }}
                            isClearable={true}
                            labelMarginBottom={12}
                            isMulti={false}
                            apiConfig={{
                                customApi: getConfigInfoApi,
                                transformData: (response) => {
                                    const records = response?.data?.result?.info_request?.list_service || [];
                                    return convertDataList(records);
                                },
                                buildParams: (page, limit, search) => ({
                                    login: userInfo,
                                    limit,
                                    page,
                                    type_menu: 'cms',
                                    config_type: 'service',
                                    check_config_request_rule: true,
                                    ...(search ? { key_word: search, keyword: search } : {}),
                                }),
                                errorMessage: 'Đã có lỗi khi lấy danh sách nhóm chức năng'
                            }}
                        />
                    </Box>

                    <Box width={250}>
                        <NewTopicTreeSelect
                            require={false}
                            handleChange={(val) => { 
                                setContentSearch(val); 
                                onClickSearch({ type_id: val, service, classify, keyword: val?.label || val?.name || '' }); 
                            }}
                            control={control}
                            serviceId={service && (service.id || service.value) ? service : null}
                            name='type_id'
                            id='type_id'
                            typeMenu='cms'
                            checkConfigRequestRule={false}
                            readOnly={!service || (!service?.id && !service?.value)}
                            textFieldStyle={{
                                minHeight: 42,
                                height: 42,
                            }}
                            styleLabel={{
                                fontSize: 14,
                                fontWeight: 500,
                                marginBottom: 12,
                            }}
                            errors={errors}
                            closeIconPosTop={14}
                        />
                    </Box>
                    <Box width={250}>
                       <SelectFieldSearch
                            name={'active'}
                            placeholder="Trạng thái"
                            label="Trạng thái"
                            control={control}
                            error=''
                            dataOption={listOptionAction}
                            value={active}
                            setValue={(val) => { setActive(val); onClickSearch({ active: val, classify, service }); }}
                            isClearable={false}
                            labelMarginBottom={12}
                        />
                    </Box>
                    <Box display="flex" alignItems="flex-end">
                        <Button
                            size='small'
                            width={110}
                            height={40}
                            backgroundColor={'#669FCF'}
                            onClick={onClickSearch}
                        >
                            <span style={{ color: '#fff', fontWeight: 500 }}>Tìm kiếm</span>
                        </Button>
                    </Box>
                </Grid>
            </Box>
    )
}

export default FilterTopic;