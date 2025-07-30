import React, { useEffect, useState } from 'react';
import { Box, Grid, Button, Typography, SvgIcon } from '@material-ui/core';
import useStyles from './styles';
import { colors } from '@constants/colors';
import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
} from '@material-ui/lab';
import circleRoundIcon from '@assets/icon/circleRoundIcon.svg';
import { renderButtonApproved } from '@commons/utils';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { icons } from '@assets/index';
import { ProcessLoading } from '@helpers';
import ExportPdfComponent from '../ExportPdf';
import { TreeItem, TreeView } from '@material-ui/lab';
import { styled, withStyles } from '@material-ui/styles';
import images from '@assets/images';
import * as workActions from '@services/actions/work';
import DialogComponent from '@helpers/DialogComponent';
import { handleDownLoadFile } from '@constants/shared';

import DialogListFile from '@helpers/DialogListFile';
import DOMPurify from 'dompurify';


const StyledTreeItem = withStyles((theme) => ({
  iconContainer: {
    '& .close': {
      opacity: 0.3,
    },
  },
  group: {
    marginLeft: 7,
    paddingLeft: 18,
  },
}))((props) => (
  <Box>
    <TreeItem {...props} />
    {props.content}
  </Box>
));
const ValidationProcessComponent = (props) => {
  const { handleActionsWork , listSubTaskSort, openDialog, request_id } = props;
  const dataDetailApprovedInfo = useSelector(
    (state) => state?.work?.dataDetailApprovedInfo
  );
  const [listActions, setListActions] = useState([]);
  const isGetWorkDetail = useSelector(
    (state) => state?.work?.status?.isGetWorkDetail
  );
  const isLoading = useSelector((state) => state?.work?.status?.isLoading);
  const classes = useStyles();
  const dataDetail = useSelector((state) => state?.work?.dataWorkDetailV2);
  const dataParent = useSelector((state) => state?.work?.dataParentDetail);
  const files = useSelector((state) => state?.work?.listFiles);
  const userInfo = getUserInfoAruze();
  useEffect(() => {
    if (dataDetailApprovedInfo && dataDetail) {
      const dataTmp = renderButtonApproved({
        closed: dataDetailApprovedInfo?.closed,
        flag_active: dataDetailApprovedInfo?.flag_active,
        flag_cancel: dataDetailApprovedInfo?.flag_cancel,
        userLogged: userInfo?.uid,
        user_id: dataDetailApprovedInfo?.user_id,
        flag_reject: dataDetail?.flag_reject,
      });
      setListActions(dataTmp);
    }
  }, [dataDetailApprovedInfo, dataDetail])

  useEffect(() => {
    if (dataDetail?.user?.id
      && userInfo?.uid
      && dataDetail?.user?.id === userInfo?.uid 
      && dataDetail.id === request_id 
      && dataDetail.started) {
      handleActionsWork();
  }
  }, [dataDetail, request_id])

  return (
    <div className={classes?.container}>
      {!isGetWorkDetail && !isLoading && (
        <div className={classes?.containerActions}>
          {listActions &&
            Array.isArray(listActions) &&
            listActions.length > 0 &&
            listActions.map((item) => (
              <ButtonCustom
                titleButton={item?.title}
                styleButton={{
                  ...styles?.buttonGray,
                  backgroundColor: item?.isDisable
                    ? colors?.borderGray
                    : colors?.lightYellow,
                }}
                isDisable={item?.isDisable}
                onClick={()=>openDialog(item?.key)}
              />
            ))}
        </div>
      )}
      {!isGetWorkDetail &&
        !isLoading &&
        listSubTaskSort &&
        Array.isArray(listSubTaskSort) &&
        listSubTaskSort.length > 0 && (
          <Box className={classes.containerTimeline}>
            <Timeline align="left" className={classes.timeLine}>
              {listSubTaskSort &&
                listSubTaskSort.length > 0 &&
                listSubTaskSort.map((item, index) => (
                  <Box className={classes.listWork}>
                    {/* <Box className={classes.title}>{item?.state}</Box> */}
                    <Box
                      style={{ width: '100%', padding: '10px  0px 10px 0px' }}
                    >
                      <TreeView
                        aria-label="customized"
                        defaultExpanded={['1']}
                        defaultCollapseIcon={<MinusSquare />}
                        defaultExpandIcon={<PlusSquare />}
                        // defaultEndIcon={<CloseSquare />}
                        sx={{
                          height: 264,
                          flexGrow: 1,
                          maxWidth: 400,
                          overflowY: 'auto',
                          background: '#fff !important',
                        }}
                      >
                        <StyledTreeItem
                          nodeId={index + 1}
                          label={
                            <div
                              style={{
                                fontSize: 16,
                                color: 'black',
                                fontWeight: '500',
                              }}
                            >
                              {item?.name ? item?.name : ''}
                            </div>
                          }
                          classes={classes.treeItem}
                        >
                          {item?.listSubTask &&
                            Array.isArray(item?.listSubTask) &&
                            item?.listSubTask.length > 0 &&
                            item?.listSubTask
                              .sort((a, b) => a.step - b.step)
                              .map((task, key) => {
                                return (
                                  <ItemsProcess
                                    key={key}
                                    {...task}
                                    state={task?.name_request}
                                    files={files}
                                  />
                                );
                              })}
                        </StyledTreeItem>
                      </TreeView>
                    </Box>
                  </Box>
                  // <TimelineItem>
                  //   <TimelineSeparator>
                  //     <img src={circleRoundIcon} alt="" />
                  //     {listSubTaskSort.length - 1 !== index && <TimelineConnector />}
                  //   </TimelineSeparator>

                  // </TimelineItem>
                ))}
            </Timeline>
            {dataDetailApprovedInfo &&
              dataDetailApprovedInfo.request_type === 'cms' && (
                <ExportPdfComponent listSubTaskSort={listSubTaskSort} />
              )}
          </Box>
        )}
      <Box
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 20,
        }}
      >
        <ProcessLoading isLoading={isGetWorkDetail || isLoading} />
      </Box>
    </div>
  );
};

