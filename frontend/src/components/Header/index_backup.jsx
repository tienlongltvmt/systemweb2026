import React, { useEffect, useState } from "react";
import * as chatActions from "@actions/chat";
import * as notificaltionAction from "@actions/notification";
import * as fireBaseAction from "@actions/notiFirebase";
import * as ProjectAction from "@actions/project";
import arrowBack from "@assets/icon/ArrowBack.svg";
import { images } from "@assets/index";
import Logo from "@assets/logos/logo.png";
import { useIsAuthenticated, useMsal } from "@azure/msal-react";
import {
  clearSession, clearToken, getListMenu, getMenu, getNumberNoti, getTokenAzure, getUserInfoAruze,
  setMenu, setNumberNoti
} from "@commons/storage";
import { dataProFife } from "@constants/defaultValue";
import { LIST_MENU } from "@constants/listMenuHeader";
import { listConfiguration, listCreateKey, listJobs, listProjectKey, LIST_MENU_NEW ,listProject} from '@constants/listMenuNew';
import { PATH_ROUTE } from "@constants/pathRoute";
import { AddWorkPopover } from "@helpers";
import ListDropDownApi from "@helpers/ListDropDownApi";
import ListDropDownMessage from "@helpers/ListDropdownMessage/index.jsx";
import StyledTreeItem from "@helpers/StyledTreeItem/index.jsx";
import StyledTreeViewFather from "@helpers/StyledTreeViewFather/index.jsx";
import {
  AppBar, Drawer, IconButton, List, Toolbar,ListItem, ListItemText, Typography, Box
} from "@material-ui/core";
import TreeView from "@material-ui/lab/TreeView";
import * as socketAction from "@services/actions/socket";
import * as userAction from "@services/actions/user";
import { initRocketChat, listenMessageRocketChat } from "@services/socket";
import clsx from "clsx";
import { connect, useDispatch, useSelector } from "react-redux";
import { withRouter } from "react-router";
import { Link, useHistory, useLocation } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import { bindActionCreators, compose } from "redux";
import IframeNone from './ChatBoxComponent/iframeNone';
import { ItemNormal, ItemTree } from './ItemMenuComponent';
import useStyles from "./styles.jsx";
import {getMenuHelp, getContentHelp, searchMenuByKeywork} from '@services/apis/helpOnline';
import ItemMenuHelpOnline from "./ItemMenuHelpOnline";
import InputSearchComponent from "./InputSearchComponent";

export const getDefaultList = (type) => {
  switch (type) {
    case 'create':
      return listCreateKey;
    case 'report':
      return listProjectKey;
    case 'configuration':
      return listConfiguration;
    case 'jobs':
    return listJobs;
    case 'group_project':
    return listProject;
    default:
      break;
  }
}

