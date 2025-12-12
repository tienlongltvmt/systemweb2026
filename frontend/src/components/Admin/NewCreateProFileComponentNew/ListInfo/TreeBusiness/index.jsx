import React, { memo, useEffect, useState, Fragment } from 'react';
import PropTypes from 'prop-types';
import SvgIcon from '@material-ui/core/SvgIcon';
import { alpha, makeStyles, withStyles } from '@material-ui/core/styles';
import TreeView from '@material-ui/lab/TreeView';
import TreeItem from '@material-ui/lab/TreeItem';
import Collapse from '@material-ui/core/Collapse';
import { useSpring, animated } from 'react-spring'; // web.cjs is required for IE 11 support
import { Box, Button, Grid, Tooltip, Typography, Zoom } from '@material-ui/core';
import useStyles from './styles';
import { useDispatch, useSelector } from 'react-redux';
import { calculateSLA, showStatusWork, getUserLoginForUrl, toastFail } from '@commons/utils';
import { getTokenAzure, getUserInfoAruze } from '@commons/storage';
import { renderButton } from '@commons/utils';
import { colors } from '@constants/colors';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory, useParams } from 'react-router';
import { renderButtonApproved } from '@commons/utils';
import * as workActions from '@services/actions/work';
import { icons, images } from '@assets';
import { convertDateStringToLocal, getAvatarUrl } from '@constants/shared';
import {mappingData} from '../../../WorkCompletedComponent/contants';
import DialogListFile from '@helpers/DialogListFile';
import DOMPurify from 'dompurify';


function TransitionComponent(props) {
  const style = useSpring({
    from: { opacity: 0, transform: 'translate3d(20px,0,0)' },
    to: {
      opacity: props.in ? 1 : 0,
      transform: `translate3d(${props.in ? 0 : 20}px,0,0)`,
    },
  });

  return (
    <animated.div style={style}>
      <Collapse {...props} />
    </animated.div>
  );
}

TransitionComponent.propTypes = {
  /**
   * Show the component; triggers the enter or exit states
   */
  in: PropTypes.bool,
};

const StyledTreeItem = withStyles((theme) => ({
  iconContainer: {
    '& .close': {
      opacity: 0.3,
    },
  },
  group: {
    marginLeft: 24,
    gap:8,
  },
  '& .MuiTreeItem-label': {
    marginLeft: 8,
  },
  '& .MuiTreeItem-label': {
    marginLeft: 8,
  },
}))((props) => (
  <Box>
    <TreeItem {...props} TransitionComponent={TransitionComponent} />
    {props.content}
  </Box>
));