export default React.memo(ValidationProcessComponent);

const ButtonCustom = (props) => {
  const { titleButton, styleButton, onClick, isDisable } = props;
  return (
    <Button disabled={isDisable} onClick={onClick} style={styleButton}>
      <Box style={styles?.titleButton}>{titleButton}</Box>
    </Button>
  );
};

const ItemsProcess = (props) => {
  const {
    key,
    name_request,
    assign_department,
    reason_validation,
    user,
    state,
    files,
    position,
    id,
    done_reason,
    wait_done_reason,
    done_approve_attachment_ids
  } = props;
  const dispatch = useDispatch();
  const classes = useStyles();
  const [isVisble, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const statusGetFiles = useSelector(
    (state) => state?.work?.status.isGetListFile
  );

  useEffect(() => {
    if (statusGetFiles) {
      const timeOutId = setTimeout(() => {
        setIsLoading(false);
      }, 1000);
      return () => clearTimeout(timeOutId);
    }
  }, [statusGetFiles]);
  const onClose = () => {
    setIsVisible(false);
    dispatch(workActions.actionResetFile());
  };

  const handleGetFileAttchment = (payload) => {
    setIsLoading(true);
    const data = {
      login: getUserInfoAruze().login,
      request_id: payload,
    };
    dispatch(workActions.getAttchmentFiles(data));
  };

  const [ids, setIds] = React.useState([]);
  const onClickShowListFile = (id) => {
    handleGetFileAttchment(+id);
    setIsVisible(true);
  };
  const handleLoadMore = (key) => {
    const idExist = ids.findIndex((item) => item === key);
    const cloneIds = [...ids];
    if (idExist !== -1) {
      cloneIds.splice(idExist, 1);
    } else {
      cloneIds.push(key);
    }
    setIds(cloneIds);
  };

  const isLoadMore = ids.includes(key);

  const handleClickFile = (item) => {
    handleDownLoadFile(item);
  };

  const concatStringByTags = (string, tags) => {
    const tagLowCase = tags.toLowerCase();
    switch (tagLowCase) {
      case 'p':
      case 'strong':
      case 'em':
      case 'li':
      case 'ul':
      case 'p':
      case 'pre':
        return `${string}</${tagLowCase}>`;

      default:
        return string;
    }
  };
  useEffect(() => {
    const isButtonView = document.getElementById('loadMore');
    if(isButtonView) {
      isButtonView.addEventListener('click', () => 
      {
        handleLoadMore(key)
      });

    }
})
  const createMarkup = (string) => {
    if (string && typeof string === 'string' && string.length > 200) {
      let stringTmp = string.toString().slice(0, 200) + '...' + 
      '<span id="loadMore" style=\"color:#4c91e1; cursor: pointer\">Xem thêm</span>';
      var temp = document.createElement('div');
      temp.innerHTML = stringTmp;
      let all = temp.getElementsByTagName('*');
      let tags = [];
      for (var i = 0, max = all.length; i < max; i++) {
        let tagName = all[i].tagName;
        const indexTags = tags.findIndex((item) => item?.tags == tagName);
        if (indexTags == -1) {
          tags.unshift({
            tags: tagName,
            count: 1,
          });
        } else {
          tags[indexTags].count += 1;
        }
      }
      tags &&
        tags.length > 0 &&
        tags.map((item) => {
          if (Math.floor(item?.count % 2) !== 0) {
            return (stringTmp = concatStringByTags(stringTmp, item?.tags));
          }
        });
      return {
        __html: stringTmp,
      };
    }
    return {
      __html: string,
    };
  };

  const content =
    reason_validation !== '' && done_reason === '' && wait_done_reason === ''
      ? reason_validation
      : done_reason !== '' &&
        reason_validation === '' &&
        wait_done_reason === ''
      ? done_reason
      : wait_done_reason !== '' &&
        reason_validation === '' &&
        done_reason === ''
      ? wait_done_reason
      : '';
  return (
    <Box className={classes?.containerItem} key={key}>
      {/* fix bug xss */}
      <Box className={classes?.boxDepartment}>
        <Typography className={classes?.txtDepartmentName}>{state}</Typography>
        <Typography className={classes?.txtComment}>
          {String(content) && content?.length > 200 && !isLoadMore ? (
            <>
              <span
                className={classes?.richText}
                dangerouslySetInnerHTML={createMarkup(DOMPurify.sanitize(content))}
              />
            </>
          ) : isLoadMore && content?.length > 200 ? (
            <Typography className={classes.subText}>
              <div
                className={classes?.richText}
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }}
                style={{ marginBottom: 10 }}
              ></div>
              <span
                className={classes.oneMore}
                onClick={() => handleLoadMore(key)}
              >
                Thu gọn
              </span>
            </Typography>
          ) : String(content) !== '' ? (
            <div
              className={classes?.richText}
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }}
              style={{ marginBottom: 10 }}
            />
          ) : null}
        </Typography>
      </Box>
      <Box className={classes.footer}>
        <Box className={classes.groupBox}>
          <img src={icons.groupBox} alt="" />
          <Typography className={classes.groupComment}>
            {assign_department && assign_department?.name
              ? assign_department?.name
              : ''}
          </Typography>
        </Box>
        <Box className={classes.groupBox}>
          <img
            src={images?.avatarDefault}
            alt=""
            className={classes.uploadFileImage}
          />
          <Typography className={classes.groupComment}>
            {user && user?.name ? user?.name : ''}
          </Typography>
        </Box>
        {  done_approve_attachment_ids && Array.isArray(done_approve_attachment_ids) && done_approve_attachment_ids.length > 0 &&
            (
          <Box className={classes.groupBox}>
            <img
              src={icons.iconFileModal}
              alt=""
              className={classes.uploadFileImage}
            />
            <Typography
              className={classes.textFile}
              onClick={() => onClickShowListFile(id)}
            >
              Xem file đính kèm
            </Typography>
          </Box>
        )}

    <DialogListFile
        openDialog={isVisble}
        onCloseDialog={onClose}
        loading={isLoading}
        handleClickFile={handleClickFile}
        files={files}
    />
      </Box>
    </Box>
  );
};

