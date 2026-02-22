import { yupResolver } from '@hookform/resolvers/yup';
import React,{ useState, useEffect } from "react";
import { useDispatch } from 'react-redux';
import ActionTopic from "./ActionTopic";
import FilterTopic from "./FilterTopic";
import TableTopic from "./TableTopic";
import { getListRequestTypesApi, updateListRequestType, uploadFileImportApi } from "@services/apis/configurationTopic";
import { getConfigInfoApi } from "@services/apis/config";
import { getUserInfoAruze, getTokenAzure } from '@commons/storage';
import { ExportExcelAction } from '@commons/export';
import { API_DOWNLOAD_REQUEST_TYPE, API_EXPORT_REQUEST_TYPE } from '@services/types/apiEndPoint';
import DiaLogHelper from '@helpers/DiaLogHelper/DiaLog';
import { Box, Button, CircularProgress } from '@material-ui/core';
import ButtonOutLine from '@helpers/GroupButton/ButtonOutLine';
import ButtonAccept from '@helpers/GroupButton/ButtonAccept';
import { toastSuccess, toastFail } from '@commons/utils';
import moment from 'moment';
import axios from 'axios';
import { API_DOWNLOAD_ERROR_FILE } from '@types/apiEndPoint';
import CustomizePagination from '@commons/CustomizePagination';
import { useLocation } from 'react-router';
import { commonApi } from "@services/apis/common";
import CustomizedDialogs from "@commons/CustomizedDialogs";
import ButtonContainer from "@commons/Button/ButtonContainer";
import MainLayout from '@commons/MainLayout';
import TypographySystem from "@newCommon/Typography";
import { PATH_ROUTE } from '@constants/pathRoute';
import * as settingCommonAction from '@services/actions/settingCommon';

