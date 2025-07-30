import  React,{useState,useEffect} from 'react';
import ListProjectComponent from '@components/Admin/ListProjectComponent';
import { useHistory } from 'react-router';
import {PATH_ROUTE} from '@constants/pathRoute';
import {
    bindActionCreators, compose,
} from 'redux';
import { withRouter } from 'react-router';
import {getUserInfoAruze, getTokenAzure}from '@commons/storage';
import * as projectActions from '@actions/project';
import {useSelector} from 'react-redux';
import { API_DOWNLOAD_ERROR_FILE } from '@types/apiEndPoint';
import {convertDateToSubmit} from '@constants/shared';
import axios from 'axios';

import * as commonActions from '@actions/common';
import { connect } from 'react-redux';

function ListProjectContainer(props) {
    const {projectActionCreators , commonActionCreators} = props;
    const userInfo =getUserInfoAruze();
    const [open, setOpen] = useState(false);
    const [fileUpload, setFileUpload] = useState([]);
    const [openImportSucess, setOpenImportSucess] = useState(false);
    const [isDisable, setDisable] = React.useState(true);
    const [isLoading, setIsLoading] = React.useState(false);
    const errorId = useSelector((state) => state?.project?.error_id);
 
    const [filterWork,setFilterWork] = useState({ 
            login: userInfo?.login,
            params: {
                json_value: {
                    limit: 20,
                    page: 1,
                    filter_conditions: {
                    },
                    value: {
                    },
                }
            },
    });
    let history = useHistory();

    useEffect(() => {
        getListProjectType();
        getListProjectUser();
        getListProjectDepartment();
        getListProjectStatus();
    }, []);

    const onClickSearch = () => {
       handleSearch();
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
    }, [filterWork]);
    
    const handleCloneWork = (event) => {
        const { id } = event
        const { actionGetDeatailProject } = commonActionCreators;
        let payload = {
          login:userInfo?.login,
          id:+id
        }
        actionGetDeatailProject({
          data: payload,
          key: 'bas.project.management',
          method: 'detail_project_from_api',
        })
        history.push(PATH_ROUTE.newProject);
    };

    const handleSearchData=(data)=>{
        if(data?.key === 'filter_department'){
          const {getListProjectDepartment} = projectActionCreators;
          getListProjectDepartment({
             login: userInfo?.login,
             params: {
                args: ['|', ['name','ilike',data.key_word], ['code','ilike',data.key_word]]
             },
          });
        }
        if(data?.key === 'filter_managing' || data?.key === 'filter_manage'){
            const {getListProjectUser} = projectActionCreators;
            getListProjectUser({
                login: userInfo?.login,
                params: {
                    limit: 20,
                    args: [['name','ilike',data.key_word]]
                }
            });
        }
        if(data?.key === 'filter_type_project'){
            const {getListProjectType} = projectActionCreators;
            getListProjectType({
               login: userInfo?.login,
               params: {
                  limit: 20,
                  args: [['name','ilike',data.key_word]]
                  }
                });
           }
       };

    const handleSearch =()=>{
        // getListProject(filterWork);
    };

    const getListProject = (payload) => {
        const { getListProjectCategory } = projectActionCreators;
        if (payload) {
          const { filter_conditions } = payload.params.json_value;
    
          const key = Object.keys(filter_conditions);
    
          if (Array.isArray(key) && key.length > 0) {
            const filterEmpty = key.filter((item) => {
              return filter_conditions[item] === '';
            });
    
            if (filterEmpty.length > 0) {
              filterEmpty.forEach((element) => {
                delete filter_conditions[element];
              });
              const filter = {
                params: {
                    json_value: {
                        filter_conditions: filter_conditions,
                        limit: 20,
                        page: payload.params.json_value.page,
                    }
                }, 
                login: userInfo?.info,
              };
                getListProjectCategory(payload);
            } else {
                getListProjectCategory(payload);
            }
          } else {
            getListProjectCategory(payload);
          }
        }
    };

    useEffect(() => {
        handleSearch();
    }, [filterWork.params.json_value?.page]) ;

    const handleChangeFilterWork =(key,value)=>{
        if(key === 'perPage'){
            const payload = {
              ...filterWork,
              params: {
                json_value: {
                    limit: value,
                    page: 1,
                    filter_conditions: {
                        ...filterWork.params.json_value.filter_conditions,
                    }
                }
             },
            }
            // filterWork.limit = value;
            // getListProject(payload)
          }
        if (key === 'page') {
            return setFilterWork({
                ...filterWork,
                params: {
                    json_value: {
                        limit: 20,
                        page: value,
                        filter_conditions: {
                            ...filterWork.params.json_value.filter_conditions,
                        }
                    }
                },
            });
        }
        if(key==='key_word'){
            return setFilterWork({
                ...filterWork,
                params: {
                    json_value: {
                        page: 1,
                        filter_conditions: {
                            ...filterWork.params.json_value.filter_conditions,
                            name: value ? value : '',
                        }
                    }
                },
            });
        }
        if(key ==='sortBy'){
            const params ={
                ...filterWork,
                page:1,
                ...value
            };
            return setFilterWork(params);
        }
        if(key ==='filter_level_project'){
            return setFilterWork({
                ...filterWork,
                params: {
                    json_value: {
                        page: 1,
                        filter_conditions: {
                            ...filterWork.params.json_value.filter_conditions,
                            project_level: value?.value ? value?.value : '',
                        }
                    }
                },
                [key]: value?.value ? value?.value : '', 
            });
        }
        if(key ==='filter_department'){
            return setFilterWork({
                ...filterWork,
                params: {
                    json_value: {
                        page: 1,
                        filter_conditions: {
                            ...filterWork.params.json_value.filter_conditions,
                            department_id: value?.value ? value?.value : '',
                        }
                    }
                },
                [key]: value?.value ? value?.value : '', 
            });
        }
        if(key ==='filter_type_project'){
            return setFilterWork({
                ...filterWork,
                params: {
                    json_value: {
                        page: 1,
                        filter_conditions: {
                            ...filterWork.params.json_value.filter_conditions,
                            project_type_id: value?.value ? value?.value : '',
                        }
                    }
                },
                [key]: value?.value ? value?.value : '', 
            });
        }
        if(key ==='filter_managing'){
            return setFilterWork({
                ...filterWork,
                params: {
                    json_value: {
                        page: 1,
                        filter_conditions: {
                            ...filterWork.params.json_value.filter_conditions,
                            director_id: value?.value ? value?.value : '',
                        }
                    }
                },
                [key]: value?.value ? value?.value : '', 
            });
        }
        if(key ==='filter_manage'){
            return setFilterWork({
                ...filterWork,
                params: {
                    json_value: {
                        page: 1,
                        filter_conditions: {
                            ...filterWork.params.json_value.filter_conditions,
                            manager_id: value?.value ? value?.value : '',
                        }
                    }
                },
                [key]: value?.value ? value?.value : '', 
            });
        }
        if(key==='filter_status'){
            return setFilterWork({
                ...filterWork,
                params: {
                    json_value: {
                        page: 1,
                        filter_conditions: {
                            ...filterWork.params.json_value.filter_conditions,
                            state: value?.value ? [value?.value] : '',
                        }
                    }
                },
                [key]: value?.value ? value?.value : '', 
            });
        }
        if(key==='date_expected_start'){
            return setFilterWork({
                ...filterWork,
                params: {
                    json_value: {
                        page: 1,
                        filter_conditions: {
                            ...filterWork.params.json_value.filter_conditions,
                            filter_estimate_start_date: value?.length > 0 ? [convertDateToSubmit(value?.[0].format(userInfo?.format_lang?.date_format)), convertDateToSubmit(value?.[1].format(userInfo?.format_lang?.date_format))] || false : [],
                        }
                    }
                } 
            });
        }
        if(key=='date_expected_end'){
            return  setFilterWork({
                ...filterWork,
                params: {
                    json_value: {
                        page: 1,
                        filter_conditions: {
                            ...filterWork.params.json_value.filter_conditions,
                            filter_estimate_end_date: value?.length > 0 ? [convertDateToSubmit(value?.[0].format(userInfo?.format_lang?.date_format)), convertDateToSubmit(value?.[1].format(userInfo?.format_lang?.date_format))] || false : [],
                        }
                    }
                } 
            });
        }
        if(key=='date_reality_start'){
            return  setFilterWork({
                ...filterWork,
                params: {
                    json_value: {
                        page: 1,
                        filter_conditions: {
                            ...filterWork.params.json_value.filter_conditions,
                            filter_actual_start_date:value?.length > 0 ? [convertDateToSubmit(value?.[0].format(userInfo?.format_lang?.date_format)), convertDateToSubmit(value?.[1].format(userInfo?.format_lang?.date_format))] || false : [],
                      } 
                    }
                } 
            });
        }
        if(key=='date_reality_start'){
            return  setFilterWork({
                ...filterWork,
                params: {
                    json_value: {
                        page: 1,
                        filter_conditions: {
                            ...filterWork.params.json_value.filter_conditions,
                            filter_actual_end_date:value?.length > 0 ? [convertDateToSubmit(value?.[0].format(userInfo?.format_lang?.date_format)), convertDateToSubmit(value?.[1].format(userInfo?.format_lang?.date_format))] || false : [],
                      } 
                    }
                }
            });
        }
        if(key=='date_reality_end'){
            return  setFilterWork({
                ...filterWork,
                params: {
                    json_value: {
                        page: 1,
                        filter_conditions: {
                            ...filterWork.params.json_value.filter_conditions,
                            filter_actual_end_date:value?.length > 0 ? [convertDateToSubmit(value?.[0].format(userInfo?.format_lang?.date_format)), convertDateToSubmit(value?.[1].format(userInfo?.format_lang?.date_format))] || false : [],
                      } 
                    }
                }
            });
        }
        if(key=='create_date'){
            return  setFilterWork({
                ...filterWork,
                params: {
                    json_value: {
                        page: 1,
                        filter_conditions: {
                            ...filterWork.params.json_value.filter_conditions,
                            filter_create_date:value?.length > 0 ? [convertDateToSubmit(value?.[0].format(userInfo?.format_lang?.date_format)), convertDateToSubmit(value?.[1].format(userInfo?.format_lang?.date_format))] || false : [],
                      } 
                    }
                }
            });
        }
        else{
            return setFilterWork({
                ...filterWork,
                page:1,
                [key]:value?.value||false
            });
        }
    };

    const onCloseDialog = () => {
        setOpen(false);
        setFileUpload([]);
        setOpenImportSucess(false);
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
          projectActionCreators.importFileProject(formDataUpload);
          setOpen(false);
          setOpenImportSucess(true);
        } else {
          setIsLoading(false);
          setDisable(false);
        }
      };
    
    const downloadErrorFile = () => {
        const error_id = errorId;
        if (error_id) {
          if (fileUpload && fileUpload.length > 0) {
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
          } else {
            setIsLoading(false);
          }
        }
    };

    const getListProjectType=()=>{
        const {getListProjectType} = projectActionCreators;
        getListProjectType({
            login: userInfo?.login,
            params: {
                limit: 20,
                args: []
            }
        });
    };

    const getListProjectUser=()=>{
        const {getListProjectUser} = projectActionCreators;
        getListProjectUser({
            login: userInfo?.login,
            params: {
                limit: 20,
                args: []
            }
        });
    };

    const getListProjectDepartment=()=>{
        const {getListProjectDepartment} = projectActionCreators;
        getListProjectDepartment({
            login: userInfo?.login,
            params: {
                limit: 20,
                args: []
            }
        });
    };

    const getListProjectStatus=()=>{
        const { actionCommonRequest } = commonActionCreators;
        let payload = {
            login: userInfo?.login,
            params: {
                field: "state"
            }
        }
        actionCommonRequest({
          data: payload,
          key: 'bas.project.management',
          method: 'get_selection_field_info',
        })
    };

    // useEffect(() => {
    //     const {isActionDoneSuccess} = statusWork;
    //     if (isActionDoneSuccess) {
    //         handleSearch();
    //     }
    // }, [statusWork]);
    return(
        <ListProjectComponent
            filterWork={filterWork}
            handleChangeFilterWork={handleChangeFilterWork}
            onClickSearch={onClickSearch}
            onCloseDialog={onCloseDialog}
            open={open}
            openImportSucess={openImportSucess}
            handleChangeFile={handleChangeFile}
            submitFile={submitFile}
            isDisable={isDisable}
            handleClickImport={handleClickImport} 
            isLoading={isLoading}
            fileUpload={fileUpload}
            downloadErrorFile={downloadErrorFile}
            setFilterWork={setFilterWork}
            actionSearchListType={handleSearch}
            handleSearchData={handleSearchData}
            handleCloneWork={handleCloneWork}
        />
    );
}
const mapStateToProps = (state) => ({
});

const mapDispatchToProps = (dispatch) => ({
    projectActionCreators:bindActionCreators(projectActions, dispatch),
    commonActionCreators: bindActionCreators(commonActions, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default  compose(
    withRouter,
    withConnect,
)(ListProjectContainer);