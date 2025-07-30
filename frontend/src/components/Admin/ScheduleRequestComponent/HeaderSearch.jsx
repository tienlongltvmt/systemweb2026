import React,{useState,useEffect} from 'react';
import { Typography, Grid, Box } from '@material-ui/core';
import { InputSearchComponent } from '@helpers';
import SearchButton from '@helpers/GroupButton/SearchButton';
import {
    SelectOptionsFilter,SelectFieldNoSearch,
    SelectField,RangeDateSelect
} from '@helpers';
import useStyles from './styles';
import { optionSelectFieldScheduleRequest } from '@constants/defaultValue';
import {colors} from '@constants/colors';
import {useSelector} from 'react-redux';
import {renderModelByKey} from '@commons/utils';
import ExportExcel from './ExportExcel';
import { convertDataListDescription } from '../../../constants/shared';
const HeaderSearchComponent = (props) => {
    const {handleChangeFilterWork,filterWork,handleSearchDataCategory,onClickSearch,filterListWork }= props;
    // eslint-disable-next-line no-undef
    const {innerWidth, innerHeight} = window;
    const classes = useStyles();

    //state
    const [listSelect, setListSelect] = useState([]);
    const [dataOptions,setDataOptions] =useState([]);
    const [dataCategory,setDataCategory] = useState([]);
    const [dataDepartment, setDataDepartment] = useState([]);
    const [dataSearch,setDataSearch]=useState({
        key:'',
        model:'',
        key_word:''
    });
    const [listDataSearch,setListDataSearch] =useState([]);

    //selector
    const listCategory = useSelector(state=>state?.scheduleRequest?.dataListRequestCategory);
    const dataListDepartment = useSelector(
        (state) => state?.department?.dataListDepartment
      );
    const isLoadingSearch = useSelector(state=>state?.search?.status?.isLoading);
    const dataSearchApi =useSelector(state=>state?.search?.dataSearch);

    useEffect(() => {
        handleDefaultOption();
    }, []);

    useEffect(()=>{
        handleDataSearchApi();
    },[dataSearchApi]);

    useEffect(() => {
        if(listCategory && Array.isArray(listCategory?.DATA)){
            handleDataCategory();
        }
    }, [listCategory]);

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if(dataSearch?.model && dataSearch?.key_word){
                handleSearchDataCategory(dataSearch);
            }
        }, 1000);
        return () => clearTimeout(timeOutId);
    }, [dataSearch]);

    useEffect(() => {
        if (dataListDepartment && dataListDepartment.length > 0) {
          handleDataDepartment();
        }
      }, [dataListDepartment]);

    const handleDefaultOption =()=>{
        const optionTmp=optionSelectFieldScheduleRequest.filter(item=>item?.id<3);
        const optionLeftTmp=optionSelectFieldScheduleRequest.filter(item=>item?.id>2);
        setListSelect(optionTmp);
        setDataOptions(optionLeftTmp);
    };
    
    const handleSearch=(key,value)=>{
        const modelSearch = renderModelByKey(key);
        setDataSearch({
            key:key,
            model:modelSearch,
            key_word:value
        });
    };
    const handleDataCategory =()=>{
      const dataTmp =  Array(listCategory?.DATA) && listCategory?.DATA?.length > 0 ? listCategory?.DATA.map(item=>{
           return {
                label:item?.name,
                value:item?.id,
                id:item?.id
            }
        }) : []
        setDataCategory(dataTmp);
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
        newChecked.sort(function (a, b) { return a?.id - b?.id; });
        setListSelect(newChecked);
    };
    
    const renderDefaultValue=(key,data)=>{
          return data?.value[key];
    };

    const handleDataDepartment = () => {
        const dataDepartmentTmp =
          dataListDepartment && convertDataListDescription(dataListDepartment);
        setDataDepartment(dataDepartmentTmp);
      };

    //choose 
    const handleChooseOptions =(key,value)=>{
        if(value?.value){
            if(key=='type_menu'){
                const checkUnique = dataCategory.findIndex(item=>item?.value ==value?.value);
                if(checkUnique==-1){
                    const dataTmp = dataCategory;
                    dataTmp.push(value);
                    setDataCategory(dataTmp);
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
        case 'listCategory':
            return dataCategory; 
        case 'listDepartment':
            return _.uniqBy(dataDepartment, 'id');

        default:
            return key;
        }
    };
    return (
        <div className={classes.headerContainer}>
            <Typography className={classes.headerSearchTitle}>Công việc định kỳ</Typography>
            <Grid container className={classes.headerSelect}>
                <Box style={{paddingBottom:15}}>
                    <SelectOptionsFilter handleChooseOptions={handleChooseVisible}
                        dataOptions={dataOptions} checkListItem={listSelect} 
                        isShowIconFilter/> 
                </Box>
                <Box style={{height:35,display:'flex',alignItems:'centers'}}>
                    <Typography style={{fontSize:16 ,fontWeight:'500',
                        color:colors?.black}}>Bộ lọc:&emsp;</Typography>
                </Box>
                {listSelect && Array.isArray(listSelect)
                        && listSelect.map((item,index) => (item?.key === 'rangeDate' && (
                            <div style={{paddingBottom:10,marginRight:12}}>
                                <RangeDateSelect
                                    getValueRangeDate={handleChangeFilterWork}
                                />
                            </div>
                        ) || (
                            item?.isSearch  ?
                                <SelectField 
                                    name={item?.key}
                                    length={isCheckScreen}
                                    widthElement={item?.widthElement}
                                    propStyles={{marginRight:12,paddingBottom:10}}
                                    placeholder={item?.label}
                                    data={handleThreadData(item?.data,item?.key)}
                                    handleOnChange={handleChooseOptions}
                                    defaultValue={renderDefaultValue(item?.key,filterListWork)}
                                    handleInputChange={handleSearch}
                                    isSearching={isLoadingSearch}
                                /> 
                                :
                                <SelectFieldNoSearch
                                    name={item?.key}
                                    length={isCheckScreen}
                                    widthElement={item?.widthElement}
                                    propStyles={{marginRight:12,paddingBottom:10}}
                                    placeholder={item?.label}
                                    data={item?.data}
                                    handleOnChange={handleChangeFilterWork}
                                    defaultValue={renderDefaultValue(item?.key,filterListWork)}
                                />
                        ))
                        )}
                          <div style={{ width: 220 }}>
                            <Box className={classes.BoxSearchInput}>
                              <InputSearchComponent placeholder="Nhập nội dung tìm kiếm" isShowIconSearch={false} onChangeSearch={(event) => handleChangeFilterWork('key_word', event)}/>
                            </Box>
                          </div>
                          <div  className={classes.boxSearchButton}>
                            <SearchButton onClick={onClickSearch}/>
                          </div>
            </Grid>
            <ExportExcel filterWork={filterWork} totalRecord={ Array.isArray(dataSearch) && dataSearch.length > 0 ? dataSearch[0].count_request : 0 }/>
        </div>
    );    
};


export default HeaderSearchComponent;
