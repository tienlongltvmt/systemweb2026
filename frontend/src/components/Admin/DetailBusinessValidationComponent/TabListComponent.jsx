import React, { memo, useMemo, useState } from 'react';
import Content from './Content/Content';
import UploadFileCustom from './UploadFile/UploadFile';
import './style.css';
import TreeBusiness from './TreeBusiness';
import DialogComponent from '@helpers/DialogComponent';
import iconDownloadFile from '@assets/icon/iconDownloadFile.svg';
import iconAttachActive from '@assets/icon/iconAttachActive.svg';
import ExportPdfComponent from '@components/Admin/DetailBusiness/ExportPdf';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router';
import useStyles from './styles';
import InfoMation from './InfoMation/InfoMation';
import * as workActions from '@actions/work';


const TabListComponent = (props) => {
  const {
    selected, 
    setSelected,
    errors,
    control,
    handleChangeFilterProfile,
    onChangeSearch,
    getValues,
    clearErrors,
    setError,
    setValue,
    dataCreateProfile,
    handleActionsWork,
    isDisabled,
    handleActionsWorkAprroved,
    isSearching
  } = props;
  const classes = useStyles();
  const arrayTabs = ['Nội dung xử lý hồ sơ', 'Nội dung ngân sách & tạm ứng', 'File đính kèm'];
  const [dataContent, setDataContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVisble, setIsVisible] = useState(false);
  const { id } = useParams();
  const handleOnChangeText = (fielName, content, contentLengt) => {
    setDataContent(content);
    setValue('request_text', content);
    if (_.isEmpty(String(content)) || contentLengt > 8000) {
      setError('request_text', {
        type: 'manual',
        message: 'Hãy nhập mô tả công việc và không quá 8000 kí tự',
      });
    } else {
      clearErrors('request_text');
    }
  };
  const files = useSelector((state) => state?.work?.listFiles);
  const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  const dataParent = useSelector((state) => state?.work?.dataParentDetail);
  const detailWorkV2 = useSelector((state) => state?.work?.dataWorkDetailV2);
  const dataTree =   Object.keys(dataParent)?.length > 0 ? dataParent?.DATA : detailWorkV2;
 
  function arrayMin(arr) {
    return arr.reduce(function (p, v) {
      return p < v ? p : v;
    });
  }
 
  const list = useMemo(() => {
    const listChildren =
      dataTree?.children?.length > 0 ? dataTree.children : [];
    //   const listChildren = listChildren?.length > 0 ? listChildren.filter((child) => child.org_level === 4) : [];
    const listSubTask = Array.isArray(listChildren)
      ? listChildren?.map((item) => {
          return {
            name: item.department_name
              ? item.department_name
              : 'Hồ sơ trình tạm ứng',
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

  const onClose = () => {
    setIsVisible(false);
    dispatch(workActions.actionResetFile());
  };

  const handleClickFile = (item) => {
    handleDownLoadFile(item);
  };


  const renderContent = () => {
    return (
      <>
        <div className={classes.listFileModal}>
          {Array.isArray(files) && files.length > 0 ? (
            files.map((e) => {
              return (
                <div className={classes.list}>
                  <div className={classes.groupList}>
                    <img src={iconAttachActive} className={classes.iconFile} />
                    <Typography noWrap className={classes.textFileModal}>
                      {e?.file_name ? e.file_name : ''}
                    </Typography>
                  </div>
                  <div className={classes.groupList}>
                    <img
                      src={iconDownloadFile}
                      className={classes.iconFile}
                      onClick={() => handleClickFile(e)}
                    />
                  </div>
                </div>
              );
            })
          ) : (
            <div
              style={{
                marginTop: 24,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              Không có file đính kèm
            </div>
          )}
        </div>
      </>
    );
  };
  return (
    <div className={classes.listTab}>
      <nav className="left">
        {arrayTabs.map((item, index) => {
          const isSelected = selected === index ? true : false;
          return (
            <p className={`tab ${isSelected ? 'selected' : ''}`} style={{ zIndex: arrayTabs.length - index }} onClick={() => setSelected(index)}>
              {item}
            </p>
          );
        })}
      </nav>
      {selected === 0 && 
      <TreeBusiness
      detailWorkV2={detailWorkV2}
      listSubTaskSort={list}
      setIsVisible={setIsVisible}
      setIsLoading={setIsLoading}
      />}
      {/* {selected === 1 && <Content control={control} errors={errors} handleOnChangeText={handleOnChangeText} dataContent={dataContent} />} */}
      {selected === 1 && <InfoMation 
      dataCreateProfile={dataCreateProfile}
      handleChangeFilterProfile={handleChangeFilterProfile}
      onChangeSearch={onChangeSearch}
      getValues={getValues}
      errors={errors}
      getValues={getValues}
      control={control}
      setValue={setValue}
      isDisabled={isDisabled}
      isSearching={isSearching}
      />}
      {selected === 2 && <UploadFileCustom />}
      <div style={{margin:'12px 0'}}></div>
      { id && processWork && processWork?.type  === 'cms' && list?.length > 0 && <ExportPdfComponent listSubTaskSort={list}/>} 
      <DialogComponent
        openDialog={isVisble}
        onCloseDialog={onClose}
        dialogTitle="Danh sách File đính kèm"
        children={renderContent()}
        actionBottom={false}
        width={445}
        height={300}
        loading={isLoading}
      />
    </div>
  );
};

export default memo(TabListComponent);