function Header(props) {
  const dispatch = useDispatch();
  const dataNewMess = useSelector((state) => state.socket.dataNewMess);
  const dataListSocket = useSelector((state) => state.socket.dataListSocket.list);
  const dataNumberNotiSocket = useSelector((state) => state.socket.dataListSocket.count);

  let location = useLocation();
  let history = useHistory();

  useEffect(() => {
    initRocketChat();
  }, [])

  useEffect(() => {
    let checkChatWork = false;
    if (location.pathname === "/chat-work") {
      checkChatWork = true
    }
    listenMessageRocketChat(dispatch, checkChatWork)
  }, [JSON.stringify(dataListSocket)]);

  toast.clearWaitingQueue();

  const classes = useStyles();

  const {
    getUserActionCreators,
    dataInfoAruze,
    getNotificaltionCreators,
    chatActionCreators,
    isListNotificaltion,
    dataListNoti,
    dataSocket,
    dataMenu,
    isHelpOnline = false,
    setIsLoading,
    setUrlVideo,
  } = props;
  const { instance } = useMsal();
  const [open, setOpen] = React.useState(true);
  const [expanded, setExpanded] = React.useState(getMenu());
  const [selected, setSelected] = React.useState([]);
  //
  const [iconJoinProject, setIconJoinProject] = React.useState(false);
  const [itemSelected, setItemSelected] = useState(null);
  const [userInfo, setUserInfo] = React.useState(false);
  const isAuthenticated = useIsAuthenticated();
  const listMenu = getListMenu();
  const userInfoAzure = getUserInfoAruze();
  const projectStatus = useSelector((state) => state.project.status);
  const dataUserInfo = useSelector(state => state.user.dataUserInfo);

  useEffect(() => {
    const userInfoTmp = getUserInfoAruze();
    setUserInfo(userInfoTmp);
  }, []);


  const [dataMenuHelp, setDataMenuHelp] = useState(null);
  const payload = {
          login: userInfoAzure.login,
        };

  const fetchDataMenu = async ()=>{
      const data = await getMenuHelp(payload);
      if (data.data.result.RESULT === 'SUCCESS') {
        setDataMenuHelp(data.data.result.DATA)
        // props.setDataMenu(data.data.result.DATA)
      }
  }

  useEffect(()=>{
    if(isHelpOnline){
      fetchDataMenu();
    }
  },[isHelpOnline])

  //
  useEffect(() => {
    if (location.pathname) {
      const findExist = LIST_MENU_NEW.findIndex(item => item?.pathRoute === location.pathname)
      if (findExist !== -1) {
        const keyField = LIST_MENU_NEW[findExist]?.key
        return handleSelectPage(keyField);
      }
      if (location.pathname.indexOf("/budget") === 0) {
        return handleSelectPage("budget");
      }
      if (location.pathname.indexOf("/new-create-profile") === 0) {
        return handleSelectPage("new-create-profile");
      }
      if (location.pathname.indexOf("/create-business") === 0) {

        return handleSelectPage("create-business");
      }
      if (location.pathname.indexOf("/create-services") === 0) {

        return handleSelectPage("create-services");
      }
      if (location.pathname.indexOf("/join-project") === 0) {
        return handleSelectPage("join-project");
      }
      if (location.pathname.indexOf("/report-profile") === 0) {
        return handleSelectPage("report-profile");
      }
      if (location.pathname.indexOf("/report-business") === 0) {
        return handleSelectPage("report-business");
      }
      if (location.pathname.indexOf("/report-service") === 0) {
        return handleSelectPage("report-service");
      }
      // workflow

      if (location.pathname.indexOf("/configuration-topic") === 0) {

        handleSelectPage("configuration-topic");
      }
      if (location.pathname.indexOf("/mapping") === 0) {

        handleSelectPage("mapping");
      }
      if (location.pathname.indexOf("/work-flow-declaration") === 0) {

        handleSelectPage("work-flow-declaration");
      }
      if (location.pathname.indexOf("/list-work-assign") === 0) {

        handleSelectPage("list-work-assign");
      }
      if (location.pathname.indexOf("/list-business-department") === 0) {

        handleSelectPage("list-business-department");
      }
      if (location.pathname.indexOf("/list-common-job") === 0) {

        handleSelectPage("list-common-job");
      }

      // project
      if (location.pathname.indexOf("/create-project") === 0) {

        handleSelectPage("create-project");
      }
      if (location.pathname.indexOf("/list-project") === 0) {

        handleSelectPage("list-project");
      }

      if (location.pathname.indexOf("/user-contacts") === 0) {

        handleSelectPage("user-contacts");
      }
    }
  }, [location.pathname]);
  //

  const handleSelectPage = (name) => {
    if (name !== "joinProject") {
      setIconJoinProject(false);
    }
    if (name !== itemSelected) {
      setItemSelected(name)
    }
  };
  //
  const handleToggle = (event, nodeIds) => {
    setExpanded(nodeIds);
  };

  const handleSelect = (event, nodeIds) => {
    setSelected(nodeIds);
  };
  //
  useEffect(() => {
    setMenu(expanded);
  }, [expanded]);
  //
  const handleChangePageHeader = (event) => {
    if (event === "information") {
      history.push(PATH_ROUTE.informationAccount);
    }
    if (event === "changePassWord") {
      history.push(PATH_ROUTE.changePassword);
    }
    if (event === "selectPosition") {
      history.push(PATH_ROUTE.selectPosition);
    }
    if (event === "logout") {
      const { logOutUser, cleanReducer } = getUserActionCreators;
      const { logoutRocket } = chatActionCreators;
      const xAccessToken = getTokenAzure() ? getTokenAzure() : "";
      handleDeleteToken(xAccessToken);
      logoutRocket({});
      if (isAuthenticated) {
        instance
          .logoutRedirect()
          .then((e) => {
            if (!e) {
              // logOutUser(ParamSend);
              cleanReducer();
              history.push(PATH_ROUTE.default);
              clearToken();
              clearSession();
              window.location.reload();
            }
          })
          .catch((e) => {
            console.error(e);
          });
      }
    }
  };

  function handleDeleteToken(accessToken) {
    const { deleteTokenAzure } = getUserActionCreators;
    deleteTokenAzure({ access_token: accessToken });
  }

  const handleChangeArrowBack = (event) => {
    const listPageSaveStatePrev = ['create-workflow', 'list-work-assign', 'configuration-topic', 'mapping','user-contacts'];
    const listUrlPrev = ['/work-flow-declaration', '/list-work-assign', '/configuration-topic', '/mapping','/user-contacts']
    const spitPathRoute = location.pathname?.split("/"); // /list/123 -> [0, list, 123]
    if (event) {
      if(listPageSaveStatePrev.includes(spitPathRoute[1]) && listUrlPrev.includes(location?.state?.urlPrev)){
        const state = location?.state?.filterWork ||location?.state?.filterListWorkFlow;
        history.push({
          pathname: location?.state?.urlPrev,
          state: state
        })
        
      } else {
        history.goBack();
      }
    }
  };
  const handleNotification = (event) => {
    if (event) {
      history.push(PATH_ROUTE.notification);
    }
  };

  const handleButtonNoti = (event) => {
    const { getListNotificationHead } = getNotificaltionCreators;
    const ParamSends = {};
    if (event) {
      setNumberNoti(0);
      ParamSends.login = dataInfoAruze?.name;
      ParamSends.limit = 3
      ParamSends.page = 1;
      getListNotificationHead(ParamSends);
    }
  };
  const checkRole = (path) => {
    if (userInfo && Array.isArray(userInfo?.list_menu) && userInfo?.list_menu.length > 0 && path) {
      const pageNews = ['list-common-job','new-create-profile','help-online','schedule-request','business-completed-new','create-project','list-project','project-dashboard','user-contacts']
      const listTest = userInfo?.list_menu.concat(pageNews);
      const newPath = path.toString().slice(1)
      const checkExist = listTest.findIndex(item => item === newPath)
      if (checkExist !== -1) {
        return true
      }
      return false
    }
    return false
  }
  const checkRoleTree = (type) => {
    if (userInfo?.list_menu && Array.isArray(userInfo?.list_menu) && userInfo?.list_menu.length > 0) {
      const pageNews = ['list-common-job','new-create-profile','create-project','list-project','group-project','project-dashboard','user-contacts']
      const listTest = userInfo?.list_menu.concat(pageNews);
      const defaultList = getDefaultList(type);
      const isActiveTree = defaultList.some((route) => listTest.includes(route));
      return isActiveTree;
    }
    return false
  }

  const handleGetContent = async(id,title,video_links)=>{
    setIsLoading(true)
    const now = new Date();
    localStorage.setItem('content',JSON.stringify({id,title,video_links,expire:now.getTime() + 10000}));
    const payload = {
      login: encodeURIComponent(userInfoAzure.login),
      id:id,
    }
    const data = await getContentHelp(payload);
    if (data.status === 200) {
      props.setContent(data.data)
      setIsLoading(false);
    } else {
      setIsLoading(false)
    }
    props.setTitleMenu(title);
    props.setCurrentMenu(id);
  }

  const [isSearch, setIsSearch] = useState(false);
  const searchMenu = async (keyWord)=>{
    if(!keyWord){
      fetchDataMenu();
      setIsSearch(false)
      return;
    }
    const payload = {
      login: userInfoAzure.login,
      params: {
        keyword: keyWord
      }
    }

    const data = await searchMenuByKeywork(payload);
    if (data.data.result.RESULT === 'SUCCESS') {
      setDataMenuHelp(data.data.result.DATA);
      setIsSearch(true);
    }
  }

  return (
    <React.Fragment>
      <AppBar position="fixed" className={classes.appBarShift}>
        <Toolbar className={classes.toolbarContainer}>
          {isHelpOnline && <h2> {props.titleMenu ? props.titleMenu : (dataMenu && dataMenu[0]?.name)} </h2>}
          {!isHelpOnline && 
            <>
              <div>
                <IconButton
                  color="inherit"
                  aria-label="open drawer"
                  edge="start"
                  onClick={handleChangeArrowBack}
                // className={classes.hide}
                >
                  <img src={arrowBack} />
                </IconButton>
              </div>
              <div className={classes.iconHeader}>
                <ListDropDownMessage
                  listMessage={dataListSocket}
                  numberMessage={dataNumberNotiSocket}
                  />
                <ToastContainer limit={1} />
                <ListDropDownApi
                  dataOptions={dataListNoti?.list_notification}
                  isListNotificaltion={isListNotificaltion}
                  number={getNumberNoti() || 0}
                  handleAction={handleNotification}
                  handleButton={handleButtonNoti}
                  />
                <div className={classes.boxProfile}>
                  <div style={{ marginRight: 10 }}>
                    <Typography className={classes.textAccountName}>
                      {userInfoAzure?.name || ""}
                    </Typography>
                    <Typography className={classes.textAccountIcon}>
                      {userInfoAzure?.department_name || ""}
                    </Typography>
                  </div>
                  <img 
                    src={dataUserInfo?.avatar_url ? 
                      `data:image/jpeg;base64,${dataUserInfo?.avatar_url}` : images?.avatarDefault}
                      width={40} height={40} 
                      style={{borderRadius: '50%'}}
                      />
                  <AddWorkPopover
                    dataOptions={dataProFife}
                    showButtonDown
                    handleChangePage={handleChangePageHeader}
                    // number={number}
                    />
                </div>
              </div>
            </>
          }
        </Toolbar>
      </AppBar>
      <Drawer
        variant="permanent"
        className={classes.drawerOpen}
        classes={{
          paper: clsx({
            [classes.drawerOpen]: open,
            [classes.drawerClose]: !open,
          }),
        }}
      >
        <div className={classes?.toolbar}>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            className={classes.hideImage}
          >
            <Link to="/dashboard">
              <img src={Logo} height={45} width={153} />
            </Link>
          </IconButton>
        </div>
        <TreeView
          className={classes.root}
          expanded={expanded}
          selected={selected}
          onNodeToggle={handleToggle}
          onNodeSelect={handleSelect}
        >
          <List style={{ paddingTop: 0 }}>
            {isHelpOnline &&
              <>
                <Box classes={classes.boxSearch}>
                  <InputSearchComponent
                    placeholder='Tìm kiếm'
                    handleSearch={searchMenu}
                  />
                </Box>
                {dataMenuHelp && dataMenuHelp.map(item=>{
                  return (
                    <ItemMenuHelpOnline classes={classes} 
                      item={item} 
                      handleGetContent={handleGetContent} 
                      isActive={props.currentMenu === item.id} 
                      selected={props.currentMenu} 
                      isSearch={isSearch}
                      setUrlVideo={setUrlVideo}
                    />
                  )
                })}
              </>
            }
            {!isHelpOnline && LIST_MENU_NEW.map((item) => {
              if (item?.type === "help") {
                return (
                    <Link to={item.pathRoute}
                        className={clsx(classes.buttonText, { [classes.buttonTextLight]: item.isActive })}
                        target="_blank">
                        <ListItem button id={item.id}
                            className={classes.listItemStyles}
                            style={{ backgroundColor: item.isActive ? 'rgba(255, 194, 14, 0.2)' : 'transparent', }}>
                            {item.isActive ? (<img src={item.iconLight} />)
                                :
                                (<img src={item.iconDark} />)
                            }
                            <ListItemText primary={item.textPrimary} className={classes.ButtonHeader} />
                        </ListItem>
                    </Link>
                  )
                
              }
              if (item?.type === "normal") {
                return (
                  checkRole(item?.pathRoute) && 
                  (
                    <ItemNormal
                      isActive={itemSelected === item?.key}
                      handleSelectPage={handleSelectPage}
                      keyField={item?.key}
                      {...item}
                    />
                  )
                );
              }
              if (item?.type === "tree") {
                return (
                  checkRoleTree(item?.key) && (
                    <ItemTree
                      keyField={item?.key}
                      isSelect={itemSelected}
                      checkRole={checkRole}
                      {...item}
                    />
                  )
                );
              }
              if (item?.type === "project") {
                return (
                  <StyledTreeViewFather
                    nodeId={4}
                    icon={iconJoinProject}
                    key={LIST_MENU[4].id}
                    srcLight={LIST_MENU[4].iconLight}
                    srcDark={LIST_MENU[4].iconDark}
                    text={LIST_MENU[4].textPrimary}
                  >
                    {listMenu &&
                      listMenu.map((item, key) => {
                        return item?.flag_parent ? (
                          <StyledTreeItem
                            pathName={`${PATH_ROUTE.joinProject}/${item.id}`}
                            primary={item?.name}
                            lastItem={key + 1 === listMenu.length ? 1 : ""}
                          />
                        ) : (
                          <StyledTreeItem
                            pathName={`${PATH_ROUTE.listProjectTask}/${item.id}`}
                            primary={item?.name}
                            id={item.id}
                            lastItem={key + 1 === listMenu.length ? 1 : ""}
                          />
                        );
                      })}
                  </StyledTreeViewFather>
                );
              }
            })}
          </List>
        </TreeView>
      </Drawer>
      <IframeNone />
    </React.Fragment>
  );
}
const mapStateToProps = (state) => ({
  dataInfoAruze: state.user.dataInfoAruze,
  dataListNoti: state.notification.dataListNoti,
  dataListProject: state.project.dataListProject,
  dataSocket: state.socket.dataListSocket,
});
const mapDispatchToProps = (dispatch) => ({
  getUserActionCreators: bindActionCreators(userAction, dispatch),
  getFireBaseCreators: bindActionCreators(fireBaseAction, dispatch),
  getNotificaltionCreators: bindActionCreators(notificaltionAction, dispatch),
  getProjectCreators: bindActionCreators(ProjectAction, dispatch),
  getSocketCreators: bindActionCreators(socketAction, dispatch),
  chatActionCreators: bindActionCreators(chatActions, dispatch)
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(Header);
