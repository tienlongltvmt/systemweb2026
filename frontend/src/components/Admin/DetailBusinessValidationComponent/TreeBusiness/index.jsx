import React, { memo, useEffect, useState, Fragment } from 'react';
import PropTypes from 'prop-types';
import SvgIcon from '@material-ui/core/SvgIcon';
import { alpha, makeStyles, withStyles } from '@material-ui/core/styles';
import TreeView from '@material-ui/lab/TreeView';
import TreeItem from '@material-ui/lab/TreeItem';
import Collapse from '@material-ui/core/Collapse';
import { useSpring, animated } from 'react-spring'; // web.cjs is required for IE 11 support
import { Box, Button, Typography } from '@material-ui/core';
import useStyles from './styles';
import { icons } from '@assets/index';
import { useDispatch, useSelector } from 'react-redux';
import { showStatusWork } from '@commons/utils';
import { getUserInfoAruze } from '@commons/storage';
import { renderButton } from '@commons/utils';
import { colors } from '@constants/colors';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory, useParams } from 'react-router';
import { renderButtonApproved } from '@commons/utils';
import * as workActions from '@services/actions/work';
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
    marginLeft: 7,
  },
}))((props) => (
  <Box>
    <TreeItem {...props} TransitionComponent={TransitionComponent} />
    {props.content}
  </Box>
));

