import React,{useState,useEffect} from 'react';
import { Typography, Grid, Box } from '@material-ui/core';
import { InputSearchComponent } from '@helpers';
import SearchButton from '@helpers/GroupButton/SearchButton';
import {
    SelectOptionsFilter,SelectFieldNoSearch,
    SelectField,RangeDateSelect
} from '@helpers';
import useStyles from './styles';
import { optionsSelectFieldWorkCompleted } from '@constants/defaultValue';
import {colors} from '@constants/colors';
import {useDispatch, useSelector} from 'react-redux';
import {renderModelByKey} from '@commons/utils';
import * as commonActions from '@actions/common';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataList } from '@constants/shared';

const fieldProject = [{ data: [],
    id: 999,
    isSearch: true,
    key: "project_id",
    label: "Dự án",
    widthElement:200
}]

const HeaderSearchComponent = (props) => {
    const {handleChangeFilterWork,filterWork,handleSearchDataStaff,onClickSearch,filterListWork,checkView,initFilter, setCheckSaveFilter, setValueDate, valueDate }= props;
    // eslint-disable-next-line no-undef
    const {innerWidth, innerHeight} = window;
    const classes = useStyles();
    //state
    // dispatch
    const dispatch = useDispatch();
    // 
    const userInfoAruze = getUserInfoAruze();
    // 
    const [isSearching, setIsSearching] = React.useState(false);
    const [listSelect, setListSelect] = useState([]);
    const [dataOptions,setDataOptions] =useState([]);
    const [dataStaff,setDataStaff] = useState([]);
    const [dataSearch,setDataSearch]=useState({
        key:'',
        model:'',
        key_word:''
    });
    const [listDataSearch,setListDataSearch] =useState([]);

    //selector
    const listStaff = useSelector(state=>state?.assignCode?.ListEmployee);
    const isLoadingSearch = useSelector(state=>state?.search?.status?.isLoadingStaff);
    const dataSearchApi =useSelector(state=>state?.search?.dataStaffSearch);

     // useSelector data
    const dataCommon = useSelector((state) => state.common.dataCommon);
    const statusCommon = useSelector((state) => state.common.status);
    const dataSearchCommon = useSelector((state) => state.common.dataSearch);
    const convertCommonData =
        !_.isEmpty(dataCommon) && dataCommon.length > 0
        ? convertDataList(dataCommon, true)
        : [];
    const dataOption =
        !_.isEmpty(dataSearchCommon) && dataSearchCommon.length > 0
        ? convertDataList(dataSearchCommon, true)
        : convertCommonData;
    //

    useEffect(() => {
        handleCheckViewShowField();
    }, [checkView]);

    useEffect(() => {
        handleDefaultOption();
    },[])

    useEffect(()=>{
        handleDataSearchApi();
    },[dataSearchApi]);

    useEffect(() => {
        if(listStaff && Array.isArray(listStaff?.MESSAGE)){
            handleDataStaff();
        }
    }, [listStaff]);

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if(dataSearch?.model && dataSearch?.key_word){
                handleSearchDataStaff(dataSearch);
            }
        }, 1000);
        return () => clearTimeout(timeOutId);
    }, [dataSearch]);

    const handleDefaultOption = async()=>{
        const optionTmp=optionsSelectFieldWorkCompleted.filter(item=>item?.id<3);
        const optionLeftTmp=optionsSelectFieldWorkCompleted.filter(item=>item?.id>2 && item.key !== 'filter_domain_department');
        setListSelect(checkView === 'flat' ? [...optionTmp,...optionsSelectFieldWorkCompleted.filter(item=>item.key === 'filter_domain_user_id')] : optionTmp);
        setCheckSaveFilter(checkView === 'flat' ? [...optionTmp,...optionsSelectFieldWorkCompleted.filter(item=>item.key === 'filter_domain_user_id')] : optionTmp);
        setDataOptions([...optionLeftTmp,...fieldProject]);
    };
    
    const handleCheckViewShowField = () => {
        const optionTmp=optionsSelectFieldWorkCompleted.filter(item=>item?.id<3);
        const listKeySelected = Object.keys(filterListWork?.params?.value);
        let selected;
        selected = optionsSelectFieldWorkCompleted.filter((item) => listKeySelected?.includes(item.key))  
        selected = _.uniqBy([...optionTmp,...selected],'id')
        setListSelect(selected)
    }
    const handleSearch=(key,value)=>{
        const modelSearch = renderModelByKey(key);
        setDataSearch({
            key:key,
            model:modelSearch,
            key_word:value
        });
    };
    const handleDataStaff =()=>{
      const dataTmp =  Array(listStaff?.MESSAGE) && listStaff?.MESSAGE?.length > 0 ? listStaff?.MESSAGE.map(item=>{
           return {
                label:item?.name,
                value:item?.id,
                id:item?.id
            }
        }) : []
        setDataStaff(dataTmp);
    };

    const handleDataSearchApi=()=>{
        const dataSearchTmp = [];
        !_.isEmpty(dataSearchApi) && dataSearchApi.map(item=>{
            dataSearchTmp.push({
                label:item?.name,
                value:item?.id
            });
        });
        setListDataSearch(dataSearchTmp);
    };

    const isCheckScreen =  innerWidth >1024 ?6 : (
        innerWidth<1024 && innerWidth >900 ? 5 : 4
    );
    const handleChooseVisible = (value) => () => {
        const currentIndex = listSelect.findIndex((item=>item?.key == value?.key));
        let newChecked = [...listSelect];
        if (currentIndex === -1) {
            newChecked.push(value);
        } else {
            newChecked.splice(currentIndex, 1);
        }
        // newChecked.sort(function (a, b) { return a?.id - b?.id; });
        setListSelect(newChecked);
        setCheckSaveFilter(newChecked);
    };
    
    const renderDefaultValue=(key,data)=>{
        const {params =  {}} = data;
        const {value = {}} = params;
          return value[key];
    };

    const defaultValueDate = (key,value) => {
        switch(key){
            case 'rangeDate':
            case 'deadline_date':
                return value?.params?.value[key];

            default: return
        }
    }

    //choose 
    const handleChooseOptions =(key,value)=>{
        if(value?.value){
            if(key=='filter_domain_created_by_id' ||
            key=='filter_domain_user_id'){
                const checkUnique = dataStaff.findIndex(item=>item?.value ==value?.value);
                if(checkUnique==-1){
                    const dataTmp = dataStaff;
                    dataTmp.push(value);
                    setDataStaff(dataTmp);
                }
            }
        }
        return handleChangeFilterWork(key,value);
    };
    const handleThreadData=(key,keyField)=>{
        if( dataSearch?.key == keyField && dataSearch?.key_word){
            return listDataSearch;
        }
        switch (key) {
        case 'listStaff':
            return dataStaff; 
        default:
            return key;
        }
    };

    const getKeyByFiledName = (key) => {
        switch (key) {
            case 'project_id':
                return 'bas.project.management'
            default:
            return
        }
    }
    
    useEffect(()=>{
        handleGetDataCommon()
    },[])

    const handleGetDataCommon = () => {
        const { actionCommonRequest } = commonActions;
        let payload = {}
        payload = {
            login:userInfoAruze.login,
            params: {
              args: [],
              limit:20,
            },
        };
        dispatch(actionCommonRequest({ data: payload, key:'bas.project.management', method: 'search' }));
    };
    //  sử dụng search filed
  const handleSearchCommon = (data) => {
    const { value: inputValue, key: fieldName} = data;

    if (!_.isEmpty(String(inputValue))) {
      setIsSearching(true);

      let keySearch = ''
      keySearch = getKeyByFiledName(fieldName);
      setParamsSearchCommon({
        key_word: String(inputValue).trim(),
        key: keySearch,
      });
    }
    if (_.isEmpty(String(inputValue))) {
      setParamsSearchCommon({
        key_word: '',
        key: '',
      });
      dispatch(commonActions.actionRestDataSearch());
    }
  };
  //param search common field
  const [paramsSearchCommon, setParamsSearchCommon] =  useState({
    key_word: '',
    key: '',
  });
  // effect check search bởi keyword và filed name
  useEffect(() => {
    if (!_.isEmpty(paramsSearchCommon.key_word) && !_.isEmpty(paramsSearchCommon.key)) {
      const timeOutId = setTimeout(() => {
        const { actionCommonSearchRequest } = commonActions;
        let payloadSearch = {}
        payloadSearch = {
          login: userInfoAruze.login,
          params: {
            args: [['name', 'ilike', paramsSearchCommon?.key_word]],
            limit:20,
          },
        };
        if(paramsSearchCommon.key === 'bas.project.management' ) {
            payloadSearch.params.args = ["|", ['name', 'ilike', paramsSearchCommon?.key_word],['code', 'ilike', paramsSearchCommon?.key_word]]
        }
        return dispatch(
          actionCommonSearchRequest({
            data: payloadSearch,
            key: paramsSearchCommon.key,
            method: 'search',
          })
        );
      }, 700);
      return () => clearTimeout(timeOutId);
    }
    }, [paramsSearchCommon]);

    useEffect(() => {
        const isGetSearch = statusCommon;
        if (isGetSearch) {
        setIsSearching(false);
        }
    }, [statusCommon]);
    const showOptionsSearch = (item) => {
        if (isSearching || isLoadingSearch ) return []
        if (item?.key === 'project_id') return dataOption
        return handleThreadData(item?.data,item?.key)
    }  

    useEffect(()=> {
        if(_.get(filterListWork?.params?.filter_conditions,'project_id',false) !==false){
            let list = [];
            if(Array.isArray(listSelect) && listSelect?.length > 0){
                list = [...listSelect];
            }else{
                const optionTmp=optionsSelectFieldWorkCompleted.filter(item=>item?.id<3);
                list = [...optionTmp,...fieldProject]
            }
            setListSelect(list)
        }
},[filterListWork.params.filter_conditions])

