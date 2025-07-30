import React,{useState,useEffect} from 'react';
import { Typography, Grid, Box } from '@material-ui/core';
import { InputSearchComponent } from '@helpers';
import SearchButton from '@helpers/GroupButton/SearchButton';
import {
    SelectOptionsFilter,SelectFieldNoSearch,
    SelectField,RangeDateSelect
} from '@helpers';
import useStyles from './styles';
import { optionsSelectField,optionsSelectFieldWorkCategory } from '@constants/defaultValue';
import {colors} from '@constants/colors';
import {useSelector} from 'react-redux';
import {renderModelByKey} from '@commons/utils';

const HeaderSearchComponent = (props) => {
    const {handleChangeFilterWork,filterWork,
        handleSearchDataStaff,onClickSearch,filterListWork, listDepartmentUser
     }= props;
    // eslint-disable-next-line no-undef
    const {innerWidth, innerHeight} = window;
    const classes = useStyles();

    //state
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

    useEffect(() => {
        handleDefaultOption();
    }, []);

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

    const handleDefaultOption =()=>{
        
        const defaultShow = ['filter_domain_user_id', 'filter_domain_created_by_id', 'filter_domain_department']
        const optionTmp=optionsSelectFieldWorkCategory.filter(item=> defaultShow.includes(item.key));
        const optionLeftTmp=optionsSelectFieldWorkCategory.filter(item=>
        !defaultShow.includes(item.key) && item.key !== 'rangeDate' && item.key !== 'filter_domain_request');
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
        newChecked.sort(function (a, b) { return a?.id - b?.id; });
        setListSelect(newChecked);
    };
    
    const renderDefaultValue=(key,data)=>{
        const {params =  {}} = data;
        const {value = {}} = params;
        //   return data?.value[key];
          return value[key];
    };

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
        case 'department': 
            return listDepartmentUser; 
        default:
            return key;
        }
    };
    useEffect(() => {
        const listener = event => {
          if (event.code === "Enter" || event.code === "NumpadEnter") {
            onClickSearch();
            event.preventDefault();
          }
        };
        document.addEventListener("keydown", listener);
        return () => {
          document.removeEventListener("keydown", listener);
        };
    }, [filterListWork]);
    return (
        <div className={classes.headerContainer}>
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
                                    handleInputChange={_.debounce(handleSearch, 300)}
                                    isSearching={isLoadingSearch}
                                /> 
                                :
                                <SelectFieldNoSearch
                                    name={item?.key}
                                    length={isCheckScreen}
                                    widthElement={item?.widthElement}
                                    propStyles={{marginRight:12,paddingBottom:10}}
                                    placeholder={item?.label}
                                    data={item.key === 'filter_domain_department' ? listDepartmentUser: item.data}
                                    handleOnChange={handleChangeFilterWork}
                                    defaultValue={renderDefaultValue(item?.key,filterListWork)}
                                />
                        ))
                        )}
                          <div  className={classes.boxSearchButton}>
                            <SearchButton onClick={onClickSearch}/>
                          </div>
            </Grid>
         
        </div>
    );    
};


export default HeaderSearchComponent;