const TreeBusiness = (props) => {
  const {
    detailWorkV2,
    listSubTaskSort,
    handleActionsWork,
    handleActionsWorkAprroved,
    setIsVisible,
    setIsLoading
  } = props;
  const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  const dataDetailV2 = useSelector((state) => state?.work?.dataWorkDetailV2);
  const dataDetailWork = useSelector(
    (state) => state?.work?.dataWorkDetailContent
  );
  const statusWork = useSelector((state) => state?.work?.status);
  const statusGetFiles = useSelector(
    (state) => state?.work?.status.isGetListFile
  );
  // const [listActions, setListActions] = useState([]);
 

  const history = useHistory();
  const userInfo = getUserInfoAruze();
  const dataDetailApprovedInfo = useSelector(
    (state) => state?.work?.dataDetailApprovedInfo
  );
  const changePageSubTask = (request_id, flag_approved, code_request) => {
    if (request_id) {
      if (!flag_approved) {
        return history.push({
          pathname: `${PATH_ROUTE.detailRequestNew}/${request_id}`,
          state: { code_request },
        });
      } else {
        return history.push({
          pathname: `${PATH_ROUTE.detailRequestNew}/${request_id}`,
        });
      }
    }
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
  const isCalling = useSelector((state) => state?.work?.status?.isCalling);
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
    if (string && typeof string === 'string' && string.length > 200) {
      let stringTmp = string.toString().slice(0, 200) + '...';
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

  const userLogged = getUserInfoAruze()?.uid;
  const renderContentTreeItem = (item,setIsVisible,setIsLoading) => {
    const {
      key,
      name_request,
      assign_department,
      reason_validation,
      user,
      state,
      position,
      id,
      flag_approved,
      name,
      closed,
      hr_rate_id,
      quality_of_work,
      request_type,
      type,
      personal_attitude,
      done_approve_attachment_ids,
      flag_reject,
      user_id,
      
    } = item;
    let dataTmp = [];
    if (item?.flag_approved) {
      dataTmp = renderButtonApproved({
        ...item,
        userLogged: userInfo?.uid,
      });
    } else {
      dataTmp = renderButton({
        ...item,
        userLogged: userInfo?.uid,
      });
    }
    const dispatch = useDispatch();

    const isLoadMore = ids.includes(item.key);

    const handleGetFileAttchment = (payload) => {
      setIsLoading(true);
      const data = {
        login: getUserInfoAruze().login,
        request_id: payload,
      };
      dispatch(workActions.getAttchmentFiles(data));
    };
    const onClickShowListFile = (id) => {
      handleGetFileAttchment(+id);
      setIsVisible(true);
    };

    // const isRating =
    //   closed &&
    //   userLogged == hr_rate_id &&
    //   (quality_of_work == 0 || personal_attitude == 0) &&
    //   (request_type !== 'cms' || type !== 'cms');
    // const isReject = flag_reject && userLogged !== user_id;
    // const listButton = isRating
    //   ? dataTmp.filter((i) => i.key !== 'cancel' && i.key !== 'save' && i.key !== 'sendProfile')
    //   : isReject
    //   ? dataTmp.filter(
    //       (i) =>
    //         i.key !== 'cancel' && i.key !== 'save' && i.key !== 'reassignment'
    //     )
    //   : [];
    return (
      <Box className={classes.content}>
        {/* fix bug xss */}
        <Box className={classes.contentTree}>
          {String(reason_validation) &&
          reason_validation?.length > 200 &&
          !isLoadMore ? (
            <>
              <div
                className={classes?.richText}
                dangerouslySetInnerHTML={createMarkup(DOMPurify.sanitize(reason_validation))}
              />
              <span
                className={classes.oneMore}
                onClick={() => handleLoadMore(key)}
              >
                Xem Thêm
              </span>
            </>
          ) : isLoadMore && reason_validation?.length > 200 ? (
            <Typography className={classes.subText}>
              <div
                className={classes?.richText}
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(reason_validation) }}
                style={{ marginBottom: 10 }}
              ></div>
              <span
                className={classes.oneMore}
                onClick={() => handleLoadMore(key)}
              >
                Thu gọn
              </span>
            </Typography>
          ) : String(reason_validation) !== '' ? (
            <div
              className={classes?.richText}
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(reason_validation) }}
            />
          ) : null}
          <Box
            className={classes.groupItem}
            style={{ borderBottom: item?.parent ? 'none' : '' }}
          >
            {assign_department && (
              <Box className={classes.groupBox} style={{ width: 250 }}>
                <img src={icons.groupBox} />
                <Typography className={classes.departmentName}>
                  {assign_department && assign_department?.name
                    ? assign_department?.name
                    : ''}
                </Typography>
              </Box>
            )}
            <div className={classes.boxStatus}>
              <Box
                className={classes?.boxStatusWork}
                style={{
                  backgroundColor: showStatusWork({ ...item, userLogged })
                    ?.color,
                }}
              >
                <Typography className={classes?.titleStatus}>
                  {showStatusWork({ ...item, userLogged })?.label}
                </Typography>
              </Box>
            </div>
            <Box className={classes.boxUser}>
              <Typography className={classes?.titleUser}>
                {user && user?.name ? user?.name : ''}
              </Typography>
            </Box>
            {done_approve_attachment_ids &&
              Array.isArray(done_approve_attachment_ids) &&
              done_approve_attachment_ids.length > 0 && (
                <Box className={classes.groupBox} style={{ marginLeft: 24 }}>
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
          </Box>
        </Box>
        {/* {listButton?.length > 0 && (
          <Box
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              paddingBottom: 24,
            }}
          >
            {listButton &&
              listButton.map((i, index) => {
                return (
                  <ButtonCustom
                    titleButton={i?.title}
                    styleButton={{
                      ...styles?.buttonGray,
                      backgroundColor: i?.isDisable
                        ? colors?.borderGray
                        : colors?.lightYellow,
                      marginLeft: 0,
                      marginRight: 10,
                      // opacity:isCalling?0.4 :1
                    }}
                    isDisable={i?.isDisable || isCalling}
                    onClick={() =>
                      flag_approved
                        ? handleActionsWorkAprroved(
                            i?.key,
                            dataDetailApprovedInfo?.started,
                            id
                          )
                        : handleActionsWork(i?.key, id)
                    }
                  />
                );
              })}
          </Box>
        )} */}
      </Box>
    );
  };

  
  return (
    <Box className={classes.root}>
      {Array.isArray(listSubTaskSort) && listSubTaskSort?.length > 0 ? (
        <>
          <Box className={classes.rootTrees}>
            <TreeView
              className={classes.rootTree}
              // defaultExpanded={['']}
              defaultCollapseIcon={<img src={icons.minusSquare} />}
              defaultExpandIcon={<img src={icons.plusSquare} />}
            >
              {Array.isArray(listSubTaskSort) &&
                listSubTaskSort?.length > 0 &&
                listSubTaskSort?.map((parent, index) => {
                  return (
                    <StyledTreeItem
                      nodeId={index}
                      label={parent.name}
                      key={index}
                    >
                      {Array.isArray(parent.listSubTask) &&
                        parent?.listSubTask.length > 0 &&
                        parent.listSubTask.map((child, index) => {
                          return (
                            <StyledTreeItem
                              nodeId={child.key}
                              label={
                                <p
                                  onClick={() =>
                                    changePageSubTask(
                                      child.id,
                                      child.flag_approved,
                                      child.name
                                    )
                                  }
                                >
                                  {' '}
                                  {child.name_request}{' '}
                                </p>
                              }
                              key={child.key}
                              content={renderContentTreeItem(child,setIsVisible,setIsLoading )}
                            >
                              {child?.children &&
                                child?.children.length > 0 &&
                                child?.children.map((item, key) => {
                                  return (
                                    <StyledTreeItem
                                      nodeId={item.id}
                                      label={
                                        <p
                                          onClick={() =>
                                            changePageSubTask(
                                              item.id,
                                              item.flag_approved,
                                              item.name
                                            )
                                          }
                                        >
                                          {' '}
                                          {item.name_request}{' '}
                                        </p>
                                      }
                                      key={item.id}
                                      content={renderContentTreeItem(item,setIsVisible,setIsLoading )}
                                    >
                                      {/* {item.children && item?.children?.length > 0
                                        && item?.children?.map((lastChild, index) => {
                                            return (
                                              <StyledTreeItem
                                                nodeId={lastChild.key}
                                                label={lastChild.label}
                                                key={lastChild.key}
                                                content={renderContentTreeItem(lastChild)}
                                              />
                                            );
                                          })
                                        } */}
                                    </StyledTreeItem>
                                  );
                                })}
                            </StyledTreeItem>
                          );
                        })}
                    </StyledTreeItem>
                  );
                })}
            </TreeView>
          </Box>
        </>
      ) : (
        <>
          {/* <Box>
            {listActions &&
              listActions.map((item, index) => {
                return (
                  <ButtonCustom
                    titleButton={item?.title}
                    styleButton={{
                      ...styles?.buttonGray,
                      backgroundColor: item?.isDisable
                        ? colors?.borderGray
                        : colors?.lightYellow,
                      marginLeft: 0,
                      marginRight: 10,
                      // opacity:isCalling?0.4 :1
                    }}
                    isDisable={item?.isDisable || isCalling}
                    onClick={() =>
                      processWork && processWork?.flag_approved
                        ? handleActionsWorkAprroved(
                            item?.key,
                            dataDetailApprovedInfo?.started
                          )
                        : handleActionsWork(item?.key)
                    }
                  />
                );
              })}
          </Box> */}
          <></>
        </>
      )}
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
