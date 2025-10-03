import ErrorIcon from '@assets/icon/ErrorIcon.svg';
import SuccessIcon from '@assets/icon/SuccessIcon.svg';
import { getUserInfoAruze } from '@commons/storage';
import { renderModelByKey } from '@commons/utils';
import { acceptFileUpload } from '@constants/defaultValue';
import { InputSearchComponent } from '@helpers';
import { UploadFileHelper } from '@helpers/';
import DialogComponent from '@helpers/DialogComponent';
import GroupButton from '@helpers/GroupButton';
import SearchButton from '@helpers/GroupButton/SearchButton';
import { LoadingHelper } from '@helpers/index';
import { Box, FormHelperText, Grid, Typography } from '@material-ui/core';
import Button from '@material-ui/core/Button';
import debounce from 'lodash/debounce';
import React, { useEffect, useRef, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router';
import useStyles from './styles';
import EnhancedTableToolbar from './Toolbar';
import ButtonOutLine from '@helpers/GroupButton/ButtonOutLine';
import icons from '@assets/icon';
import ExportExcel from '@helpers/GroupButton/ButtonExport';
import { axiosBodyToAPI } from '@services/axiosServices';
import { API_DOWNLOAD_REQUEST_TYPE, API_EXPORT_REQUEST_TYPE } from '@services/types/apiEndPoint';
import { ExportExcelAction } from '@commons/export';
import SelectFieldDefaultHasValue from '@helpers/SelectFieldDefault/selectFieldDefaultHasValue';


const HeaderSearchComponent = (props) => {
  const {
    handleClickImport,
    listTheme,
    submitFile,
    handleChangeFile,
    isLoading,
    openImportSucess,
    onCloseDialog,
    open,
    handleSerachConfigurationTopic,
    handleSearchDate,
    downloadErrorFile,
    listService,
    filterWork,
    topicActionsCreators,
    handleChangeFilterWork,
    isDisable,
    fileUpload,
    actionSearchListType,
    handlePopupOpenActive,
    handlePopupOpenUnActive,
    selected,
    setSelected,
    setIsVisible,
    setIsDelete,
    status,
    setStatus,
    listOptionAction,
    initFilter,
  } = props;
  // ref import
  const refUploadImport = useRef();

  const { CreateButton, ImportExcel, DownloadButton } = GroupButton;
  const typeFileAccept = '.xls, .xlsx';
  const descriptionError = useSelector((state) => state?.configTopic?.reason);
  const illegalRecord = useSelector(
    (state) => state?.configTopic?.illegal_records
  );
  const legalRecord = useSelector((state) => state?.configTopic?.legal_records);
  const totalRecord = useSelector((state) => state?.configTopic?.dataUploadFile?.total_records);
  const totalRecordError = useSelector((state) => state?.configTopic?.total_records);
  const statusWork = useSelector((state) => state.work.status);
  const dataSearchApi = useSelector((state) => state?.search?.dataSearch);
  const statusSearch = useSelector((state) => state.search.status);
  const [dataService, setDataService] = useState([]);
  const [isLoadingExport, setIsLoadingExport] = useState(false);
  const [ihaveapen, setIHaveAPen] = useState(true);
  const [dataServieOption, setDataServiceOption] = useState();
  const [wordSearch, setWordSearch] = useState("");
  const { control, setValue, getValues } = useForm();
  const isUploadFile = useSelector(
    (state) => state?.configTopic?.status?.isUploadFile
  );

  const userInfoAruze = getUserInfoAruze();
  const [listDataSearch, setListDataSearch] = useState([]);
  const [maxDateCreate, setMaxDateCreate] = React.useState('');
  const [isSearching, setIsSearching] = React.useState(false);
  const dataConfigInfo = useSelector((state) => state?.config?.dataConfigInfo);
  const errorId = useSelector((state) => state?.configTopic?.error_id);
  const [dataSearch, setDataSearch] = useState({
    key: '',
    model: '',
    keyword: '',
  });
  const [hasError, setHasError] = React.useState(false);
  let paramsSearchDefault = {
    login: userInfoAruze?.login,
    modelName: false,
    key_word: '',
    limit: 100,
    type_menu: 'cms',
  };
  const [filesImport, setFilesImport] = useState([]);
  const [errorMessageImport, setErrorMessageImport] = useState([]);
  
  const classes = useStyles();
 
  const listConvertConfig = !_.isEmpty(listService)
    ? listService.map((item) => ({
      id: item.id,
      value: item.id,
      label: `${item.name}`,
    }))
    : [];
  const listConvertDataSearchService =
    !_.isEmpty(dataSearch) && statusSearch.SearchService
      ? dataSearch.map((item) => ({
        id: item.id,
        value: item.id,
        label: `${item.name}`,
      }))
      : listConvertConfig;

  const { getRootProps, getInputProps, fileRejections } = useDropzone({
    accept: acceptFileUpload,
    onDrop: (acceptedFiles) => {
      handleDataComment(
        'files',
        acceptedFiles.map((file) =>
          Object.assign(file, {
            preview: URL.createObjectURL(file),
          })
        )
      );
    },
  });
  useEffect(() => {
    handleDataSearchApi();
  }, [dataSearchApi]);
  useEffect(() => {
    if (dataConfigInfo && dataConfigInfo?.total_record > 0) {
      handleDataConfigService();
    }
  }, [dataConfigInfo]);

  const handleDataSearchApi = () => {
    const dataSearchTmp = [];
    !_.isEmpty(dataSearchApi) &&
      dataSearchApi.map((item) => {
        dataSearchTmp.push({
          label: item?.name,
          value: item?.id,
        });
      });
    setListDataSearch(dataSearchTmp);
  };
  const handleSubmit = () => { };
  const onCloseDialogExport = () => {
    setIsLoadingExport(false)
  }
  const handleSearch = (key, value) => {
    const modelSearch = renderModelByKey(key);
    setDataSearch({
      key: key,
      model: modelSearch,
      keyword: value,
    });
  };

  const handleSearchFileds = (event) => {
    handleSerachConfigurationTopic(event);
  };

  const handleDataConfigService = () => {
    const dataServiceTmp = [];
    dataConfigInfo?.list_service.map((item) => {
      dataServiceTmp.push({
        label: `[${item?.code}] - ${item?.name}`,
        value: item?.id,
        id: item?.id,
      });
    });
    setDataService(dataServiceTmp);
  };

  const handleChooseOptions = (key, value) => {
    if (value?.value) {
      if (key === 'service_ids') {
        const checkUnique = dataService.findIndex(
          (item) => item?.value == value?.value
        );
        setDataServiceOption(dataService.find(item => item.value === value.value));
        if (checkUnique == -1) {
          const dataTmp = dataService;
          dataTmp.push(value);
          setDataService(dataTmp);
        }

      }
      if (key === 'active') {
        setStatus(listOptionAction.find(item => item.value === value?.value));
      }
    }
    setListDataSearch([]);
    return handleChangeFilterWork(key, value);
  };

  useEffect(() => {
    setValue('isDisable', false);
  }, []);
  const API_END_POINT = process.env.URL_API.substring(
    0,
    process.env.URL_API.length - 3
  );
  const FILE_DOWNLOAD =
    API_END_POINT +
    'ai_masterdata_importer/static/import_template/chu-de-template.xlsx';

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
    ExportExcelAction(paramRequest, userInfoAruze, API_EXPORT_REQUEST_TYPE, API_DOWNLOAD_REQUEST_TYPE, 'Danh sách chức năng nhiệm vụ', setIsLoadingExport);
  }

  useEffect(() => {
    if(initFilter && dataService?.length > 0){
      setValue('service_ids', initFilter?.value?.service_ids[0]);
      setDataServiceOption(dataService.find(item => item.value === initFilter?.value?.service_ids[0]));
      setWordSearch(initFilter?.keyword)
      let statusActive =  initFilter?.active === false ?
      'false' : 
       initFilter?.active === true ? 'true' : 'none';
      setStatus(listOptionAction.find(item => item.value === statusActive));
    }
  }, [initFilter, dataService]);
  const onSubmitFile = (files) => {
    if( files?.length <= 0 )  return setErrorMessageImport('Vui lòng chọn file import');
    submitFile();
    onClearDataImport();
  }

  const onChangeFileImport = (files) => {
    handleChangeFile(files)
    setFilesImport(files)
    if(files.length > 0){
      setErrorMessageImport('')
    }
  }
  const handleGetDeleteFiles = (files) => {
    setFilesImport(files)
    handleChangeFile(files)
  }

  const onClearDataImport =()=>{
    refUploadImport.current.onClearFile();
    setErrorMessageImport('')
    setFilesImport([])
    handleChangeFile([])
  }
  useEffect(() => {
    if(open){
      setErrorMessageImport('')
    }
  },[open])
  return (
    <div className={classes.headerContainer}>
      <Box style={{ display: 'flex' }}>
        <Box className={classes?.boxHeader}>
          <Typography className={classes?.titleHeader}>Chức năng nhiệm vụ</Typography>
        </Box>
      </Box>
      <Box className={classes?.boxSearchContainer}>
        <Box className={classes?.boxContainer}>
          <Box style={{ display: 'flex' }}>
            <div style={{ display: 'flex', gap: 16 }}>
              <div style={{ width: 220 }}>
                <Box className={classes?.boxSearch}>
                  <SelectFieldDefaultHasValue
                    name={'service_ids'}
                    placeholder="Nhóm chức năng"
                    label="Nhóm chức năng"
                    control={control}
                    dataOption={_.uniqBy(listConvertDataSearchService,'id')}
                    handleChange={(event) =>
                      handleChooseOptions('service_ids', event)
                    }
                    onChangeSearch={handleSearch}
                    value={getValues('service_ids')}
                  />
                </Box>
              </div>
              <div style={{ width: 220 }}>
                <Typography className={classes.label}>Chức năng nhiệm vụ</Typography>
                <Box className={classes.BoxSearchInput}>
                  <InputSearchComponent
                    placeholder="Nhập mã hoặc tên chức năng nhiệm vụ"
                    defaultValue={wordSearch}
                    onChangeSearch={(event) => handleChangeFilterWork('key_word', event)}
                    isShowIconSearch={false}
                    control={control}
                    value={wordSearch}
                  />
                </Box>
              </div>
              <div style={{ width: 220 }}>
                <Box className={classes?.boxSearch}>
                  <SelectFieldDefaultHasValue
                    name={'active'}
                    label="Trạng thái"
                    control={control}
                    placeholder="Trạng thái"
                    dataOption={listOptionAction || []}
                    handleChange={(event) =>
                      handleChooseOptions('active', event)
                    }
                    defaultValue={status}
                    onChangeSearch={handleSearch}
                    value={getValues('active')}
                    isNoClearable={true}
                  />
                </Box>
              </div>
              <div style={{ marginTop: 24 }}>
                <SearchButton onClick={actionSearchListType} />
              </div>
            </div>
          </Box>
          <Box
            style={{
              display: 'flex',
              gap: 16,
              marginTop: 16,
              paddingBottom: 5,
            }}
          >
            <DownloadButton onClick={handleDownload} />
            <ImportExcel onClick={handleClickImport} />
            <ExportExcel onClick={handleExportExcel} />
            <LoadingHelper openDialog={isLoadingExport} onCloseDialog={onCloseDialogExport}/>
            <ButtonOutLine
              title="Mở hiệu lực"
              styleCustom={styleActive}
              onClick={handlePopupOpenActive}
              icon={icons.iconCalendarTick}

            />
            <ButtonOutLine
              title="Hết hiệu lực"
              styleCustom={styleUnActive}
              onClick={handlePopupOpenUnActive}
              icon={icons.iconCalendarTick}

            />
            {/* {selected.length > 0 && (
              <EnhancedTableToolbar
                numSelected={selected}
                setIsVisible={setIsVisible}
                setNumberSelected={setSelected}
                setIsDelete={setIsDelete}
              />
            )} */}
            {/* <CreateButton /> */}
            <DialogComponent
              openDialog={open}
              handleSubmit={handleSubmit}
              onCloseDialog={onCloseDialog}
              dialogTitle="Import chức năng nhiệm vụ"
              children="Bạn có thực sự muốn import không?"
              actionBottom={false}
            >
              <Grid item container className={classes.formImport} spacing={1}>
                <Grid md={12} xs={12} item className={classes.fileSelect}>
                  <UploadFileHelper
                    gridCustomMD={12}
                    handleChangeFile={onChangeFileImport}
                    typeFileAccept={typeFileAccept}
                    hasError={hasError}
                    setHasError={setHasError}
                    listAllowType={listAllowTypeFile}
                    multiple={false}
                    handleGetDeleteFiles={handleGetDeleteFiles}
                    ref={refUploadImport}
                  />
                  <FormHelperText 
                  style={{
                      fontStyle: 'italic',
                      color: "#F64E60",
                      fontSize: 12,
                      marginTop: 0,
                  }}>
                    { errorMessageImport ? errorMessageImport : '' }
                  </FormHelperText>
                  <Button className={classes.cancel} onClick={onCloseDialog}>
                    Hủy bỏ
                  </Button>
                  <Button
                    className={classes.submitActionBottom}
                    onClick={()=>onSubmitFile(filesImport)}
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
              // handleSubmit={handleSubmit}
              dialogTitle="Import chức năng nhiệm vụ"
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
        </Box>
      </Box>
    </div>
  );
};

export default HeaderSearchComponent;


const styleActive = {
  button: {
    backgroundColor: '#27AE60',
    height: 32,
    width: 150,
    outline: 'none',
    border: 'none',
  },
  title: {
    color: '#FFFFFF',
  },
};
const styleUnActive = {
  button: {
    backgroundColor: '#CC3D3D',
    height: 32,
    width: 150,
    outline: 'none',
    border: 'none',
  },
  title: {
    color: '#FFFFFF',
  },
};