import DialogActionComponent from '@helpers/DialogActionComponent';
import PropTypes from 'prop-types';
import React, { memo, useEffect, useState } from 'react';
import { alpha, makeStyles, withStyles } from '@material-ui/core/styles';
import TreeView from '@material-ui/lab/TreeView';
import TreeItem from '@material-ui/lab/TreeItem';
import Collapse from '@material-ui/core/Collapse';
import { useSpring, animated } from 'react-spring'; // web.cjs is required for IE 11 support
import { Box, Button, CircularProgress, Grid, Tooltip, Typography, Zoom } from '@material-ui/core';
import useStyles from './styles';
import { icons } from '@assets';
import { convertDateStringLocalToISOUTC, convertDateStringToLocal, getAvatarUrl } from '@constants/shared';
import clsx from 'clsx';
import './styles.scss';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import { useLocation } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useTranslation } from 'react-i18next';
import { formatDateTimeWithOffset } from '@constants/date';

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
      marginLeft: 0,
      gap:8,
      // marginLeft: 15,
      // paddingLeft: 18,
      // borderLeft: '1px solid #7E7E7E',
    },
    '& .MuiTreeItem-label': {
      marginLeft: 8,
    },
    '& .MuiTreeItem-label': {
      marginLeft: 8,
    },
  }))((props) => {
    const {disabled} = props
    return <Box>
      <TreeItem {...props} TransitionComponent={TransitionComponent} disabled={disabled}/>
      {props.content}
    </Box>
  });
