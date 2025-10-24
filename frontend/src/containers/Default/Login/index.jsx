import React,{useEffect,useState} from 'react';
import LoginComponent from '@components/Default/Login';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import * as userActions from '@actions/user';
import { withRouter } from 'react-router';
import { useMsal } from '@azure/msal-react';
import { loginRequest , msalConfig} from '../../../authConfig';
import {setUserInfoAruze,getUserInfoAruze,getTokenFireBase, setExpAzure,deleteUserMenu, setListApplication,setListApplicationDefault, setUserMenu} from '@commons/storage';
import firebase from '../../../firebase';
import { setTokenFireBase,setTokenRocket, } from '@commons/storage';
import { connect } from 'react-redux';
import {
    bindActionCreators, compose,
} from 'redux';
import { callMsGraph } from './graph';
import { useIsAuthenticated } from '@azure/msal-react';
import * as ProjectAction from '@actions/project';
import { LogLevel } from '@azure/msal-browser';
import {getLoginRocketByTokenApi,pushTokenRocketApi} from '@services/apis/chat';
import moment from 'moment';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import { listKeyRidrect } from '@components/Header/contants';
import { getUserMenuApi } from '@services/apis/user';
import { getListMenuLeft, handleTransLang, isIOS } from '@constants/shared';
import { getSessionVariable,setSessionVariable,removeSessionVariable } from "@commons/storage";
import { actionGetUnreadNoti } from '@services/actions/notification';
import { useDispatch } from 'react-redux';

function LoginContainer(props) {
    const {userActionCreators,status,infoLogin,dataInfoAruze,getProjectCreators,statusProject} = props;
    const isAuthenticated = useIsAuthenticated();
    const { instance, accounts } = useMsal();
    const [graphData, setGraphData] = useState(null);
    const [tokenFirebase,setFireBase] = useState(null);
    const [isLoadingPage,setIsLoadingPage] = useState(false);
    const name = accounts[0] && accounts[0].name;
    let history = useHistory();
    const userInfoAzure = getUserInfoAruze();
    const [currentExpAzure, setCurrentExpAzure] = useState('')
    const dispatch = useDispatch();
    // useEffect(()=>{deleteUserMenu()},[])
    
    useEffect(() => {
        if (isAuthenticated) {
            RequestProfileData();
        }
        getToken();
    }, [isAuthenticated]);
    useEffect(() => {
        if (status?.isGetInfoAruze){
            // callApiListMenu();
            setExpAzure(currentExpAzure);
            loginRocketByAzureToken();
            const { getUserInfo } = userActionCreators; // api 
            getUserInfo({ 'db':process.env.DB_NAME });
            // Verify return url value
            if(getSessionVariable('ReturnURL'))
            {
                // if it is existing
                // redirect to the url
                window.location.href = getSessionVariable('ReturnURL');
                // remove return url
                removeSessionVariable('ReturnURL');
            }
        }
    },[status?.isGetInfoAruze]);

    // useEffect(() => {
    //     if (statusProject.isGetList){
    //         history.push(PATH_ROUTE.dashboard);
    //     }
    // },[statusProject?.isGetList]);

    const handleLoginAzure = (event) => {
        event.loginRedirect(loginRequest).
            catch(e => {
                console.error(e);
            });
    };

    const getToken = async () => {
        if(!isIOS){
            try {
                const messaging = firebase.messaging();
                const token = await messaging.getToken();
                setFireBase(token);
                return token;
            } catch (error) {
                console.error(error);
            }
        }
    };

    const getCountUnreadMessage = () => {
        const payload = {
            data:{
                login:userInfoAzure.login,
                param:{},
            },
            key:'systemz.notification.service',
            method:'get_count_unread_notifications',
        }
        dispatch(actionGetUnreadNoti(payload))
    }

    const callApiListMenu = () => {
        // const {getListProject} =getProjectCreators;
        // const paramSend = {};
        // paramSend.login = userInfoAzure.login;
        // paramSend.limit = 5;
        // paramSend.project_id = false;
        // paramSend.page = 1;
        // getListProject(paramSend);
        const payload = {
            data:{ login: userInfoAzure.login },
            key: 'access.menu',
            method: 'get_menu_applications',
        }
        commonApi(payload)
        .then(response => {
            const { data = {} } = response
            const { result = {} } = data
            const { DATA = []} = result
            if(response.status === 200 && result.RESULT === 'SUCCESS'){
                const activeApplication = DATA.find(i => i.default)
                setListApplication(activeApplication)
                setListApplicationDefault(DATA)
                fetchGetMenu(activeApplication?.code,activeApplication?.default_menu_path)
            }else{
                // toastFail(MESSAGE ? MESSAGE : '')
                setIsLoadingPage(false)
            }
        })
        .catch(error => {
            // toastFail(error?.result?.MESSAGE ?error?.result?.MESSAGE  :'Đã có lỗi xảy ra khi lấy danh sách ứng dụng')
            console.error(error?.result)
        })
    };

    const fetchGetMenu = async(application = '',url) => {
        await getListMenuLeft(application)
        
        const redirectURLUnloging = localStorage.getItem("REDIRECT_UNLOGIN");
        if(redirectURLUnloging) {
            localStorage.removeItem("REDIRECT_UNLOGIN")
            history.push(redirectURLUnloging)
            setIsLoadingPage(false)
        }
        else{
            setIsLoadingPage(false)
            history.push(url)
        }
      } 

    async function loginRocketByAzureToken(){
       const data = await getLoginRocketByTokenApi({
            access_token:userInfoAzure?.token
        })
       const tokenFCM = await getToken();
        if(data?.data?.status=='success'){
            setTokenRocket(data?.data?.data)
            pushTokenRocketApi({
                "type":"gcm",
                "value":tokenFCM,
                "appName":"com.sz.systemz"
             })
        }
        getCountUnreadMessage()
        handleTransLang(userInfoAzure.current_language);
        callApiListMenu()
    }

    async function RequestProfileData()  {
        setIsLoadingPage(true)
        const account = await instance.getActiveAccount();
        const request = {
            ...loginRequest,
            account: account
        };
        const { getUserInfoAruze } = userActionCreators; // api 

        instance.acquireTokenSilent(request).then((response) => {
            callMsGraph(response.accessToken).then(response => 
                setGraphData(response),
            getUserInfoAruze({
                'db':process.env.DB_NAME,
                'device_token':tokenFirebase || getTokenFireBase() }),
            );
            setCurrentExpAzure(moment(response?.expiresOn).format('DD-MM-YYYY HH:mm:ss'));
        }).catch((e) => {
            instance.acquireTokenPopup(request).then((response) => {
                callMsGraph(response.accessToken).then(response => setGraphData(response));
            }).catch((er) => {
            });
        });
    }
    const closeLoadingHelper = () => setIsLoadingPage(false);
    return (
        <LoginComponent 
            // onSubmitSave={onSubmitSave}
            closeLoadingHelper={closeLoadingHelper}
            isLoadingPage={isLoadingPage}
            handleLoginAzure={handleLoginAzure}
        />
    );
}
const mapStateToProps = (state) => ({
    infoLogin: state.user.infoLogin,
    status: state.user.status,
    statusProject: state.project.status,
    dataInfoAruze: state.user.dataInfoAruze,
});
const mapDispatchToProps = (dispatch) => ({
    userActionCreators: bindActionCreators(userActions, dispatch),
    getProjectCreators: bindActionCreators(ProjectAction,dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);
export default compose(
    withRouter,
    withConnect,
)(LoginContainer);