const TreeBusiness = (props) => {
  const { detailWorkV2, listSubTaskSort, handleActionsWork, setIsVisible, setIsLoading,children,additional_request,handleClickFile } = props;
  const { id } =useParams();
  const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  const statusGetFiles = useSelector((state) => state?.work?.status.isGetListFile);

  const history = useHistory();
  const userInfo = getUserInfoAruze();

  const [dataModalFile,setDataModalFile] = useState(false);

  const changePageSubTask = (request_id, flag_approved, code_request) => {
    // if (request_id) {
    //   if (!flag_approved) {
    //     return history.push({
    //       pathname: `${PATH_ROUTE.detailRequestNew}/${request_id}`,
    //       state: { code_request },
    //     });
    //   } else {
        return history.push({
          pathname: `${PATH_ROUTE.detailRequestNew}/${request_id}`,
        });
      // }
    // }
  };
  useEffect(() => {
    if (statusGetFiles) {
      const timeOutId = setTimeout(() => {
        setIsLoading(false);
      }, 1000);
      return () => clearTimeout(timeOutId);
    }
  }, [statusGetFiles]);

  const classes = useStyles();
  const [ids, setIds] = React.useState([]);
  // const isCalling = useSelector((state) => state?.work?.status?.isCalling);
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
  // render rich text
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

  const createMarkup = (string) => {
    if (string && typeof string === 'string' && string.length > 500) {
      let stringTmp = string.toString().slice(0, 500) + '...';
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

  // 
  const onClickShowListFile = (attachments) => {
    // handleGetFileAttchment(+id);
    // setIsVisible(true);
    setDataModalFile(attachments);
  };

  const onCloseModalFile =()=>{
    setDataModalFile(false);

  }

  const userLogged = getUserInfoAruze()?.uid;
  const renderContentTreeItem = (item, setIsVisible, setIsLoading,changePageSubTask) => {
    const {
      // reason_validation,
      id,
      // flag_approved,
      name,
      // closed,
      // hr_rate_id,
      // quality_of_work,
      // request_type,
      // type,
      // personal_attitude,
      // done_approve_attachment_ids,
      // flag_reject,
      // user_id,
      // done_reason,
      // wait_done_reason,
      // category,
      attachments,
      reason = '',
      state = {},
      user_id = {},
    } = item;
    const userToken = getTokenAzure();
    const userLogin = getUserLoginForUrl();
    const handleClickSLA = () => {
      if (processWork?.created_by_id === userLogged) {
        return handleActionsWork('approveSLA',id);
      }
      return handleActionsWork('changeTimeComplete',id);
    };
    const isLoadMore = ids.includes(id);

    const dataViewStage = state?.light_mode
    const bgColorStatus = dataViewStage?.bg_color ? dataViewStage?.bg_color : ''
    const borderStatus = dataViewStage?.border_color && dataViewStage?.border_color !== '' ?  `1px solid ${dataViewStage.border_color}` : ''
  
    const colorTextStatus = dataViewStage?.label_color ? dataViewStage?.label_color : ''

    return (
      <Box className={classes.rootElementTree}>
        <Grid className={classes.rootHeaderTree}>
          <Grid item xs={12} md={3} lg={4} className={classes.opinionUser}>
            Ý kiến người thực hiện:
          </Grid>
          <Grid item xs={12} md={9} lg={8}className={classes.headerGroup}>
            <Grid item xs={7} md={7}  style={{display:'flex',alignItems:'center'}}>
              <Tooltip
                title={
                  <ShowToolTipInfo
                    name={item?.user_id?.name}
                    departmentName={item?.assign_department?.name}
                    phone={item?.user_id?.phone}
                    email={item?.user_id?.email}
                  />
                }
                arrow
                placement="bottom"
                TransitionComponent={Zoom}
              >
                <Box className={classes?.boxIconValue} style={{paddingLeft:'7%'}}>
                  {
                    item?.user_id?.name &&
                    <img
                      className={classes?.avatarStyle}
                      src={getAvatarUrl(user_id)}
                    />
                  }
                  <div className={classes.divUser}>
                    <Typography className={classes?.txtUsername}>{item?.user_id?.name || ''}</Typography>
                    {item?.user_id && item?.user_id?.name && item?.user_id?.position?.name ? '-' : ''}
                    <Typography className={classes?.txtUsername}>{item?.user_id?.position?.name || ''}</Typography>
                  </div>

                </Box>

              </Tooltip>
            </Grid>
            <Grid xs={5} md={5} style={{display:'flex',alignItems:'center',justifyContent:'flex-end'}}>
             {mappingData(item?.user?.active) && 
                <Tooltip title={mappingData(item?.user_id?.status.active) ? mappingData(item?.user_id?.status.active)?.label : ''} arrow placement="top-start" TransitionComponent={Zoom}>
                  <Box className={classes?.boxIconValue} style={{marginRight:4}}>
                    <Box className={classes?.iconStatus} style={{mask: `url(${icons.iconCircleAlert})`,backgroundColor:`${mappingData(item?.user_id?.status.active)?.color}`}} />
                  </Box>
                </Tooltip>
              }
              <Tooltip title={'Phòng ban'} arrow placement="top-start" TransitionComponent={Zoom}>
                <Box className={classes?.boxIconValue} style={{ justifyContent: 'flex-end', paddingRight: 10 }}>
                  <img className={classes?.iconClock} src={icons?.departmentIcon} />
                  <Typography className={classes?.txtClock} style={{ fontWeight: 'bold' }}>
                    {item?.assign_department?.name}
                  </Typography>
                </Box>
              </Tooltip>
            </Grid>
          </Grid>
        </Grid>
        <Box className={classes.content}>
          <Box className={classes.contentTree}>
            <div>
              {String(reason) && reason?.length > 500 && !isLoadMore ? (
                <>
                  <div className={classes?.richText} dangerouslySetInnerHTML={createMarkup(DOMPurify.sanitize(reason))} />
                  <span className={classes.oneMore} onClick={() => handleLoadMore(id)}>
                    Xem Thêm
                  </span>
                </>
              ) : isLoadMore && reason?.length > 500 ? (
                <Typography className={classes.subText}>
                  <div className={classes?.richText} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(reason) }} style={{ marginBottom: 10 }}></div>
                  <span className={classes.oneMore} onClick={() => handleLoadMore(id)}>
                    Thu gọn
                  </span>
                </Typography>
              ) : String(reason) !== '' ? (
                <div className={classes?.richText} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(reason) }} />
              ) : null}
            </div>
            <Box className={classes.groupItem} style={{ borderBottom: item?.parent ? 'none' : '' }}>
              <Box className={classes.boxRightAction}>
                <Grid xs={12} md={12} container direction="row" alignItems="center" style={{ gap: 20, display: 'flex' }}>
                  <Grid item xs={2} md={2}>
                    <Typography className={classes.headingNameRequest} onClick={() => changePageSubTask(id, false, name)}>
                      {name ? `Mã CV: ${name} ` : ''}
                    </Typography>
                  </Grid>
                  <Grid item xs={2} md={2}>
                    <Typography className={classes.categoryName}>{item.category_id?.name || ''}</Typography>
                  </Grid>
                  <Grid item xs={2} md={2}>
                    <Tooltip title={'Deadline'} arrow placement="top-start" TransitionComponent={Zoom}>
                      <Box className={classes?.boxIconFirst}>
                        <img className={classes?.iconClock} src={icons?.iconDate} onClick={() => handleClickSLA()} />
                        <Typography className={classes?.txtClock}>{item?.deadline_date ? convertDateStringToLocal(item?.deadline_date) : ''}</Typography>
                      </Box>
                    </Tooltip>
                  </Grid>
                  <Grid
                    item
                    xs={1}
                    md={1}
                    style={{ marginRight: 4 }}
                    onClick={() =>
                      processWork?.created_by_id === userLogged?.uid ? handleActionsWork('approveSLA') : handleActionsWork('changeTimeComplete')
                    }
                  >
                    <Tooltip title={'SLA'} arrow placement="top-start" TransitionComponent={Zoom}>
                      <Box className={classes?.boxIconValue} style={{ width: 48 }}>
                        <img className={classes?.iconClock} src={icons?.iconClock} />
                        <Typography className={classes?.txtClock}>{item?.bas_limit_time}</Typography>
                      </Box>
                    </Tooltip>
                  </Grid>
                  <Grid item xs={3} md={3}>
                    {attachments && Array.isArray(attachments) && attachments.length > 0 && (
                      <Box className={classes.groupBox} style={{ marginLeft: 24 }}>
                        <img src={icons.iconFileModal} alt="" className={classes.uploadFileImage} />
                        <Typography className={classes.textFile} onClick={() => onClickShowListFile(attachments)}>
                          Xem Tệp đính kèm
                        </Typography>
                       
                      </Box>
                    )}
                  </Grid>
                </Grid>
              </Box>
            </Box>
          </Box>
      <Typography className={classes?.statusWork}  style={{ backgroundColor: bgColorStatus, color: colorTextStatus, border: borderStatus }}>
        {state?.name || ''}
      </Typography>
    </Box>
    </Box>
    
    );
  };

  return (
    <Box className={classes.root}>
      <>
        <Box className={classes.rootTrees}>
          <Typography className={classes.titleRootTree}>
            Luồng xử lý
          </Typography>
          {Array.isArray(children) && children?.length > 0 ? (
            <TreeView
              className={classes.rootTree}
              defaultCollapseIcon={<img src={icons.iconCollapseTree} />}
              defaultExpandIcon={<img src={icons.iconExpand} />}
            >
              {Array.isArray(children) &&
                children?.length > 0 &&
                children?.map((item, index) => {
                  return (
                    <StyledTreeItem nodeId={index} label={item?.department?.name || ''} key={index}>
                      {Array.isArray(item.subtask) &&
                        item?.subtask.length > 0 &&
                        item.subtask.map((child, index) => {
                          return (
                            <StyledTreeItem
                              nodeId={child.key}
                              key={child.key}
                              content={renderContentTreeItem(child, setIsVisible, setIsLoading,changePageSubTask)}
                            >
                              {child?.children &&
                                child?.children.length > 0 &&
                                child?.children.map((item, key) => {
                                  return (
                                    <StyledTreeItem
                                      nodeId={item.id}
                                      key={item.id}
                                      content={renderContentTreeItem(item, setIsVisible, setIsLoading,changePageSubTask)}
                                    />
                                  );
                                })}
                            </StyledTreeItem>
                          );
                        })}
                    </StyledTreeItem>
                  );
                })}
            </TreeView>
          ) : 
          (<div style={styleNoTree}>Không có kết quả xử lí</div>)
          }
        </Box>
        {
          additional_request && additional_request?.length > 0
            &&
            <Box className={classes.rootTrees}>
              <Typography className={classes.titleRootTree}>Công việc bổ sung </Typography>
              <div style={{ display: 'flex', gap: 16, flexDirection: 'column', width: '100%', paddingLeft: "21px", }}>
                {additional_request.map((i, index) => {
                  return <>{renderContentTreeItem(i, setIsVisible, setIsLoading, changePageSubTask)}</>;
                })
                }
              </div>
            </Box> 
        }
         <DialogListFile
            openDialog={!!dataModalFile}
            onCloseDialog={onCloseModalFile}
            // loading={isLoading}
            handleClickFile={handleClickFile}
            files={dataModalFile}
            isPreview={true}
          />
      </>
    </Box>
  );
};
export default memo(TreeBusiness);

const ButtonCustom = (props) => {
  const { titleButton, styleButton, onClick, isDisable } = props;

  return (
    <Button disabled={isDisable} onClick={onClick} style={styleButton}>
      <Box style={styles?.titleButton}>{titleButton}</Box>
    </Button>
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
    fontWeight: '500',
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
    fontWeight: '500',
    color: colors?.black,
  },
};
const styleNoTree = {
  width: '100%',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  fontSize:14,
};
const ShowToolTipInfo = (props) => {
  const classes = useStyles();
  const { name, phone, email, departmentName } = props;
  return (
    <Box className={classes?.boxTooltips}>
      <Box className={classes?.boxPhone}>
        <Typography className={classes?.subTitleTooltips}>{name}</Typography>
      </Box>
      <Box className={classes?.boxPhone}>
        <img className={classes?.iconTooltips} src={icons?.departmentIcon} />
        <Typography className={classes?.tooltipsTitle}>{departmentName}</Typography>
      </Box>
      <Box className={classes?.boxPhone}>
        <img className={classes?.iconTooltips} src={icons?.mailIcon} />
        <Typography className={classes?.tooltipsTitle}>{email}</Typography>
      </Box>
    </Box>
  );
};