const ViewFlowProcess = (props) => {
    const { typeDialog, openDialog, closeDialog, dataPayload } = props
    const [dataViewProcessFlow, setDataViewProcessFlow] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const userInfo = getUserInfoAruze();
    const {t} = useTranslation();
    const location = useLocation();
    const getType = (type) => {
      switch(type){
        case PATH_ROUTE.newCreateProfile:
          return 'cms'
        case PATH_ROUTE.createBusiness:
          return 'task'
        case PATH_ROUTE.createServices:
          return 'service_desk' 
        case PATH_ROUTE.createSubrequest:
          return 'task'

        default: return '';
      }
    }

    useEffect(() => {
      if(dataPayload?.type_id?.id) {
      setIsLoading(true);
      const type = getType(location.pathname.split('/')[2] === 'create-sub-request' ? PATH_ROUTE.createSubrequest : location.pathname) || dataPayload?.type?.code;
      const dataGetRequest = {
        data: {
            login: userInfo?.login,
            params: {
              data:{
                type,
                type_id: +dataPayload?.type_id?.id, 
                category_id: dataPayload?.category_id?.id,
                service_id: dataPayload?.service_id?.id,
                attribute_ids: dataPayload?.attributes?.length > 0 ? dataPayload?.attributes.map(item => item?.attribute_id?.id) : [],
                attribute_value_ids: dataPayload?.attributes?.length > 0 ?  dataPayload?.attributes.map(item => item?.attribute_value_id?.id) : [], 
                department_id: dataPayload?.department_id?.id || dataPayload?.assign_department_id?.id || null,
                fund_lines: dataPayload?.fund_lines,
                user_id: dataPayload?.user_id?.id || null,
                default_urgency: dataPayload?.default_urgency?.value  || "1",
                default_impact: dataPayload?.default_impact?.value  || "1",
                deadline_date: formatDateTimeWithOffset(1),
              }
            },
        },
        key: 'request.request',
        method: 'preview_request_workflow_steps',
    };
    commonApi(dataGetRequest)
        .then((response) => {
            const { data = {} } = response;
            const { result = {} } = data;
            const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
            if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
              setDataViewProcessFlow(DATA);
            } else {
                toastFail(MESSAGE ? MESSAGE : t('da_co_loi_xay_ra_khi_lay_du_lieu_phong_ban'));
            }
        })
        .catch((error) => {
            toastFail(
                error?.result?.MESSAGE
                    ? error.result.MESSAGE
                    : t('da_co_loi_xay_ra_khi_lay_du_lieu_phong_ban')
            );
            console.log(error, '<<<------error');
        })
        .finally(() => {
          setIsLoading(false)
        });
      }
    }, [dataPayload])
    const classes = useStyles();
    const renderContentTreeItem = (item, elementChidlren) => {
        const {
          user = {},
        } = item;
        return (
          <Box className={clsx(classes.rootElementTree,{ [classes.rootElementChidlrenTree]: elementChidlren })}>
            <Grid className={classes.rootHeaderTree}>
              <Grid item xs={12} md={12} lg={12}>
                { item?.stage?.step ?
                    <Box pb={1}><Typography style={{ color: '#A96E2D', fontWeight: '600', fontSize: '12px' }}>Bước {item?.stage?.step}</Typography></Box>
                    : null
                }
                    <div className='process_work'>
                    <div className="treeview js-treeview">
                        <ul>
                          <li>
                             <div className="treeview__level">
                                <Box mb={2} className={classes.headerGroup}>
                                  <Box className={classes?.boxIconValue}>
                                    {
                                      item?.user?.name &&
                                      <img
                                        className={classes?.avatarStyle}
                                        src={getAvatarUrl(user)}
                                      />
                                    }
                                    <div className={classes.divUser}>
                                      <Box style={{ display: 'flex' }}>
                                        <Typography style={{ fontWeight: 500 }} className={classes?.txtUsername}>{item?.user?.name || ''}</Typography>
                                        
                                        &nbsp;<Typography style={{ fontWeight: 500 }}> | {item?.department?.name}</Typography>
                                      </Box>
                                      
                                      <Box style={{ display: 'flex' }}>
                                        { item?.deadline_date && <>
                                        <Typography className={classes?.txtClock}>{item?.deadline_date ? convertDateStringToLocal(item?.deadline_date) : ''}</Typography>
                                        <Box className={classes.roundch}></Box>
                                        </>
                                        }
                                        <Typography className={classes.categoryName}>{item?.request_category?.name || ''}</Typography>
                                      </Box>
                                    </div>
                                  </Box>
                                  
                                  <Box style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <Box className={classes?.styleSLA} style={{ width: 48 }}>
                                      {item?.sla && <>
                                      <img className={classes?.iconClock} src={icons?.iconSLAPreview} />
                                      <Typography className={classes?.txtClockSLA}>{item?.sla}</Typography>
                                      </>
                                      }
                                    </Box>
                                  </Box>
                                </Box>
                            </div>
                    
                          {item?.childs && item?.childs?.length > 0 &&
                                <>
                                  <ul>
                                    {item?.childs.map(item => (
                                        <li>
                                            <div className="treeview__level">
                                                  {renderContentTreeItem(item, elementChidlren = true)}
                                            </div>
                                        </li>  
                                    ))}
                                  </ul>
                                </>
                          }
                        </li>
                      </ul>
                  </div>
                  </div>
              </Grid>
            </Grid>
        </Box>
        );
      };
    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            title='Luồng xử lý'
            showUpload={false}
            btnRight={false}
            titleButtonLeft='Đóng'
        >
            <Box className={classes.root}>
              {
                isLoading ? 
                <Box width={'400px'} height={'100px'} fontWeight={'700'} style={{display:'flex',alignItems:'center',justifyContent:'center'}}>
                  <CircularProgress/>
                </Box>
                :
                <Box style={{ paddingTop: '2px' ,height:500,overflow:'auto',overflowX:'hidden'}}> 
                {Array.isArray(dataViewProcessFlow) && dataViewProcessFlow?.length > 0 ? (
                    <TreeView
                    className={classes.rootTrees}
                    defaultCollapseIcon={<img className={classes.collapseIcon} src={icons?.arrowDown} />}
                    defaultExpandIcon={<img className={classes.expandIcon} src={icons?.arrowDown} />}
                    defaultExpanded={dataViewProcessFlow?.map((item,index) => {return index})}
                    >
                    {Array.isArray(dataViewProcessFlow) &&
                        dataViewProcessFlow?.length > 0 &&
                        dataViewProcessFlow?.map((item, index) => {
                        return (
                        <Box className={classes.styleTrees}> 
                            <StyledTreeItem nodeId={index} label={item?.stage?.name || ''} key={index}>
                                <StyledTreeItem
                                nodeId={item.key}
                                key={item.key}
                                content={renderContentTreeItem(item)} />
                            </StyledTreeItem>
                        </Box>
                        );
                        })}
                    </TreeView>
                ) : 
                (<Box width={'400px'} height={'100px'} fontWeight={'700'} style={{display:'flex',alignItems:'center',justifyContent:'center'}}>
                 {t('khong_co_du_lieu_tra_ve')}
                </Box>)
                }
                </Box>
              }
               
            </Box>
        </DialogActionComponent>
    )
}

export default ViewFlowProcess