useEffect(() => {
    if(initFilter){
      setListSelect(initFilter?.checkSaveView)
    }
}, [initFilter])
    return (
        <div className={classes.headerContainer}>
            <Typography className={classes.headerSearchTitle}>Tra cứu công việc</Typography>
            <Grid container className={classes.headerSelect}>
                <Box style={{paddingBottom:15, marginTop:25}}>
                    <SelectOptionsFilter handleChooseOptions={handleChooseVisible}
                        dataOptions={dataOptions} checkListItem={listSelect} 
                        isShowIconFilter/> 
                </Box>
                <Box style={{height:35,display:'flex',alignItems:'centers', marginTop:25}}>
                    <Typography style={{fontSize:16 ,fontWeight:'500',
                        color:colors?.black}}>Bộ lọc:&emsp;</Typography>
                </Box>
                {listSelect && Array.isArray(listSelect)
                        && listSelect.map((item,index) => ((item?.key === 'rangeDate' || item?.key === 'deadline_date') && (
                            <div style={{paddingBottom:18,marginRight:12}}>
                                <Typography style={{ paddingBottom: 7, paddingTop: 3}}>{item?.label}</Typography>
                                <RangeDateSelect
                                    sx={{paddingTop:'5px'}}
                                    keyField={item?.key}
                                    getValueRangeDate={handleChangeFilterWork}
                                    valueDate={defaultValueDate(item?.key,filterListWork)}
                                />
                            </div>
                        ) || (
                            item?.isSearch ?
                            <div style={{marginRight:12,paddingBottom:10}}>
                                <Typography>{item?.label}</Typography>
                                <SelectField 
                                    name={item?.key}
                                    length={isCheckScreen}
                                    widthElement={item?.widthElement}
                                    data={showOptionsSearch(item)}
                                    handleOnChange={handleChooseOptions}
                                    defaultValue={renderDefaultValue(item?.key,filterListWork)}
                                    handleInputChange={(key,value)=>item?.key ==='project_id' ? handleSearchCommon({key,value}) : handleSearch(key,value)}
                                    isSearching={isSearching || isLoadingSearch }
                                />
                            </div>
                                :
                            <div style={{marginRight:12,paddingBottom:10}}>
                                <Typography>{item?.label}</Typography>
                                <SelectFieldNoSearch
                                    name={item?.key}
                                    length={isCheckScreen}
                                    widthElement={item?.widthElement}
                                    data={item?.data}
                                    handleOnChange={handleChangeFilterWork}
                                    defaultValue={renderDefaultValue(item?.key,filterListWork)}
                                />
                            </div>
                        ))
                        )}
                          <div style={{ width: 220, marginRight:12,paddingBottom:10 }}>
                            <Box className={classes.BoxSearchInput}>
                                <Typography style={{ paddingBottom: 7, paddingTop: 3}}>Nhập nội dung tìm kiếm</Typography>
                              <InputSearchComponent isShowIconSearch={false} onChangeSearch={(event) => handleChangeFilterWork('key_word', event)} value={renderDefaultValue('key_word',filterListWork)}/>
                            </Box>
                          </div>
                          <div style={{paddingTop: 20}} className={classes.boxSearchButton}>
                            <SearchButton onClick={onClickSearch}/>
                          </div>
            </Grid>
        </div>
    );    
};


export default HeaderSearchComponent;
