import React,{useState,useEffect} from 'react';
import { Typography, Grid, Box } from '@material-ui/core';

import {
    SelectOptionsFilter,SelectFieldNoSearch,
    SelectField,RangeDateSelect
} from '@helpers';
import useStyles from './styles';
import { optionsSelectFieldReportProfile } from '@constants/defaultValue';
import {colors} from '@constants/colors';
import {useSelector} from 'react-redux';
import {renderModelByKey} from '@commons/utils';

const HeaderSearchComponent = (props) => {
    const {
        handleChangeFilterWork,filterWork,
        handleSearchData
    }= props;
    const classes = useStyles();
    
    //state
    const [dataStaff,setDataStaff] = useState([]);
    const [dataService,setDataService] = useState([]);
    const [dataDepartment,setDataDepartment] = useState([]);
    const [dataSearch,setDataSearch]=useState({
        key:'',
        model:'',
        key_word:''
    })
    const [listSelect, setListSelect] = useState([]);
    const [dataOptions,setDataOptions] =useState([]);
    const [dataType,setDataType] =useState([]);
    const [dataCategory,setDataCategory] =useState([]);
    const [listDataSearch,setListDataSearch] =useState([]);

   //selector
    const listStaff = useSelector(state=>state?.personnel?.dataListPersonnel);
    const dataConfigInfo = useSelector(state=>state?.config?.dataConfigInfo);
    const dataListDepartment = useSelector(state=>state?.department?.dataListDepartment);
    const dataListTheme = useSelector(state=>state?.theme?.dataListTheme);
    const dataListCategory = useSelector(state=>state?.category?.dataListCategory);
    const dataSearchApi = useSelector(state=>state?.search?.dataSearch);
    const isLoadingSearch = useSelector(state=>state?.search?.status?.isLoading);

    useEffect(()=>{
        handleDataSearchApi()
    },[dataSearchApi])

    useEffect(() => {
        if(listStaff && listStaff.length>0){
            handleDataStaff();
        }
    }, [listStaff]);

    useEffect(() => {
        if(dataListDepartment && dataListDepartment.length>0){
            handleDataDepartment();
        }
    }, [dataListDepartment]);

    useEffect(() => {
        if(dataConfigInfo && dataConfigInfo?.total_record>0){
            handleDataConfigService();
        }
    }, [dataConfigInfo]);
    
    useEffect(() => {
        if(dataListTheme && Array.isArray(dataListTheme)){
            handleDataTheme();
        }
    }, [dataListTheme]);

    useEffect(() => {
        if(dataListCategory && Array.isArray(dataListCategory)){
            handleDataCategory();
        }
    }, [dataListCategory]);

    useEffect(() => {
        const timeOutId = setTimeout(() => {
           if(dataSearch?.model && dataSearch?.key_word){
               handleSearchData(dataSearch)
           }
        }, 1000);
        return () => clearTimeout(timeOutId);
    }, [dataSearch]);

    useEffect(() => {
        handleDefaultOption();
    }, []);
    
    //search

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

    const handleDefaultOption =()=>{
        const optionTmp=optionsSelectFieldReportProfile.filter(item=>item?.id<12);
        const optionLeftTmp=optionsSelectFieldReportProfile.filter(item=>item?.id>11);
        setListSelect(optionTmp);
        setDataOptions(optionLeftTmp);
    };

    const handleSearch=(key,value)=>{
            const modelSearch = renderModelByKey(key)
            setDataSearch({
                key:key,
                model:modelSearch,
                key_word:value
            })
    }

    const handleDataStaff =()=>{
        const dataTmp = [];
        listStaff.map(item=>{
            dataTmp.push({
                label:item?.name,
                value:item?.id
            });
        });
        setDataStaff(dataTmp);
    };

    const handleDataConfigService =()=>{
        const dataServiceTmp = [];
        dataConfigInfo?.list_service.map(item=>{
            dataServiceTmp.push({
                label:`[${item?.code}] - ${item?.name}`,
                value:item?.id
            });
        });
        setDataService(dataServiceTmp);
    };

    const handleDataTheme=()=>{
        const dataTypeTmp = [];
        dataListTheme.map(item=>{
            dataTypeTmp.push({
                label:`[${item?.code}] - ${item?.name}`,
                value:item?.id
            });
        });
        setDataType(dataTypeTmp);
    };

    const handleDataCategory=()=>{
        const dataCategoryTmp = [];
        dataListCategory.map(item=>{
            dataCategoryTmp.push({
                label:`[${item?.code}] - ${item?.name}`,
                value:item?.id
            });
        });
        setDataCategory(dataCategoryTmp);
    };

    const handleDataDepartment =()=>{
        const dataDepartmentTmp = [];
        dataListDepartment.map(item=>{
            dataDepartmentTmp.push({
                label:item?.name,
                value:item?.id
            });
        });
        setDataDepartment(dataDepartmentTmp);
    };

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
    
    //choose 
    const handleChooseOptions =(key,value)=>{
        if(value?.value){
            if(key=='created_by_ids' || key=='user_ids' ||
            key=='s_user_ids'){
                const checkUnique = dataStaff.findIndex(item=>item?.value ==value?.value)
                if(checkUnique==-1){
                    const dataTmp = dataStaff;
                    dataTmp.push(value)
                    setDataStaff(dataTmp)
                }
            }
            if(key=='partner_department_ids' || key=='author_department_ids' ||
            key=='assign_department_ids' ){
                const checkUnique = dataDepartment.findIndex(item=>item?.value ==value?.value)
                if(checkUnique==-1){
                    const dataTmp =dataDepartment
                    dataTmp.push(value)
                    setDataDepartment(dataTmp)
                }
            }
            if(key=='service_ids'){
                const checkUnique = dataService.findIndex(item=>item?.value ==value?.value)
                if(checkUnique==-1){
                    const dataTmp =dataService
                    dataTmp.push(value)
                    setDataService(dataTmp)
                }
            }
            if(key=='type_ids'){
                const checkUnique = dataType.findIndex(item=>item?.value ==value?.value)
                if(checkUnique==-1){
                    const dataTmp =dataType
                dataTmp.push(value)
                setDataType(dataTmp)
                }
            }
            if(key=='category_ids'){
                const checkUnique = dataCategory.findIndex(item=>item?.value ==value?.value)
                if(checkUnique==-1){
                    const dataTmp =dataCategory
                dataTmp.push(value)
                setDataCategory(dataTmp)
                }
            }
        }
        setListDataSearch([])
       return handleChangeFilterWork(key,value);
         
    };

    const handleThreadData=(key,keyField)=>{
        if( dataSearch?.key == keyField && dataSearch?.key_word){
           return listDataSearch
        }
        switch (key) {
        case 'listStaff':
            
            return dataStaff;
            
        case 'listService':
            return dataService;
            
        case 'listDepartment':
            return dataDepartment;
        
        case 'listType':
                return dataType;

        case 'listCategory':
                return dataCategory;

        default:
            return key;
        }
    };
    return (
        <div className={classes.headerContainer}>
            <Typography className={classes.headerSearchTitle}>Báo cáo công việc</Typography>
            <Grid container className={classes.headerSelect}>
                <Box style={{paddingBottom:12}}>
                    <SelectOptionsFilter handleChooseOptions={handleChooseVisible}
                        dataOptions={dataOptions} checkListItem={listSelect} 
                        isShowIconFilter/> 
                </Box>
                <Box style={{height:35,display:'flex',alignItems:'centers'}}>
                    <Typography style={{fontSize:16 ,fontWeight:'500',
                        color:colors?.black}}>Bộ lọc:&emsp;</Typography>
                </Box>
                {listSelect && Array.isArray(listSelect)
                        && listSelect.map((item,index) => ((
                            item?.key === 'approved_date' || item?.key === 'actual_completion_date'
                            || item?.key === 'date_created' ) ? (
                            <div style={{paddingBottom:5,marginRight:12}}>
                                <RangeDateSelect
                                    keyField={item?.key}
                                    txtPlaceHolder={item?.label}
                                    getValueRangeDate={handleChangeFilterWork}
                                />
                            </div>
                        ) : (
                            item?.isSearch ? 
                            <SelectField 
                                name={item?.key}
                                widthElement={item?.widthElement}
                                propStyles={{marginRight:12,paddingBottom:10}}
                                placeholder={item?.label}
                                data={handleThreadData(item?.data,item?.key)}
                                handleOnChange={handleChooseOptions}
                                defaultValue={filterWork?.value[item?.key][0]}
                                handleInputChange={handleSearch}
                                isSearching={isLoadingSearch}
                            />
                            :
                            <SelectFieldNoSearch
                            name={item?.key}
                            widthElement={item?.widthElement}
                            propStyles={{marginRight:12,paddingBottom:10}}
                            placeholder={item?.label}
                            data={handleThreadData(item?.data,item?.key) || item?.data}
                            handleOnChange={handleChooseOptions}
                            defaultValue={filterWork?.value[item?.key][0]}
                            /> 
                        ))
                        )}
            </Grid>
        </div>
    );    
};


export default HeaderSearchComponent;
