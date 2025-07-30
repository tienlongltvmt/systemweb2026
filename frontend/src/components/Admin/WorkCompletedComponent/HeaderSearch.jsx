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
import {useSelector} from 'react-redux';
import {renderModelByKey} from '@commons/utils';
import ExportExcel from './ExportExcel';
const HeaderSearchComponent = (props) => {
    const {handleChangeFilterWork,filterWork,handleSearchDataStaff,onClickSearch,filterListWork,checkView }= props;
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
    }, [checkView]);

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
        const optionTmp=optionsSelectFieldWorkCompleted.filter(item=>item?.id<3);
        const optionLeftTmp=optionsSelectFieldWorkCompleted.filter(item=>item?.id>2 && item.key !== 'filter_domain_department');

        setListSelect(checkView === 'flat' ? [...optionTmp,...optionsSelectFieldWorkCompleted.filter(item=>item.key === 'filter_domain_user_id')] : optionTmp);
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
        // newChecked.sort(function (a, b) { return a?.id - b?.id; });
        setListSelect(newChecked);
    };
    
    const renderDefaultValue=(key,data)=>{
          return data?.value[key];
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

        default:
            return key;
        }
    };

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
                                    data={handleThreadData(item?.data,item?.key)}
                                    handleOnChange={handleChooseOptions}
                                    defaultValue={renderDefaultValue(item?.key,filterListWork)}
                                    handleInputChange={handleSearch}
                                    isSearching={isLoadingSearch}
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
                              <InputSearchComponent isShowIconSearch={false} onChangeSearch={(event) => handleChangeFilterWork('key_word', event)}/>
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
