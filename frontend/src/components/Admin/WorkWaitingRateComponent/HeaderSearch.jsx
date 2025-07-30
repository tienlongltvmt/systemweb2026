import React,{useState,useEffect} from 'react';
import { Grid ,Box,Typography} from '@material-ui/core';
import {
    SelectOptionsFilter,SelectFieldNoSearch,
    SelectField,RangeDateSelect
} from '@helpers/index';
import useStyles from './styles';
import {
    optionsSelectFieldWaitingRate,optionsFilterWork,typeWork
} from '@constants/defaultValue';
import {colors} from '@constants/colors';
import {useSelector} from 'react-redux';
import {renderModelByKey} from '@commons/utils';
import { InputSearchComponent } from '@helpers';
import SearchButton from '@helpers/GroupButton/SearchButton';
import { useTranslation } from 'react-i18next';

const HeaderSearchComponent = (props) => {
    const {handleChangeFilterWork, filterWork,handleSearchDataStaff, onClickSearch} = props;
    const {t} = useTranslation();
    const classes = useStyles();
    // eslint-disable-next-line no-undef
    const {innerWidth, innerHeight} = window;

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
    const listStaff = useSelector(state=>state?.personnel?.dataListPersonnel);
    const isLoadingSearch = useSelector(state=>state?.search?.status?.isLoadingStaff);
    const dataSearchApi =useSelector(state=>state?.search?.dataStaffSearch);

    const isCheckScreen =  innerWidth >1024 ?5 : (
        innerWidth<1024 && innerWidth >900 ? 4 : 3
    );

    useEffect(() => {
        handleDefaultOption();
    }, []);
    
    useEffect(()=>{
        handleDataSearchApi();
    },[dataSearchApi]);

    useEffect(() => {
        if(listStaff && listStaff.length>0){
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
        const optionTmp=optionsSelectFieldWaitingRate.filter(item=>item?.id<4);
        const optionLeftTmp=optionsSelectFieldWaitingRate.filter(item=>item?.id>3);
        setListSelect(optionTmp);
        setDataOptions(optionLeftTmp);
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

    const handleSearch=(key,value)=>{
        const modelSearch = renderModelByKey(key);
        setDataSearch({
            key:key,
            model:modelSearch,
            key_word:value
        });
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
            
        default:
            return key;
        }
    };
    
    return (
        <div className={classes.headerContainer}>
            <Typography className={classes.headerSearchTitle}>{t('cho_danh_gia')}</Typography>
            <Grid container className={classes.headerSelect}>
                <Box style={{paddingBottom:15}}>
                    <SelectOptionsFilter handleChooseOptions={handleChooseVisible}
                        dataOptions={dataOptions} checkListItem={listSelect}
                        isShowIconFilter /> 
                </Box>
                <Box style={{height:35,display:'flex',alignItems:'centers'}}>
                    <Typography style={{fontSize:16 ,fontWeight:'500',
                        color:colors?.black}}>Bộ lọc:&emsp;</Typography>
                </Box>
                {listSelect && Array.isArray(listSelect)
                        && listSelect.map((item,index) =>((item?.key === 'rangeDate')
                            ? (
                                <div style={{paddingBottom:8,marginRight:12}}>
                                    <RangeDateSelect
                                        sx={{paddingTop:'5px'}}
                                        getValueRangeDate={handleChangeFilterWork}
                                    />
                                </div>
                            ) : (
                                item?.isSearch  ?
                                    <SelectField 
                                        name={item?.key}
                                        length={isCheckScreen}
                                        widthElement={item?.widthElement}
                                        propStyles={{marginRight:12,paddingBottom:10}}
                                        placeholder={item?.label}
                                        data={handleThreadData(item?.data,item?.key)}
                                        handleOnChange={handleChooseOptions}
                                        defaultValue={renderDefaultValue(item?.key,filterWork)}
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
                                        defaultValue={renderDefaultValue(item?.key,filterWork)}
                                    />
                            ))
                        )}
                         <div style={{ width: 220, marginRight:12 }}>
                            <Box className={classes.BoxSearchInput}>
                              <InputSearchComponent isShowIconSearch={false} placeholder="Nhập nội dung tìm kiếm" onChangeSearch={(event) => handleChangeFilterWork('key_word', event)}/>
                            </Box>
                          </div>
                          <div className={classes.boxSearchButton}>
                            <SearchButton onClick={onClickSearch}/>
                          </div>
            </Grid>
        </div>
    );    
};
export default HeaderSearchComponent;
