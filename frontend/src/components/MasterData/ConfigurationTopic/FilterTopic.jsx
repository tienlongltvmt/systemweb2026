import icons from "@assets/icon";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import TextFieldDefault from "@commons/TextFieldDefault";
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import React, { useEffect, useState } from "react";
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import ButtonSearch from '@components/MasterData/ButtonSearch';
import { commonApi } from "@services/apis/common";
import { getUserInfoAruze } from "@commons/storage";
import { convertDataList, formatDataValueToId } from "@constants/shared";
import CheckListField from '@newCommon/CheckListField';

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
    //service
    const [dataListService, setDataListService] = useState([]);
    const [dataSearchListService, setDataSearchListService] = useState([]);
    const [dataSearchService, setDataSearchService] = useState(null);
    const [isSearching, setIsSearching] = useState(false);
    const [isSearchSuccess, setIsSearchSuccess] = useState(false);
   

    const userInfo = getUserInfoAruze()?.login;
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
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

      useEffect(() => {
        const payload = {
          data:{
              login: userInfo,
              params: {
                filter_conditions: {
                  keyword: ""
                },
                limit: 20,
                page: 1,
              }, 
          },    
          key:"generic.service",
          method:"get_config_service_master_data",
        }
        commonApi(payload).then((res)=>{
          const { data = {} } = res
          const { result = {} } = data
          const { DATA  } = result
          if(result.RESULT === 'SUCCESS'){
            const newArr = convertDataList(DATA.records);
            setDataListService(newArr);
          }
        }).finally(()=>{
            setIsSearchSuccess(true);
            setIsSearching(false);
        })
    }, [])

      const onChangeSearch = (params) => {
        if (!_.isEmpty(String(params.inputValue))) {
            setIsSearching(true);
            setDataSearchService(params.inputValue);
        }
        if (_.isEmpty(String(params.inputValue))) {
            setIsSearching(false);
            setDataSearchService(null);
            setDataSearchListService([]);
            setIsSearchSuccess(true);
        }
    };

    useEffect(() => {
        if (!_.isEmpty(dataSearchService)) {
            const timeOutId = setTimeout(() => {
                const payload = {
                    data:{
                        login: userInfo,
                        params: {
                            filter_conditions: {
                            keyword: dataSearchService
                            },
                            limit: 20,
                            page: 1,
                        },    
                    },    
                    key:"generic.service",
                    method:"get_config_service_master_data",
                  }
                  commonApi(payload).then((res)=>{
                    const { data = {} } = res
                    const { result = {} } = data
                    const { DATA  } = result
                    if(result.RESULT === 'SUCCESS'){
                      const newArr = convertDataList(DATA.records);
                      setDataSearchListService(newArr);
                    }
                  }).finally(()=>{
                    setIsSearchSuccess(true);
                    setIsSearching(false);
                  })
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [dataSearchService])

    const listConvertService = !_.isEmpty(dataSearchListService) && isSearchSuccess
    ? dataSearchListService
    : dataListService;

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
                        <SelectFieldSearch
                            name={'service_ids'}
                            placeholder="Chọn nhóm chức năng"
                            label="Nhóm chức năng"
                            control={control}
                            error=''
                            dataOption={isSearching ? [] : listConvertService}
                            value={service}
                            setValue={(val) => { setService(val); onClickSearch({ service: val, classify }); }}
                            isClearable={true}
                            onChangeSearch={_.debounce(onChangeSearch, 20)}
                            isSearching={isSearching}
                            labelMarginBottom={12}
                            isMulti={true}
                        />
                    </Box>
                    <Box width={250}>
                    <TextFieldDefault
                            name='contentSearch'
                            error=''
                            control={control}
                            title='Chức năng nhiệm vụ'
                            placeholder='Nhập mã hoặc tên chức năng nhiệm vụ'
                            value={contentSearch}
                            setValue={setContentSearch}
                            labelMarginBottom={12}
                            customTitleStyle={{
                                color: '#151515',
                                fontSize: 14,
                                fontWeight: 500
                            }}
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
                    <Box>
                        <ButtonSearch
                            style={{
                                width: 'auto'
                            }}
                            styleTitle={{
                                color: '#fff'
                            }}
                            title='Tìm kiếm' 
                            onClick={onClickSearch}
                        >
                        </ButtonSearch>
                    </Box>
                </Grid>
            </Box>
    )
}

export default FilterTopic;