import React,{useState,useEffect} from 'react';
import { Grid ,Box,Typography} from '@material-ui/core';
import {
    SelectOptionsFilter,SelectFieldNoSearch,
    SelectField,RangeDateSelect
} from '@helpers/index';
import useStyles from './styles';
import {
    optionsSelectFieldListProject
} from '@constants/defaultValue';
import {colors} from '@constants/colors';
import {useSelector} from 'react-redux';
import {renderModelByKey} from '@commons/utils';
import { InputSearchComponent } from '@helpers';
import SearchButton from '@helpers/GroupButton/SearchButton';
import GroupButton from '@helpers/GroupButton';
import ExportExcel from '@helpers/GroupButton/ButtonExport';
import { LoadingHelper } from '@helpers/index';
import DialogComponent from '@helpers/DialogComponent';
import { UploadFileHelper } from '@helpers/';
import Button from '@material-ui/core/Button';
import { useForm } from 'react-hook-form';
import ErrorIcon from '@assets/icon/ErrorIcon.svg';
import { getUserInfoAruze } from '@commons/storage';
import { API_DOWNLOAD_PROJECT, API_EXPORT_PROJECT } from '@services/types/apiEndPoint';
import { ExportExcelAction } from '@commons/export';
import { useHistory } from 'react-router';
import SuccessIcon from '@assets/icon/SuccessIcon.svg';
import { PATH_ROUTE } from '@constants/pathRoute';