const styles = {
  buttonGray: {
    marginLeft: 10,
    marginTop: 10,
    height: 32,
    borderRadius: 5,
    backgroundColor: colors?.borderGray,
    padding: '0px 15px 0px 15px',
  },
  buttonYellow: {
    marginLeft: 10,
    height: 32,
    borderRadius: 5,
    backgroundColor: colors?.lightYellow,
    padding: '0px 15px 0px 15px',
  },
  titleButton: {
    fontSize: 14,
    fontWeight: '400',
    color: colors?.white,
  },
  buttonActions: {
    width: 134,
    height: 32,
    marginTop: 10,
    borderRadius: 5,
    backgroundColor: colors?.lightWhite,
    display: 'flex',
    alignItems: 'center',
  },
  iconBtn: {
    width: 10,
    height: 11,
  },
  titleBtnAct: {
    fontSize: 14,
    fontWeight: '400',
    color: colors?.black,
  },
};

function MinusSquare(props) {
  return (
    <SvgIcon fontSize="inherit" style={{ width: 14, height: 14 }} {...props}>
      {/* tslint:disable-next-line: max-line-length */}
      <path d="M22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0zM17.873 11.023h-11.826q-.375 0-.669.281t-.294.682v0q0 .401.294 .682t.669.281h11.826q.375 0 .669-.281t.294-.682v0q0-.401-.294-.682t-.669-.281z" />
    </SvgIcon>
  );
}

function PlusSquare(props) {
  return (
    <SvgIcon fontSize="inherit" style={{ width: 14, height: 14 }} {...props}>
      {/* tslint:disable-next-line: max-line-length */}
      <path d="M22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0zM17.873 12.977h-4.923v4.896q0 .401-.281.682t-.682.281v0q-.375 0-.669-.281t-.294-.682v-4.896h-4.923q-.401 0-.682-.294t-.281-.669v0q0-.401.281-.682t.682-.281h4.923v-4.896q0-.401.294-.682t.669-.281v0q.401 0 .682.281t.281.682v4.896h4.923q.401 0 .682.281t.281.682v0q0 .375-.281.669t-.682.294z" />
    </SvgIcon>
  );
}

const listfile = [
  'anhtudeptrai.png',
  'anhthaideptrai.xls',
  'anhbaodeptrai.pdf',
];