const ConfigurationTopic = props => {
  
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState();
    const [orderBy, setOrderBy] = useState();

    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);

    //Filter
    const [service, setService] = useState([]);
    const [active, setActive] = useState({
      value: 'true',
      label: 'Hiệu lực',
    });
    const [classify, setClassify] = useState([]);
    const [contentSearch, setContentSearch] = useState('');
    const [isLoadingList, setIsLoadingList] = useState(false);
    const location = useLocation();

    const [filterWork, setFilterWork] = useState(location?.state ? location?.state : {
          type_menu: 'cms',
          filter_condition: {
            service_ids: '',
          },
          active: 'true',
          limit: 20,
          page: 1,
          from_master_data: true,
          login: userInfo?.login,
          sort: '',
    })

    //action
    const [isLoadingExport, setIsLoadingExport] = useState(false)
    const [isVisible, setIsVisible] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const [loadingActive, setLoadingActive] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [fileUpload, setFileUpload] = useState([]);
    const [isDisable, setDisable] = useState(true);
    const [openImportSucess, setOpenImportSucess] = useState(false);
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [dataImport, setDataImport] = useState('');
    const [reloadCreate, setReloadCreate] = useState(false);

    const getListRequestType = async (param) => {
        setIsLoadingList(true)
        await getListRequestTypesApi(param)
        .then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const list = data?.result;
                const total = list?.total_records;
                setTotal(total)
                if (Array.isArray(list?.DATA)) setDataSource(list?.DATA);
            }
            if(response?.data?.result?.RESULT === 'ERROR'){
              toastFail(response?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra')
            }
        }).finally(() => {
          setIsLoadingList(false)
        })
        ;
    }

    useEffect(() => {
        getListRequestType({...filterWork, page: page, limit: limit, sort: orderBy ? orderBy + " " + order : ''})
    }, [limit, page, order, orderBy])

    useEffect(() => {
      if(reloadCreate) {
        setReloadCreate(false);
        getListRequestType({...filterWork, sort: 'create_date desc'})
      }
    }, [reloadCreate])

    useEffect(() => {
       if(location?.state) {
          setService(location?.state?.value?.service_ids)
          setActive(location?.state?.value?.active)
          setContentSearch(location?.state?.value?.keyword)
        }
    }, [location?.state])

    useEffect(() => {
      let result = []
      if(Array.isArray(service) && service.length > 0) {
        result = service?.map(item => item.id);
      } else if(service && service.id) {
        result = [service.id];
      }
      
      // Xử lý type_id: nếu contentSearch là object (chọn từ dropdown), lấy id; nếu là string thì dùng làm keyword
      const typeId = contentSearch && (contentSearch.id || contentSearch.value) ? (contentSearch.id || contentSearch.value) : null;
      const keywordValue = typeId ? '' : (typeof contentSearch === 'string' ? contentSearch : '');
      const requestTypeIds = typeId ? [Number(typeId)] : [];
      
      const filterClassify = classify?.length > 0 ? formatValueClassify(classify) : {}
      const param= {
                type_menu: 'cms',
                filter_condition: {...filterClassify},
                service_ids: result ? result : [],
                request_type_ids: requestTypeIds,
                active: active?.value === 'true' ? true : active?.value === 'false' ? false : active?.value,
                keyword: keywordValue,
                limit: limit,
                page: 1,
                login: userInfo?.login,
                from_master_data: true,
                sort: '',
                value: {
                  service_ids: service || '',
                  active: active,
                  keyword: keywordValue,
                },
        }
        setFilterWork(param)
    }, [service, active, contentSearch,limit,classify])

    const formatValueClassify = (arr = []) =>{
      let f = {}

      for (let i = 0; i < arr.length; i++) {
        f[arr[i].value] = true;
      }

      return f
    }

  //   useEffect(() => {
  //     const listener = (event) => {
  //         if (event.code === 'Enter' || event.code === 'NumpadEnter') {
  //           getListRequestType(filterWork);
  //             event.preventDefault();
  //         }
  //     };
  //     document.addEventListener('keydown', listener);
  //     return () => {
  //         document.removeEventListener('keydown', listener);
  //     };
  // }, [filterWork]);

    //search
    const onClickSearch = (overrides = {}) => {
        let result = []
        const svc = overrides.service ?? service;
        const act = overrides.active ?? active;
        const cls = overrides.classify ?? classify;
        const typeIdValue = overrides.type_id ?? contentSearch;
        
        // Xử lý type_id: nếu là object (chọn từ dropdown), lấy id; nếu là string thì dùng làm keyword
        const typeId = typeIdValue && (typeIdValue.id || typeIdValue.value) ? (typeIdValue.id || typeIdValue.value) : null;
        const keywordCurrent = typeId ? '' : (typeof contentSearch === 'string' ? contentSearch : '');

        if(Array.isArray(svc) && svc.length > 0) {
          result = svc?.map(item => item.id);
        } else if(svc && svc.id) {
          result = [svc.id];
        }
        
        // Xử lý request_type_ids: nếu có typeId thì thêm vào array và convert sang number
        const requestTypeIds = typeId ? [Number(typeId)] : [];
        
        const pickedClassify = Array.isArray(cls) ? cls : [];
        const filterClassify = pickedClassify?.length > 0 ? formatValueClassify(pickedClassify) : {}
        
        const param= {
                  type_menu: 'cms',
                  filter_condition: {...filterClassify},
                  service_ids: result ? result : [],
                  request_type_ids: requestTypeIds,
                  active: act?.value === 'true' ? true : act?.value === 'false' ? false : act?.value,
                  keyword: keywordCurrent,
                  limit: limit,
                  page: 1,
                  login: userInfo?.login,
                  from_master_data: true,
                  sort: '',
                  value: {
                    service_ids: svc || '',
                    active: act,
                    keyword: keywordCurrent,
                  },
          }
        getListRequestType(param) 
    }

    useEffect(() => {
        const handleKeyPress = (event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
                const target = event.target;
                const isTextarea = target.tagName === 'TEXTAREA';
                const isMultilineInput = target.getAttribute('aria-multiline') === 'true';
                
                if (!isTextarea && !isMultilineInput) {
                    event.preventDefault();
                    onClickSearch();
                }
            }
        };

        document.addEventListener('keydown', handleKeyPress);

        return () => {
            document.removeEventListener('keydown', handleKeyPress);
        };
    }, [filterWork]);

    //action
    const onClickDownload = () => {
        const API_END_POINT = process.env.URL_API.substring(
            0,
            process.env.URL_API.length - 3
          );
        const FILE_DOWNLOAD = API_END_POINT + 'ai_masterdata_importer/static/import_template/chu-de-template.xlsx';
        window.open(FILE_DOWNLOAD);
    }

    const onClickExportExcel = () => {
            const paramRequest = {
              service: service?.value,
              active: active?.value === 'true' ? true : active?.value === 'false' ? false : active?.value,
              keyword: contentSearch,
            }
            setIsLoadingExport(true)

            if (active && active === 'none') {
              delete paramRequest.active
            }
            ExportExcelAction(paramRequest, userInfo, API_EXPORT_REQUEST_TYPE, API_DOWNLOAD_REQUEST_TYPE, 'Danh sách chức năng nhiệm vụ', setIsLoadingExport);
    }

    const onCloseDialogExport = () => {
        setIsLoadingExport(false)
    }

    const styleCustom = {
        button: {
          background: isActive && !isDelete ? 'rgb(247, 194, 69)' : '#CC3D3D',
        },
        title: {
          color: '#ffffff',
        },
      };
      const styleCustomOutline = {
        button: {
          paddingRight: 4,
        },
      };

    const handlePopupOpenActive = () => {
        if (selected.length > 0) {
            setIsActive(true);
            setIsVisible(true);
          } else {
            toastFail('Vui lòng tích chọn chức năng nhiệm vụ');
          }
    }

    const handlePopupOpenUnActive = () => {
        if (selected.length > 0) {
          setIsActive(false);
          setIsVisible(true);
        } else {
          toastFail('Vui lòng tích chọn chức năng nhiệm vụ');
        }
    };

    const handleSwitchContentPopup = () => {
        if (isActive) {
          return (
            <div
              style={{
                padding: '24px 0',
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              Bạn có thực sự muốn mở hiệu lực những chức năng nhiệm vụ này
            </div>
          );
        }
        if (!isActive) {
          return (
            <div
              style={{
                padding: '24px 0',
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              {isDelete
                ? 'Bạn có thực sự muốn xóa những chức năng nhiệm vụ đã chọn ?'
                : 'Bạn có thực sự muốn bỏ hiệu lực của những chức năng nhiệm vụ đã chọn ?'}
            </div>
          );
        }
    };

    const renderGroupButtonActive = () => {
        return (
          <Box style={{ marginTop: 24,gap: '16px', display: 'flex',alignItems: 'center', justifyContent: 'center', }}>
            <ButtonOutLine
              title="Hủy bỏ"
              styleCustom={styleCustomOutline}
              onClick={onClose}
            />
            <ButtonAccept
              title="Đồng ý"
              styleCustom={styleCustom}
              onClick={handleUpdateActive}
            />
          </Box>
        );
    };

    const handleUpdateActive = () => {
        setLoadingActive(true)
        const params = {
          login: userInfo?.info,
          ids: selected ? selected : [],
          data: {
            to_active: isActive
              ? '9999-12-30'
              : moment(Date().now).subtract(1, 'days').format('YYYY-MM-DD'),
            active: isActive,
          },
        };
        updateListRequestType(params).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const DATA = data.result
                setLoadingActive(false)
                toastSuccess(DATA?.MESSAGE || 'Cập nhật thành công' )
                getListRequestType(filterWork)
                setIsVisible(false);
                setSelected([])
            }else{
                toastFail('Cập nhật dữ liệu thất bại' )
                setLoadingActive(false)
                setIsVisible(false);
                setSelected([])
            }

        });
    };

    const renderLoadingNode = () => {
        <Button
          style={{ color: '#292D32', border: '1px solid #292D32' }}
          onClick={onClose}
        >
          Hủy bỏ
        </Button>;
    };

    const onClose = () => {
        setIsVisible(false);
    };

    const onCloseDialog = () => {
        setOpen(false);
        setFileUpload([]);
        setOpenImportSucess(false);
        setDataImport([]);
      };
    
      const handleClickImport = () => {
        setOpen(true);
      };
    
      const handleChangeFile = (listFile) => {
        setFileUpload(listFile);
        if (listFile.length > 0) {
          setDisable(false);
        } else {
          setDisable(true);
        }
      };
      const submitFile = () => {
      
        if (fileUpload && fileUpload.length > 0) {
          setIsLoading(true);
          setDisable(true);
          const emailLogin = userInfo?.login;
          const formDataUpload = new FormData();
          for (let i = 0; i < fileUpload.length; i++) {
            formDataUpload.append('file', fileUpload[i]);
          }
          formDataUpload.append('login', emailLogin);
          uploadFileImportApi(formDataUpload).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                setDataImport(data)
                setOpen(false);
                setOpenImportSucess(true);
                setIsLoading(false);
            }else{
                setOpen(false);
                setOpenImportSucess(true);
            }
          });
        } else {
          setIsLoading(false);
          setDisable(false);
        }
      };
    
      const downloadErrorFile = () => {
        const error_id = dataImport?.error_id;
        if (error_id) {
            setIsLoading(true);
            const emailLogin = userInfo?.login;
            const formDataUpload = new FormData();
            formDataUpload.append('login', emailLogin);
            formDataUpload.append('error_id', error_id);
            const xAccessToken = getTokenAzure() ? getTokenAzure() : '';
            const headers = {
              Authorization: `Bearer ${xAccessToken}`,
              'Content-Type': 'application/json',
            };
            axios({
              url: API_DOWNLOAD_ERROR_FILE,
              method: 'POST',
              data: formDataUpload,
              responseType: 'blob', // important
              headers: headers,
            }).then((response) => {
              const url = window.URL.createObjectURL(new Blob([response.data]));
              const link = document.createElement('a');
              link.href = url;
              link.setAttribute('download', 'error_file.xlsx'); //or any other extension
              document.body.appendChild(link);
              link.click();
              setIsLoading(false);
              setOpen(false);
              setOpenImportSucess(false);
            });
        }
      };

    // Set Breadcrumb
    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: PATH_ROUTE.homePage },
                { label: 'Công việc', path: PATH_ROUTE.dashboard },
                { label: 'Chức năng nhiệm vụ', path: PATH_ROUTE.configurationTopic },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    return (
        <MainLayout showFooter={true}>
            <TypographySystem variant='h2' tag='h1' style={{
                marginBottom: '16px'
            }}>
                Chức năng nhiệm vụ
            </TypographySystem>

            <FilterTopic
                onClickSearch={onClickSearch}
                contentSearch={contentSearch}
                active={active}
                service={service}
                classify={classify}
                setActive={setActive}
                setContentSearch={setContentSearch}
                setService={setService}
                setClassify={setClassify}
            />

            <ActionTopic
                onClickDownload={onClickDownload}
                onClickExportExcel={onClickExportExcel}
                isLoadingExport={isLoadingExport}
                onCloseDialogExport={onCloseDialogExport}
                handlePopupOpenActive={handlePopupOpenActive}
                handlePopupOpenUnActive={handlePopupOpenUnActive}
                isDisable={isDisable}
                handleChangeFile={handleChangeFile}
                submitFile={submitFile}
                downloadErrorFile={downloadErrorFile}
                handleClickImport={handleClickImport}
                onCloseDialog={onCloseDialog}
                openImportSucess={openImportSucess}
                open={open}
                dataImport={dataImport}
                isLoading={isLoading}
                setReloadCreate={setReloadCreate}
            />

            <TableTopic
                selected={selected} 
                setSelected={setSelected} 
                isHasCheckbox={true} 
                dataSource={dataSource} 
                order={order} 
                orderBy={orderBy} setOrderBy={setOrderBy} 
                setOrder={setOrder} filterWork={filterWork} 
                isLoading={isLoadingList}
            />

            <CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={total}
            />
            { isVisible &&
                <CustomizedDialogs
                    open={isVisible}
                    closeDialog={() => onClose()}
                    title={
                    isDelete ? 'Xóa chức năng nhiệm vụ' : isActive ? 'Mở hiệu lực' : 'Hết hiệu lực'
                    }
                    content={
                        !loadingActive ? (
                        handleSwitchContentPopup()
                        ) : (
                            <div
                                style={{ padding: '24px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 400 }}
                            >
                                <CircularProgress />
                            </div>
                        )
                    }
                    action={
                        <Box display="flex" justifyContent="flex-end" padding={' 0 12px 12px 12px'} width="100%">
                            <ButtonContainer
                                onClick={onClose}
                                style={{ backgroundColor: '#D6D6D6', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px', height: 36 }}
                                title="Hủy"
                            ></ButtonContainer>
                            <ButtonContainer
                                onClick={handleUpdateActive}
                                style={{
                                    backgroundColor: '#007FFF',
                                    width: 80,
                                    color: '#343434',
                                    fontWeight: 500,
                                    fontSize: '14px',
                                    marginLeft: 8,
                                    height: 36,
                                }}
                                title="Đồng ý"
                            ></ButtonContainer>
                        </Box>
                        }
                />
            }
            
        </MainLayout>
    )
}

export default ConfigurationTopic;
