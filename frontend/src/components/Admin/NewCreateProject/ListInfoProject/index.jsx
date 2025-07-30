import React, { memo, useEffect, useState } from 'react';
import { Box } from '@material-ui/core';
import useStyles from './styles';
// import { useDispatch } from "react-redux";
import './style.css';
import { useParams } from 'react-router';
import UploadFileCustom from './UploadFile';
import MemberInfomation from './MemberInfomation';
import MileStoneComponent from './MileStoneComponent';
import CommentAndAttachComponent from '../../NewCreateProFileComponent/ListInfo/CommentAndAttachment';
import SubordinateProject from './SubordinateProject';
const ListInfoProject = (props) => {
    const {
        errors, // error field
        control, // controller
        getValues, // get value field
        clearErrors, // clear error field
        setError, // set error for field
        setValue, // set value for filed
        errorElementId, // error id
        setErrorElementId,
        handleCheckFileMax, // check file max
        handleCheckTypeSupported, // check type file support
        onClickUploadComment, // click upload comment
        handleDataComment, // handle get data comment
        dataComment, // data comment / tab nd trao doi
        handleChangefileRejections,
        handleDownloadFile,
        handleSearch, // search list selection
        handleFocus, // call api
        dataOption, // data list
        isLoading, // loading list
        isSearching, //searching list
        handleChange,
        fileUpload,
        handleChangeFile,
        isDisabled, // auto view,
        maxTime, // max time deadline
        dataShowComment,
        isLoadingComment,
    } = props;
    const { id } = useParams();
    const [tab, setTab] = useState(0);
    // const dispatch = useDispatch();
    const classes = useStyles();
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
    const listView = id ? listViewDetail : listTab;

    const handleChangeInput = async () => {
        // to do
    };

    const handleChangeSelection = async () => {
        // to do
    };

    return (
        <Box className={classes.root}>
            <nav className="left">
                {Array.isArray(listView) &&
                    listView?.length > 0 &&
                    listView.map((item, index) => {
                        const isSelected = tab === index ? true : false;
                        const isUpload =
                            item === 'File đính kèm' ? true : false;
                        return (
                            <p
                                className={`tab ${
                                    isSelected ? 'selected' : ''
                                }`}
                                style={{
                                    zIndex: listView.length - index,
                                    minWidth: 'unset',
                                    marginLeft: isUpload ? '-7px' : '-1px',
                                }}
                                onClick={() => handleChangeTab(index)}
                            >
                                {item}
                            </p>
                        );
                    })}
            </nav>
            <div style={{ display: tab === 0 ? 'block' : 'none' }}>
                <MemberInfomation
                    control={control}
                    handleSearch={handleSearch}
                    handleFocus={handleFocus}
                    dataOption={dataOption}
                    isLoading={isLoading}
                    isSearching={isSearching}
                    errors={errors}
                    handleChange={handleChange}
                    isDisabled={isDisabled}
                />
            </div>
            <div style={{ display: tab === 1 ? 'block' : 'none' }}>
                <MileStoneComponent
                    control={control}
                    isDisabled={isDisabled}
                    maxTime={maxTime}
                    errors={errors}
                    handleChangeInput={handleChangeInput}
                    handleChangeSelection={handleChangeSelection}
                />
            </div>
            <div style={{ display: tab === 2 ? 'block' : 'none' }}>
                <UploadFileCustom
                    fileUpload={fileUpload}
                    handleChangeFile={handleChangeFile}
                    isDisabled={isDisabled}
                    setValue={setValue}
                    uploadFileId={'project_id'}
                    errorField={errors}
                    control={control}
                />
            </div>
            <div style={{ display: tab === 3 ? 'block' : 'none' }}>
                <SubordinateProject control={control} />
            </div>
            <div style={{ display: tab === 4 ? 'block' : 'none' }}>
                <CommentAndAttachComponent
                    stateComment={dataComment}
                    handleCheckFileMax={handleCheckFileMax}
                    handleCheckTypeSupported={handleCheckTypeSupported}
                    handleChangefileRejections={handleChangefileRejections}
                    dataComment={dataShowComment}
                    handleDataComment={handleDataComment}
                    onClickUploadComment={onClickUploadComment}
                    handleDownloadFile={handleDownloadFile}
                    control={control}
                    setValue={setValue}
                    getValues={getValues}
                    isReload={isLoadingComment}
                    isLoadingComment={isLoadingComment}
                />
            </div>
        </Box>
    );
};

ListInfoProject.propTypes = {};

export default memo(ListInfoProject);
const listTab = ['Thành viên', 'Cột mốc', 'File đính kèm'];

const listViewDetail = [
    'Thành viên',
    'Cột mốc',
    'File đính kèm',
    'Dự án cấp dưới',
    'Nội dung trao đổi',
];