const HeaderSearchComponent = (props) => {
    const {handleChangeFilterWork, filterWork,handleSearchData, onClickSearch, onCloseDialog,
           open,handleChangeFile,submitFile, isDisable, openImportSucess, handleClickImport, isLoading,
           downloadErrorFile,handlePopupOpenActive} = props;
    const { ImportExcel, DownloadButton, CreateButton, ButtonDelete } =
    GroupButton;
    const classes = useStyles();
    // eslint-disable-next-line no-undef
    const {innerWidth, innerHeight} = window;

    //state
    const [listSelect, setListSelect] = useState([]);
    const [dataOptions,setDataOptions] =useState([]);
    const [dataProjectType,setDataProjectType] = useState([]);
    const [dataProjectUser,setDataProjectUser] = useState([]);
    const [dataProjectDepartment,setDataProjectDepartment] = useState([]);
    const [dataProjectStatus,setDataProjectStatus] = useState([]);
    const [dataSearch,setDataSearch]=useState({
        key:'',
        model:'',
        key_word:''
    });
    const [listDataSearch,setListDataSearch] =useState([]);
    const [isProject, setIsProject] = useState(true);
    const typeFileAccept = '.xls, .xlsx';
    const [hasError, setHasError] = React.useState(false);
    const { setValue } = useForm();
    const isUploadFile = useSelector(
        (state) => state?.project?.status?.isUploadFile
      );
    const totalRecordError = useSelector((state) => state?.project?.total_records); 
    const legalRecord = useSelector((state) => state?.project?.legal_records);
    const totalRecord = useSelector((state) => state?.project?.dataUploadFile?.total_records);
    const illegalRecord = useSelector(
      (state) => state?.project?.illegal_records
    );
    const descriptionError = useSelector((state) => state?.project?.reason);
    const errorId = useSelector((state) => state?.project?.error_id);
    const [listDepartmentNoSearch, setListDepartmentNoSearch] = useState([]);
    const [listProjectUserNoSearch, setListProjectUserNoSearch] = useState([]);
    const [listProjectTypeNoSearch, setListProjectTypeNoSearch] = useState([]);
    //selector
    const listProjectType = useSelector(state=>state?.project?.dataListProjectType?.records);
    const listProjectUser = useSelector(state=>state?.project?.dataListProjectUser?.records);
    const listProjectDepartment = useSelector(state=>state?.project?.dataListProjectDepartment?.records);
    const listProjectStatus = useSelector(state=>state?.common?.dataStatus);
    const isLoadingSearch = useSelector(state=>state?.project?.status?.isLoadingSearch);
    const dataSearchApi =useSelector(state=>state?.project?.dataListProjectDepartment?.records);
    const [isLoadingExport, setIsLoadingExport] = useState(false);
    const history = useHistory();

    const isCheckScreen =  innerWidth >1024 ?5 : (
        innerWidth<1024 && innerWidth >900 ? 4 : 3
    );
    const userInfoAruze = getUserInfoAruze();

    const API_END_POINT = process.env.URL_API.substring(
        0,
        process.env.URL_API.length - 3
      );
    const FILE_DOWNLOAD =
    API_END_POINT +
    'ai_project/static/import_template/du-an-template.xlsx';

    const handleDownload = () => {
     window.open(FILE_DOWNLOAD);
    };

    const listAllowTypeFile = [
        'application/excel',
        'application/vnd.ms-excel',
        'application/x-excel',
        'application/x-msexcel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];

    const handleExportExcel = () => {
      const paramRequest = {
        login: userInfoAruze?.login,
        service: filterWork?.filter_condition?.service_ids,
        keyword: filterWork?.keyword,
        active: filterWork?.active
      }
      setIsLoadingExport(true);
  
      if (filterWork?.active && filterWork?.active === 'none') {
        delete paramRequest.active
      }
      ExportExcelAction(paramRequest, userInfoAruze, API_EXPORT_PROJECT, API_DOWNLOAD_PROJECT, 'Danh sách dự án', setIsLoadingExport);
    }

    useEffect(() => {
        handleDefaultOption();
    }, []);
    
    useEffect(()=>{
        handleDataSearchApi();
    },[dataSearchApi]);

    useEffect(() => {
        setValue('isDisable', false);
      }, []);

    useEffect(() => {
        if(listProjectType && listProjectType.length>0){
            handleDataProjectType();
            if(_.isEmpty(String(dataSearch.key_word))){
              handleDataProjectTypeNoSearch()
            }
        }
    }, [listProjectType]);

    useEffect(() => {
        if(listProjectUser && listProjectUser.length>0){
            handleDataProjectUser();
            if(_.isEmpty(String(dataSearch.key_word))){
              handleDataProjectUserNoSearch()
            }
        }
    }, [listProjectUser]);

    useEffect(() => {
        if(listProjectDepartment && listProjectDepartment.length>0){
            handleDataProjectDepartment();
            if(_.isEmpty(String(dataSearch.key_word))){
              handleDataDepartmentNoSearch()
            }
        }
    }, [listProjectDepartment]);

    useEffect(() => {
      if(listProjectStatus && listProjectStatus.length>0){
        handleDataProjectStatus();
      }
    }, [listProjectStatus]);

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if(dataSearch?.key_word){
               handleSearchData(dataSearch);
             }
        }, 1000);
        return () => clearTimeout(timeOutId);
    }, [dataSearch]);

    const handleDefaultOption =()=>{
        const optionTmp=optionsSelectFieldListProject.filter(item=>item?.id<3);
        const optionLeftTmp=optionsSelectFieldListProject.filter(item=>item?.id>2);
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

    const handleDataProjectType =()=>{
        const dataTmp = [];
        listProjectType.map(item=>{
            dataTmp.push({
                label:item?.name,
                value:item?.id
            });
        });
        setDataProjectType(dataTmp);
    };

    const handleDataProjectUser =()=>{
        const dataTmp = [];
        listProjectUser.map(item=>{
            dataTmp.push({
                label:item?.name,
                value:item?.id
            });
        });
        setDataProjectUser(dataTmp);
    };

    const handleDataProjectDepartment =()=>{
        const dataTmp = [];
        listProjectDepartment.map(item=>{
            dataTmp.push({
                label:item.code ? `[${item.code}] - ${item.name}` : item.name,
                value:item?.id
            });
        });
        setDataProjectDepartment(dataTmp);
    };

    const handleDataProjectStatus =()=>{
      const dataTmp = [];
      listProjectStatus.map(item=>{
          dataTmp.push({
              label:item.string,
              value:item.value
          });
      });
      setDataProjectStatus(dataTmp);
  };

    const handleDataDepartmentNoSearch =()=>{
      const dataTmp = [];
      listProjectDepartment.map(item=>{
          dataTmp.push({
              label:item.code ? `[${item.code}] - ${item.name}` : item.name,
              value:item?.id
          });
      });
       setListDepartmentNoSearch(dataTmp);
    };

    const handleDataProjectUserNoSearch =()=>{
      const dataTmp = [];
      listProjectUser.map(item=>{
          dataTmp.push({
              label:item?.name,
              value:item?.id
          });
      });
      setListProjectUserNoSearch(dataTmp);
    };

    const handleDataProjectTypeNoSearch =()=>{
      const dataTmp = [];
      listProjectType.map(item=>{
          dataTmp.push({
              label:item?.name,
              value:item?.id
          });
      });
      setListProjectTypeNoSearch(dataTmp);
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

    const renderDefaultValue=(key,value)=>{
        switch (key) {
        case 'filter_type_project':
            return value;

        default:
            return value;
        }
    };

    //choose 
    const handleChooseOptions =(key,value)=>{
        if(value?.value){
            if(key=='filter_type_project'){
                const checkUnique = listProjectTypeNoSearch.findIndex(item=>item?.value ==value?.value);
                if(checkUnique==-1){
                    const dataTmp = listProjectTypeNoSearch;
                    dataTmp.push(value);
                    setListProjectTypeNoSearch(dataTmp);
                }
            }
            if(key=='filter_managing' || key=='filter_manage'){
                const checkUnique = listProjectUserNoSearch.findIndex(item=>item?.value ==value?.value);
                if(checkUnique==-1){
                    const dataTmp = listProjectUserNoSearch;
                    dataTmp.push(value);
                    setListProjectUserNoSearch(dataTmp);
                }
            }
            if(key=='filter_department'){
                const checkUnique = listDepartmentNoSearch.findIndex(item=>item?.value ==value?.value);
                if(checkUnique==-1){
                    const dataTmp = listDepartmentNoSearch;
                    dataTmp.push(value);
                    setListDepartmentNoSearch(dataTmp);
                }
            }
        }
        return handleChangeFilterWork(key,value);
    };

    const handleThreadData=(key,keyField)=>{
        if( dataSearch?.key == 'filter_department' && dataSearch?.key_word){
            return dataProjectDepartment;
        }
        if((dataSearch?.key == 'filter_manage' || dataSearch?.key == 'filter_managing' ) && dataSearch?.key_word){
            return dataProjectUser;
        }
        if( dataSearch?.key == 'filter_type_project' && dataSearch?.key_word){
          return dataProjectType;
        }
        switch (key) {
        case 'listProjectType':
            return listProjectTypeNoSearch;
        case 'listProjectUser':
            return listProjectUserNoSearch;
        case 'listProjectDepartment':
            return listDepartmentNoSearch;
        case 'listProjectStatus':
            return dataProjectStatus;
            
        default:
            return key;
        }
    };
    
    return (
        <div className={classes.headerContainer}>
            <Typography className={classes.headerSearchTitle}>Danh mục dự án</Typography>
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
                        && listSelect.map((item,index) =>((item?.key === 'date_expected_start' || item?.key === 'date_expected_end' || item?.key === 'date_reality_start' || item?.key === 'date_reality_end' || item?.key === 'create_date' )
                            ? (
                                <div style={{paddingBottom:15,marginRight:12}}>
                                    <Typography style={{ paddingBottom: 7, paddingTop: 2}}></Typography>
                                    <RangeDateSelect
                                        keyField={item?.key}
                                        getValueRangeDate={handleChangeFilterWork}
                                        placeholder={item?.label}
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
                                        defaultValue={renderDefaultValue(item?.key,filterWork[item?.key])}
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
                                        defaultValue={renderDefaultValue(item?.key,filterWork[item?.key])}
                                    />
                            ))
                        )}
                         <div style={{ width: 220, marginRight:12 }}>
                            <Box className={classes.BoxSearchInput}>
                              <InputSearchComponent isShowIconSearch={false} placeholder="Tìm kiếm theo mã hoặc tên dự án" onChangeSearch={(event) => handleChangeFilterWork('key_word', event)}/>
                            </Box>
                          </div>
                          <div className={classes.boxSearchButton}>
                            <SearchButton onClick={onClickSearch}/>
                          </div>
            </Grid>
            <Box
             style={{
              display: 'flex',
              gap: 16,
              marginTop: 16,
              paddingBottom: 16,
            }}>
              <CreateButton isProject onClick={() => history.push({
                pathname: PATH_ROUTE.newProject,               
              })}/>
              <DownloadButton onClick={handleDownload}/>
              <ImportExcel onClick={handleClickImport} />
              <ExportExcel onClick={handleExportExcel} title={'Xuất excel'} isProject/>
              <LoadingHelper openDialog={isLoadingExport} />
              <ButtonDelete 
                title="Xóa"
                onClick={handlePopupOpenActive}
              />
              <DialogComponent
              openDialog={open}
              onCloseDialog={onCloseDialog}
              dialogTitle="Import dự án"
              children="Bạn có thực sự muốn import không?"
              actionBottom={false}
            >
              <Grid item container className={classes.formImport} spacing={1}>
                <Grid md={12} xs={12} item className={classes.fileSelect}>
                  <UploadFileHelper
                    gridCustomMD={12}
                    handleChangeFile={handleChangeFile}
                    typeFileAccept={typeFileAccept}
                    hasError={hasError}
                    setHasError={setHasError}
                    listAllowType={listAllowTypeFile}
                    multiple={false}
                  />
                  <Button className={classes.cancel} onClick={onCloseDialog}>
                    Hủy bỏ
                  </Button>
                  <Button
                    className={classes.submitActionBottom}
                    onClick={submitFile}
                    disabled={isDisable && hasError}
                  >
                    Import
                  </Button>
                </Grid>
              </Grid>
            </DialogComponent>
            <DialogComponent
              className={classes.Modal}
              openDialog={openImportSucess}
              dialogTitle="Import dự án"
              onCloseDialog={onCloseDialog}
              actionBottom={false}
            >
              <Grid item container className={classes.formImport} spacing={1}>
                <Grid md={12} xs={12} item className={classes.fileSelect}>
                  {isUploadFile === 'success' ? (
                    <Box>
                      <img src={SuccessIcon} />
                      <h1 style={{ textAlign: 'center' }}>Import thành công</h1>
                      <p className={classes.errorDetail}>
                        <h3 className={classes.errorStatistic}>
                          <Grid md={7}>Tổng số bản ghi</Grid>
                          <Grid md={5}>{totalRecord}</Grid>
                        </h3>
                      </p>
                    </Box>
                  ) : isUploadFile === 'error' ? (
                    <Box>
                      <img src={ErrorIcon} />
                      <h1 style={{ textAlign: 'center' }}>Import thất bại</h1>
                      <p className={classes.errorDetail}>
                        <h3 className={classes.errorStatistic}>
                          <Grid md={7}>Tổng số bản ghi</Grid>
                          <Grid md={5}>{totalRecordError}</Grid>
                        </h3>
                        <h3 className={classes.errorStatistic}>
                          <Grid md={7}>Tổng số bản ghi hợp lệ</Grid>
                          <Grid md={5}>{legalRecord}</Grid>
                        </h3>
                        <h3 className={classes.errorStatistic}>
                          <Grid md={7}>Tổng số bản ghi không hợp lệ</Grid>
                          <Grid md={5}>{illegalRecord}</Grid>
                        </h3>
                      </p>
                      <h2 style={{ textAlign: 'left' }}> Chi tiết lỗi</h2>
                      <p className={classes.errorDetail}>
                        {Array.isArray(descriptionError) ? (
                          descriptionError.map((item) => {
                            return (
                              <h4 className={classes.errorLine}>{item}</h4>
                            );
                          })
                        ) : (
                          <h4 className={classes.errorLine}>
                            {descriptionError}
                          </h4>
                        )}

                      </p>
                      <div className={classes.errorLine}>Vui lòng sửa dữ liệu và import lại</div>
                      <Button
                        className={classes.cancel}
                        onClick={onCloseDialog}
                      >
                        Hủy bỏ
                      </Button>
                      <Button
                        className={classes.submitDownloadErrorBottom}
                        onClick={downloadErrorFile}
                        disabled={errorId === undefined}
                      >
                        Tải file lỗi
                      </Button>
                    </Box>
                  ) : (
                    <LoadingHelper openDialog={true} />
                  )}
                </Grid>
              </Grid>
            </DialogComponent>
             </Box>
        </div>
    );    
};
export default HeaderSearchComponent;
