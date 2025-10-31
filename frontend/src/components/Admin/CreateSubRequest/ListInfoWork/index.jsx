import React, { memo, useEffect, useState, useMemo } from 'react';
import { Box } from '@material-ui/core';
import useStyles from './styles';
import Content from './Content';
import { useDispatch, useSelector } from 'react-redux';
import './style.css';
import { useParams } from 'react-router';
import * as workActions from '@actions/work';
import UploadFile from '@components/Admin/NewCreateProject/ListInfoProject/UploadFile';
import { useTranslation } from 'react-i18next';
import UploadFileCustom from './UploadFile'
import icons from '@assets/icon';
import * as _ from 'lodash';

const ListInfoWork = (props) => {
    const {
        errors,
        control,
        getValues,
        clearErrors,
        setError,
        setValue,
        dataCreateProfile,
        isDisabled,
        handleChangeFile,
        fileUpload,
        createSuccess,
        errorElementId,
        setErrorElementId,
        handleOnChangeText,
        dataClone,
    } = props;
    const { t } = useTranslation();

    const { id } = useParams();
    const [tab, setTab] = useState(0);
    const dispatch = useDispatch();
    const classes = useStyles();

    const processWork = useSelector((state) => state?.work?.dataWorkDetail);
    const detailWorkV2 = useSelector((state) => state?.work?.dataWorkDetailV2);

    useEffect(() => {
        if (!_.isEmpty(dataClone?.name_request)) return handleSetValueDetail(dataClone);
        if (processWork) return handleSetValueDetail(processWork);

    }, [processWork, dataClone]);

    const handleSetValueDetail = (data) => {
        setValue('name_request', data?.name_request);
        setValue('request_text', data?.request_text);
        setValue('partner_name', data?.partner_name ? data?.partner_name : '');
        setValue(
            'contract_department_sign',
            data?.contract_department_sign ? data?.contract_department_sign : ''
        );
        dispatch(workActions.actionAddContentProfile(data?.request_text_html));
    };
    const listTaskRender = !id ? listDefault : listApprove;
    const keyAddInfo = !id ? 3 : 4;
    const styleSubTask = {
        minWidth: '70px',
        marginRight: '3px',
        padding: 0,
        marginLeft: 2,
    };

    function arrayMin(arr) {
        return arr.reduce(function (p, v) {
            return p < v ? p : v;
        });
    }

    const dataParent = useSelector((state) => state?.work?.dataParentDetail);

    const dataTree = Object.keys(dataParent)?.length > 0 ? dataParent?.DATA : detailWorkV2;
    const list = useMemo(() => {
        const listChildren = dataTree?.children?.length > 0 ? dataTree.children : [];
        //   const listChildren = listChildren?.length > 0 ? listChildren.filter((child) => child.org_level === 4) : [];
        const listSubTask = Array.isArray(listChildren)
            ? listChildren?.map((item) => {
                  return {
                      name: item.department_name ? item.department_name : 'Hồ sơ trình tạm ứng',
                      listSubTask: item.subtask,
                      step: arrayMin(item.subtask)?.step,
                  };
              })
            : listChildren
            ? Object.keys(listChildren).map((key) => {
                  return { name: key, listSubTask: listChildren[key] };
              })
            : [];

        const listSubTaskSort = listSubTask.sort((a, b) => a.step - b.step);
        return listSubTaskSort;
    }, [dataTree]);

    const checkTabRender = () => {
        if (errorElementId && errorElementId !== '') {
            switch (errorElementId) {
                case 'name_request' || 'request_text':
                    return 'isShowContent';
                default:
                    return '';
            }
        }
    };

    useEffect(() => {
        if (errorElementId && errorElementId !== '') {
            if (checkTabRender() === 'isShowContent') {
                setTab(0);
            }
        }
    }, [errorElementId]);
    const handleChangeTab = (tab) => {
        setTab(tab);
        setErrorElementId('');
    };
    return (
        <Box className={classes.root}>
            <nav className="left">
                {Array.isArray(listDefault) &&
                    listDefault?.length > 0 &&
                    listDefault.map((item, index) => {
                        const isSelected = tab === index ? true : false;

                        const isSubTask = item === 'Tác vụ';
                        return (
                            <p
                                className={`tab ${isSelected ? 'selected' : ''}`}
                                style={{ zIndex: listDefault.length - index }}
                                onClick={() => handleChangeTab(index)}
                                style={
                                    isSubTask
                                        ? styleSubTask
                                        : { minWidth: 'unset', marginLeft: '-1px' }
                                }
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  {t(item)}
                                  {
                                    (item === 'file_dinh_kem' && fileUpload?.length == 0)
                                    ? <img src={icons.dangerTriangle} width={20} height={20} /> 
                                    : null
                                  }
                                </span>
                            </p>
                        );
                    })}
            </nav>
            <div
                style={{
                    display: checkTabRender() === 'isShowContent' || tab === 0 ? 'block' : 'none',
                }}
            >
                <Content
                    control={control}
                    errors={errors}
                    clearErrors={clearErrors}
                    setError={setError}
                    setValue={setValue}
                    dataCreateProfile={dataCreateProfile}
                    handleOnChangeText={handleOnChangeText}
                    getValues={getValues}
                    isDisabled={isDisabled}
                />
            </div>
            <div
                style={{
                    display:
                        checkTabRender() === 'isShowUploadFile' || tab === 1 ? 'block' : 'none',
                }}
            >
                {/* {' '}
                <UploadFile
                    isDisabled={isDisabled}
                    handleChangeFile={handleChangeFile}
                    fileUpload={fileUpload}
                    createSuccess={createSuccess}
                    uploadFileId={'sub_request'}
                    errorField={errors}
                    control={control}
                />{' '} */}
              <UploadFileCustom 
                handleChangeFilterProfile={handleChangeFile}
                dataCreateProfile={fileUpload}
              />
            </div>
        </Box>
    );
};

ListInfoWork.propTypes = {};

export default memo(ListInfoWork);
const listDefault = [
    'noi_dung',
    'file_dinh_kem',
    // 'Thông tin bổ sung',
];
const listApprove = ['noi_dung', 'file_dinh_kem'];
